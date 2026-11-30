import { resolveEnemyKill } from "../combat/resolveEnemyKill";
import { applyLifesteal } from "../combat/lifesteal";
import { tryDodge } from "../enemies/enemyPassives";
import { alertEnemyToPlayer } from "../enemies/enemyAggro";
import type {
  GameKeys,
  Position,
  AttackState,
  DamageNumber,
  HudState,
  Direction,
} from "../../types/game";
import {
  wouldCollide,
  isWaterAt,
  WATER_SPEED_MULTIPLIER,
} from "../../utils/collision";
import { PLAYER_CONFIG } from "./player";
import type { DerivedPlayerStats } from "./playerAttributes";
import type { Enemy } from "../enemies/enemyTypes";
import type { EnemyRace } from "../../data/maps/types";
import { nextDamageNumberId } from "../combat/damageNumberId";
import { playCrit, playHit } from "../audio/soundEngine";
import { applyKnockback } from "../combat/knockback";
import type { ItemPickup } from "../items/world/itemPickup";
import { markCombatAction, type CombatState } from "../combat/combatState";
import { staffRangePx, type StaffAttackConfig } from "../items/staff";
import {
  MAGIC_ARROW_MANA_COST,
  bowRangePx,
  isBowBusy,
  spendArrow,
  type BowAttackConfig,
  type BowCycle,
} from "../items/bow";

// Frames que o número de dano fica visível
const DAMAGE_NUMBER_LIFETIME = 50;

// Resultado do frame: XP ganho (0 na maioria das vezes) e quantos
// inimigos de cada raça morreram nesse frame (pra progresso de missão de
// caça — ver GamePage/index.tsx). Objeto vazio/undefined em quase todo
// frame, já que matar é raro comparado a 60fps.
export type CombatFrameResult = {
  xpGained: number;
  killedRaces: Partial<Record<EnemyRace, number>>;
  // Igual a killedRaces, mas por TIER (ex: "bossSlime") em vez de raça —
  // usado só pelo livro de conquistas (v0.5, ver entities/discoveries/),
  // que registra cada variante do monstro separadamente.
  killedTiers: Partial<Record<string, number>>;
  // Quantos acertos do ataque normal NESTE frame deram crítico — gatilho
  // de XP das passivas com xpTrigger "crit" (ver skills/passiveXp.ts).
  critHits: number;
  // Cajado equipado: o ataque normal NÃO golpeia, vira um tiro nesta direção
  // (quem chama cria o projétil, ver useGameLoop.ts). null = nenhum tiro.
  staffShot: Direction | null;
  // ARCO equipado (parte 18): o ataque normal solta uma flecha nesta direção
  // (quem chama cria o projétil). null = nenhuma flecha neste frame.
  bowShot: Direction | null;
};

// ── HITBOX ────────────────────────────────────────────────────────────────────
// Calcula o retângulo da hitbox baseado na posição e direção do player
function getHitbox(pos: Position, dir: string, reach?: number) {
  const { hitboxOffset, hitboxH } = PLAYER_CONFIG;
  const hitboxW = reach ?? PLAYER_CONFIG.hitboxW; // profundidade: alcance da arma
  const half = hitboxH / 2;

  switch (dir) {
    case "right":
      return {
        x: pos.x + hitboxOffset,
        y: pos.y - half,
        w: hitboxW,
        h: hitboxH,
      };
    case "left":
      return {
        x: pos.x - hitboxOffset - hitboxW,
        y: pos.y - half,
        w: hitboxW,
        h: hitboxH,
      };
    case "down":
      return {
        x: pos.x - half,
        y: pos.y + hitboxOffset,
        w: hitboxH,
        h: hitboxW,
      };
    case "up":
      return {
        x: pos.x - half,
        y: pos.y - hitboxOffset - hitboxW,
        w: hitboxH,
        h: hitboxW,
      };
    default:
      return { x: pos.x, y: pos.y, w: 0, h: 0 };
  }
}

// ── ATAQUE TELEGUIADO ────────────────────────────────────────────────────────
// Acha o inimigo vivo mais próximo dentro do raio de detecção (ver
// PLAYER_CONFIG.attackRadius) e devolve a direção cardinal até ele — ou
// null se não tiver ninguém no alcance (o player mantém a direção que já
// estava olhando, comportamento de sempre). Compara SEMPRE pela distância
// ao quadrado (evita Math.sqrt em todo inimigo, todo frame que ataca).
function findAutoTargetDirection(
  pos: Position,
  enemies: Enemy[],
  radius: number,
): Direction | null {
  let closest: Enemy | null = null;
  let closestDistSq = radius * radius;

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;

    const dx = enemy.x - pos.x;
    const dy = enemy.y - pos.y;
    const distSq = dx * dx + dy * dy;

    if (distSq <= closestDistSq) {
      closest = enemy;
      closestDistSq = distSq;
    }
  }

  if (!closest) return null;

  const dx = closest.x - pos.x;
  const dy = closest.y - pos.y;

  // Eixo com a maior diferença decide a direção cardinal (não dá pra
  // apontar na diagonal, só up/down/left/right, mesma limitação do
  // hitbox retangular que já existia).
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? "right" : "left";
  }
  return dy > 0 ? "down" : "up";
}

// ── SEPARAÇÃO PLAYER × INIMIGO ────────────────────────────────────────────────
// Impede player e inimigo de ficarem no mesmo espaço
// Empurra o inimigo para fora quando há sobreposição
function separateFromPlayer(pos: Position, enemies: Enemy[]) {
  const SEPARATION_RADIUS = 28; // px — distância mínima entre centros (dobrado com o mundo)

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;

    const dx = enemy.x - pos.x;
    const dy = enemy.y - pos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < SEPARATION_RADIUS && dist > 0) {
      // Empurra o inimigo para fora proporcionalmente
      const push = (SEPARATION_RADIUS - dist) / dist;
      const nx = enemy.x + dx * push;
      const ny = enemy.y + dy * push;

      if (!wouldCollide(nx, enemy.y)) enemy.x = nx;
      if (!wouldCollide(enemy.x, ny)) enemy.y = ny;
    }
  }
}

// ── MOVIMENTO + ATAQUE ────────────────────────────────────────────────────────
export function updatePlayerMovement(
  pos: Position,
  keys: GameKeys,
  attack: AttackState,
  enemies: Enemy[],
  dirRef: { current: string }, // ref da direção vinda do ScreenGame
  hud: HudState,
  damageNumbers: DamageNumber[],
  pickups: ItemPickup[], // itens largados no mundo — inimigo morto entra aqui
  stats: DerivedPlayerStats, // dano, velocidade, cooldown etc. já com bônus de atributos
  combatState: CombatState, // ver entities/combat/combatState.ts — sistema de núcleos (v0.5)
  dt: number, // fator de escala de tempo (1.0 = ritmo normal a 60fps)
  effectSpeedMultiplier: number = 1, // produto de todo efeito de lentidão ativo (v0.6, parte 9 — ver entities/effects/activeEffects.ts → getSpeedMultiplier)
  staffAttack: StaffAttackConfig | null = null, // cajado na mão (ver entities/items/staff.ts): ataque vira tiro de energia
  meleeReachPx: number = PLAYER_CONFIG.hitboxW, // profundidade da hitbox do golpe = alcance da arma na mão (weaponStats.ts)
  lifestealPct = 0, // Sombra ativa (combat/lifesteal.ts): % do dano causado que volta como vida
  // ARCO (parte 18): config do arco na mão, o ciclo de flechas (estado mutável do
  // jogo) e a recarga em frames com a DES de agora (items/bow.ts).
  bowAttack: BowAttackConfig | null = null,
  bowCycle: BowCycle | null = null,
  bowReloadFramesNow = 0,
): CombatFrameResult {
  let xpGained = 0;
  let critHits = 0;
  let staffShot: Direction | null = null;
  let bowShot: Direction | null = null;
  const killedRaces: Partial<Record<EnemyRace, number>> = {};
  const killedTiers: Partial<Record<string, number>> = {};

  // ── MOVIMENTO ─────────────────────────────────────────────
  let dx = 0;
  let dy = 0;

  if (keys["ArrowUp"] || keys["w"]) dy -= 1;
  if (keys["ArrowDown"] || keys["s"]) dy += 1;
  if (keys["ArrowLeft"] || keys["a"]) dx -= 1;
  if (keys["ArrowRight"] || keys["d"]) dx += 1;

  if (dx !== 0 && dy !== 0) {
    const len = Math.sqrt(dx * dx + dy * dy);
    dx = dx / len;
    dy = dy / len;
  }

  // Na água (ver TILE.WATER em data/tiles.ts) o player "nada" a 10% da
  // velocidade normal — checa a posição ATUAL (antes de mover), então o
  // frame em que ele entra/sai da água já reflete a velocidade certa.
  const inWater = isWaterAt(pos.x, pos.y);
  const effectiveSpeed =
    (inWater ? stats.speed * WATER_SPEED_MULTIPLIER : stats.speed) *
    effectSpeedMultiplier;

  const nextX = pos.x + dx * effectiveSpeed * dt;
  const nextY = pos.y + dy * effectiveSpeed * dt;

  if (!wouldCollide(nextX, pos.y)) pos.x = nextX;
  if (!wouldCollide(pos.x, nextY)) pos.y = nextY;

  // Empurrão recebido de inimigo (velocidade residual guardada em
  // attack.knockbackX/Y por enemyAI.ts) — soma no MESMO frame que o
  // movimento por teclado, igual o inimigo já processa IA + knockback
  // juntos em updateEnemies.
  applyKnockback(pos, attack, dt, PLAYER_CONFIG.knockbackDecay);

  // ── ATAQUE ────────────────────────────────────────────────
  // Decrementa cooldown pelo tempo real decorrido, não por 1 fixo
  if (attack.cooldown > 0) attack.cooldown -= dt;

  // Inicia ataque ao pressionar Space ou x — bloqueado na água: só dá
  // pra nadar por enquanto, sem lutar (mobs não têm essa restrição, ver
  // enemyAI.ts, então entrar na água pra escapar de um combate não é de
  // graça).
  if (
    staffAttack &&
    !inWater &&
    (keys[" "] || keys["x"]) &&
    attack.cooldown <= 0 &&
    !attack.active
  ) {
    // CAJADO (v0.6): sem golpe corpo a corpo nem hitbox — o ataque vira um
    // tiro de energia (o loop cria o projétil). Mesmo cooldown de ataque,
    // mesma mira teleguiada (vira pro inimigo mais perto dentro do
    // alcance do tiro) e a animação é só visual (skillAnimFrames), igual à
    // das habilidades.
    attack.cooldown = stats.attackCooldown;
    if (hud.mana < staffAttack.manaCost) {
      // Parte 15: o tiro gasta mana. Sem o suficiente ele NÃO sai (sem animação,
      // sem projétil, sem entrar em combate) e avisa na tela; o aviso repete no
      // ritmo do ataque (o cooldown acima), não a cada frame.
      damageNumbers.push({
        id: nextDamageNumberId(),
        x: pos.x,
        y: pos.y - 30,
        value: 0,
        timer: 45,
        maxTimer: 45,
        isCrit: false,
        taken: true,
        text: "Sem mana!",
        color: "#60a5fa",
      });
    } else {
      hud.mana -= staffAttack.manaCost;
      attack.skillAnimFrames = PLAYER_CONFIG.attackDuration;
      const targetDirection = findAutoTargetDirection(
        pos,
        enemies,
        staffRangePx(staffAttack),
      );
      if (targetDirection) dirRef.current = targetDirection;
      staffShot = (targetDirection ?? dirRef.current) as Direction;
      markCombatAction(combatState, performance.now());
    }
  } else if (bowAttack && bowCycle) {
    // ARCO (parte 18): sem golpe corpo a corpo nem soco, nem recarregando — o
    // ataque vira uma flecha por vez (intervalo = stats.attackCooldown, 0,7 s da
    // arma menos o bônus de DES). Ao soltar a 5ª flecha começa a recarga e o
    // ataque fica travado até ela acabar (o HUD mostra o progresso).
    if (
      !inWater &&
      (keys[" "] || keys["x"]) &&
      attack.cooldown <= 0 &&
      !attack.active &&
      // recarregando OU trocando de flecha (parte 19): não atira
      !isBowBusy(bowCycle)
    ) {
      const magic = bowCycle.arrowType === "magica";
      if (magic && hud.mana < MAGIC_ARROW_MANA_COST) {
        // Flecha MÁGICA (parte 19): gasta mana; sem ela a flecha não sai (nem
        // gasta flecha do ciclo) e avisa, no ritmo do ataque.
        attack.cooldown = stats.attackCooldown;
        damageNumbers.push({
          id: nextDamageNumberId(),
          x: pos.x,
          y: pos.y - 30,
          value: 0,
          timer: 45,
          maxTimer: 45,
          isCrit: false,
          taken: true,
          text: "Sem mana!",
          color: "#60a5fa",
        });
      } else if (spendArrow(bowCycle, bowReloadFramesNow)) {
        if (magic) hud.mana -= MAGIC_ARROW_MANA_COST;
        attack.cooldown = stats.attackCooldown;
        attack.skillAnimFrames = PLAYER_CONFIG.attackDuration;
        // Mesma mira teleguiada do cajado: vira pro inimigo mais perto dentro do
        // alcance da flecha.
        const targetDirection = findAutoTargetDirection(pos, enemies, bowRangePx());
        if (targetDirection) dirRef.current = targetDirection;
        bowShot = (targetDirection ?? dirRef.current) as Direction;
        markCombatAction(combatState, performance.now());
      }
    }
  } else if (
    !inWater &&
    (keys[" "] || keys["x"]) &&
    attack.cooldown <= 0 &&
    !attack.active
  ) {
    attack.active = true;
    attack.duration = PLAYER_CONFIG.attackDuration;
    attack.cooldown = stats.attackCooldown;

    // Teleguiado: com um inimigo vivo dentro do raio de detecção, o
    // player vira automaticamente pra encará-lo ANTES do golpe — não
    // precisa mais estar de frente pra acertar quem tá do lado ou atrás.
    // Sem ninguém no raio, ataca pra onde já estava olhando (de sempre).
    // Também atualiza dirRef.current (não só attack.direction), porque é
    // ele que decide o sprite exibido — o player precisa VISUALMENTE
    // virar, não só a hitbox virar por baixo dos panos.
    // O raio de detecção acompanha o alcance da arma (frente do player +
    // profundidade da hitbox), pra não virar pra quem o golpe não alcança.
    const targetDirection = findAutoTargetDirection(
      pos,
      enemies,
      PLAYER_CONFIG.hitboxOffset + meleeReachPx,
    );
    if (targetDirection) dirRef.current = targetDirection;
    attack.direction = (targetDirection ??
      dirRef.current) as AttackState["direction"];
    attack.reach = meleeReachPx;

    attack.hitEnemyIds = new Set();
  }

  // Hitbox ativa — checa colisão com inimigos
  if (attack.active && attack.duration > 0) {
    const hitbox = getHitbox(pos, attack.direction, attack.reach);

    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;

      // Checa se o centro do inimigo está dentro da hitbox
      if (attack.hitEnemyIds?.has(enemy.id)) continue;

      const hit =
        enemy.x >= hitbox.x &&
        enemy.x <= hitbox.x + hitbox.w &&
        enemy.y >= hitbox.y &&
        enemy.y <= hitbox.y + hitbox.h;

      if (hit) {
        // Astúcia (Goblin, parte 9b): o ataque normal é golpe físico direto e
        // pode ser esquivado — o golpe passa reto e não vale de novo neste
        // swing.
        if (tryDodge(enemy, damageNumbers)) {
          attack.hitEnemyIds?.add(enemy.id);
          alertEnemyToPlayer(enemy); // esquivou, mas percebeu de onde veio o golpe
          continue;
        }
        // Rolagem de crítico — chance vem da Precisão (atributo secundário)
        const isCrit = Math.random() < stats.critChance;
        const rawDamage = isCrit
          ? stats.damage * stats.critDamageMultiplier
          : stats.damage;
        // Defesa do inimigo (RES dele) reduz o dano recebido, com piso de 1
        const dmg = Math.max(1, Math.round(rawDamage - enemy.defense));

        if (isCrit) {
          critHits++;
          playCrit(enemy.race);
        } else {
          playHit(enemy.race);
        }

        // Causa dano — e o inimigo descobre onde o player está e vai atrás
        // (parte 11, enemies/enemyAggro.ts)
        alertEnemyToPlayer(enemy);
        applyLifesteal(hud, Math.min(dmg, enemy.hp), lifestealPct); // dano que de fato tirou
        enemy.hp = Math.max(0, enemy.hp - dmg);
        markCombatAction(combatState, performance.now());

        // Flash vermelho no inimigo
        enemy.hitFlashTimer = PLAYER_CONFIG.hitFlashDuration;
        attack.hitEnemyIds?.add(enemy.id);

        damageNumbers.push({
          id: nextDamageNumberId(),
          x: enemy.x + (Math.random() * 10 - 5),
          y: enemy.y - 20, // sobe um pouco acima do inimigo
          value: dmg,
          timer: DAMAGE_NUMBER_LIFETIME,
          maxTimer: DAMAGE_NUMBER_LIFETIME,
          isCrit,
          taken: false,
        });

        // Knockback — empurra o inimigo na direção do ataque (força vem de FOR)
        const { knockbackForce } = stats;
        switch (attack.direction) {
          case "right":
            enemy.knockbackX = knockbackForce;
            enemy.knockbackY = 0;
            break;
          case "left":
            enemy.knockbackX = -knockbackForce;
            enemy.knockbackY = 0;
            break;
          case "down":
            enemy.knockbackX = 0;
            enemy.knockbackY = knockbackForce;
            break;
          case "up":
            enemy.knockbackX = 0;
            enemy.knockbackY = -knockbackForce;
            break;
        }

        if (enemy.hp <= 0) {
          // Morte resolvida no caminho ÚNICO (animação, som, score, abate e
          // drop) — ver combat/resolveEnemyKill.ts. O XP é somado aqui.
          if (resolveEnemyKill(enemy, hud, pickups, killedRaces, killedTiers))
            xpGained += enemy.xpReward; // esqueleto que vai se reconstruir não dá XP ainda
        }
      }
    }

    attack.duration -= dt;
    if (attack.duration <= 0) attack.active = false;
  }

  // ── FLASH DO PLAYER ───────────────────────────────────────
  if (attack.hitFlash > 0) attack.hitFlash -= dt;

  // ── SEPARAÇÃO FÍSICA ──────────────────────────────────────
  separateFromPlayer(pos, enemies);

  for (const dn of damageNumbers) {
    dn.timer -= dt;
    dn.y -= 0.4 * dt;
  }

  return { xpGained, killedRaces, killedTiers, critHits, staffShot, bowShot };
}
