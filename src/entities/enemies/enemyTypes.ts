import type { EnemyPassiveId } from "./enemyPassives";
import type { Direction, Position } from "../../types/game";
import type { EnemyAttributes } from "./enemyAttributes";
import type { EnemyRace } from "../../data/maps/types";
import type { EnemyXpTier } from "../player/playerProgress";
import type { FaunaRuntime } from "../fauna/faunaTypes";

export type EnemyBehavior = "patrol" | "wander" | "chase" | "stationary";

export type EnemyAnimState = "idle" | "move" | "attack" | "death";

// "omni" = uma visão só, igual pra qualquer direção (caso do slime — é um
// blob, não tem "lado"). "directional" = sprite com frente/costas/lados
// de verdade, como o goblin (e o player). Hoje as duas raças já são
// directional — campo mantido pro caso de uma raça "omni" futura.
export type EnemySpriteStyle = "omni" | "directional";

// Um TIER é a posição de um inimigo na hierarquia da própria raça (ex:
// slime → slimeHeroi → bossSlime). Substitui o antigo fraco/forte: em vez
// de só 2 variantes com range de atributo fixo, uma raça pode ter quantos
// tiers quiser, e quem decide QUEM nasce e em que level é o MAPA (ver
// data/maps/types.ts) — o tier só define características fixas do
// "cargo" (comportamento, aparência, XP/pontuação). Os atributos em si
// vêm do level (sorteados via AttributeWeights da raça, enemyLeveling.ts),
// não do tier.
// Tempo de JOGO até um slot de spawn (wander/patrol) poder nascer de novo
// depois que o mob dele morre — por TIER (mob comum/herói/chefão), não
// por raça: um bossGoblin e um bossSlime demoram o mesmo tempo, só muda o
// "cargo". Com TIME_SCALE=4 (ver entities/time/gameTime.ts), isso vira
// ~7min30 / 30min / 6h reais respectivamente. Ver
// entities/world/worldEvents.ts pra como isso é registrado e sobrevive a
// sair do mapa e a fechar o jogo.
export const RESPAWN_GAME_MS = {
  normal: 30 * 60 * 1000,
  heroi: 2 * 60 * 60 * 1000,
  boss: 24 * 60 * 60 * 1000,
} as const;

export type EnemyTierConfig = {
  tier: string; // chave única dentro da raça (ex: "slimeHeroi")
  race: EnemyRace;
  label: string; // nome de exibição acima do inimigo
  spriteStyle: EnemySpriteStyle;
  spriteKey: string; // qual sheet do registro (useGameSprites.ts) reaproveitar
  sizeScale: number; // multiplicador de tamanho de desenho (1 = 64px normal)
  // Velocidade BASE do tier (antes do DES): speed final = baseSpeed × (1 +
  // DES × 1%), mesma fórmula do player. Os valores atuais foram calibrados
  // pra cada tier andar em média como andava na fórmula antiga (+0.3 fixo
  // por ponto de DES) nos levels que os mapas usam — a partir daqui é só
  // balancear. Esqueleto Herói/Chefão ainda não aparecem em mapa: usam o
  // mesmo valor do esqueleto comum, placeholder.
  baseSpeed: number;

  // Comportamento PADRÃO do tier (usado quando o mapa não escolhe outro).
  // Qualquer entrada de patrolSpawns pode sobrescrever isso com seu
  // próprio campo `behavior` (ver data/maps/types.ts) — então isso aqui
  // só importa de verdade pra wanderSpawns (que não tem como escolher,
  // sempre usa o padrão do tier) e como fallback quando o mapa não
  // especifica nada. Tiers baixos costumam ter "wander" (vagam soltos,
  // spawn aleatório), tiers médios "patrol" (caminho fixo), tiers
  // "chefão" "stationary" (ficam parados num ponto e só se movem pra
  // perseguir o player quando ele entra em visionRadius — ao perder o
  // player de vista, voltam a andar até esse mesmo ponto, não ficam onde
  // pararam de perseguir) — mas isso é só convenção, não regra.
  behavior: "wander" | "patrol" | "stationary";

  visionRadius: number;
  contactRadius: number;
  damageCooldown: number;
  color: string;
  // Texto do livro de conquistas (v0.5) — ver entities/discoveries/. Só
  // aparece quando o player já MATOU esse tier pelo menos uma vez.
  // Opcional só por segurança de tipo; todo tier definido deveria ter.
  description?: string;
  // Loadout de habilidade FIXO do tier (v0.6, parte 11) — ids do mesmo
  // registro que o player usa (skillRegistry.ts). Opcional: tier sem
  // isso só ataca por contato, como sempre foi. Separado do núcleo de
  // chefão (isso continua à parte, como decidido). Ver
  // entities/enemies/enemySkillAI.ts.
  skills?: string[];
  // Passivas do tier (v0.6, parte 9 — ver enemyPassives.ts): Regeneração e
  // Divisão do Slime. Opcional: tier sem isso não tem nenhuma.
  passives?: EnemyPassiveId[];
  // XP não é mais um número fixo aqui — é calculado na hora de criar o
  // inimigo (ver enemyFactory.ts → computeEnemyXpReward, em
  // entities/player/playerProgress.ts), a partir do LEVEL do inimigo e
  // dessa categoria de cargo. "normal"/"heroi"/"boss" são as mesmas 3
  // categorias de RESPAWN_GAME_MS acima.
  xpTier: EnemyXpTier;
  scoreReward: number;

  // Tempo de jogo até o slot desse tier poder respawnar depois de morto —
  // ver RESPAWN_GAME_MS acima pros 3 valores padrão (normal/heroi/boss).
  respawnGameMs: number;

  // Drop ao morrer — opcional (nem todo tier solta algo ainda). Aponta
  // pro id de um ItemDefinition (entities/items/itemRegistry.ts) só por
  // string, mesmo desacoplamento que já existe entre mapa e raça — o
  // domínio de inimigo nunca importa o de item diretamente.
  drop?: {
    itemId: string;
    chance: number; // 0 a 1
    min: number; // quantidade mínima, se cair o drop
    max: number; // quantidade máxima, inclusive
  };
};

export type Enemy = {
  id: number;
  race: EnemyRace;
  tier: string;
  tierLabel: string;
  level: number;

  x: number;
  y: number;

  hp: number;
  hpMax: number;
  damage: number;
  speed: number;
  knockbackForce: number; // força do empurrão que esse inimigo APLICA no player ao acertar (vem do FOR dele)
  defense: number; // reduz o dano recebido do player (vem de RES)
  critChance: number; // 0 a 1 — chance de crítico ao atacar o player
  critDamageMultiplier: number;

  // Atributos que geraram os stats acima — guardado pra referência/debug
  attributes: EnemyAttributes;

  sizeScale: number;
  spriteKey: string;
  visionRadius: number;
  contactRadius: number;
  damageCooldown: number;
  damageCooldownTimer: number;

  // Comportamento ATUAL (pode virar "chase" temporariamente); ao perder o
  // player de vista, volta pro baseBehavior definido pelo tier — mais
  // barato que resolver o tier de novo a cada frame.
  behavior: EnemyBehavior;
  baseBehavior: EnemyBehavior;

  color: string;
  xpReward: number;
  scoreReward: number;
  drop?: {
    itemId: string;
    chance: number;
    min: number;
    max: number;
  };

  // ANIMAÇÂO
  animState: EnemyAnimState;
  frameIndex: number;
  frameTimer: number;

  // Direção que o inimigo está encarando — só importa pra raças com
  // spriteStyle "directional" (slime ignora, ele é "omni")
  direction: Direction;

  // Flash vermelho ao receber dano
  hitFlashTimer: number;
  // Atordoamento (v0.6, parte 3) — ms restantes; sem o campo ou <= 0 =
  // livre. Ver entities/combat/stun.ts. Opcional: a fábrica não precisa
  // preencher.
  stunMs?: number;
  // Alerta por dano (parte 11, ver enemyAggro.ts): ms restantes em que o inimigo
  // sabe onde o player está e o persegue mesmo fora da visão. Renovado a cada
  // acerto direto do player.
  alertedMs?: number;
  // Cegueira (v0.6, parte 8) — enquanto blindedMs > 0 o raio de visão do
  // inimigo vale visionRadius × blindVisionMultiplier (Área de Trevas, ver
  // skills/skillZone.ts). Quem põe renova todo frame dentro da zona.
  blindedMs?: number;
  blindVisionMultiplier?: number;
  // Passivas de monstro (v0.6, parte 9 — ver enemyPassives.ts). regenPausedMs:
  // ms restantes de pausa da Regeneração do Slime (Impacto pausa 3 s).
  // splitDone: já se dividiu (ou nasceu de uma divisão) — nunca divide de
  // novo. splitFamily: contador COMPARTILHADO entre os slimes da mesma
  // divisão; o abate (missão de caça, drop) só conta quando o último morre.
  regenPausedMs?: number;
  splitDone?: boolean;
  splitFamily?: { alive: number };
  // Passivas do tier copiadas na criação (enemyFactory) — pra o acerto do
  // player consultar (Astúcia) sem procurar o tier toda vez.
  passives?: EnemyPassiveId[];
  // Habilidade em SEQUÊNCIA em andamento (Combate do Goblin, parte 9b — ver
  // enemySkillAI.ts): golpes que faltam e tempo até o próximo. Atordoar
  // cancela.
  skillCombo?: { skillId: string; hitsLeft: number; timerMs: number };
  // Reconstrução do Esqueleto (parte 9c, ver enemyPassives.ts): reconstructed =
  // já usou a única reconstrução; reviveInMs = ms até levantar de novo (só
  // existe enquanto está "morto" esperando); deathAnimFrozen = a animação de
  // morte já parou no último quadro (o corpo fica no chão até levantar).
  // Sangramento sofrido do PLAYER (Combate do player, parte 10): ms restantes,
  // % da vida máxima por segundo e tempo até o próximo tick. Ver combat/enemyBleed.ts.
  bleedMs?: number;
  bleedPctPerSecond?: number;
  bleedTickMs?: number;
  reconstructed?: boolean;
  reviveInMs?: number;
  deathAnimFrozen?: boolean;
  // Habilidade de monstro (v0.6, parte 11) — cooldown PRÓPRIO por
  // habilidade do loadout (ver EnemyTierConfig.skills), e a preparação
  // (telegraph) em andamento agora, se tiver uma — ver
  // entities/enemies/enemySkillAI.ts. Ambos opcionais: inimigo sem
  // loadout nunca usa nenhum dos dois.
  skillCooldowns?: Record<string, number>;
  skillTelegraph?: { skillId: string; remainingMs: number };

  //Knockback - velocidade residual após ser empurrado
  knockbackX: number;
  knockbackY: number;

  deathAnimDone: boolean;

  // Patrulha (tiers com behavior "patrol") — vai e volta entre A e B.
  // Também usado por "stationary": aí patrolA é o PONTO DE ORIGEM (pra
  // onde o inimigo volta ao perder o player de vista) e patrolB/
  // patrolTarget não são usados.
  patrolA?: Position;
  patrolB?: Position;
  patrolTarget?: "A" | "B";

  // Wander (tiers com behavior "wander")
  wanderDx?: number;
  wanderDy?: number;
  wanderTimer?: number;

  // Covil de spawn — se esse inimigo nasceu de um covil (TILE.SPAWN_CAVE),
  // guarda o id do covil pra ele saber quando pode nascer outro no lugar.
  denId?: number;

  // Identidade do SLOT de spawn (wander ou patrol) que gerou esse
  // inimigo — undefined pra inimigo de covil (denId cobre esse caso com
  // seu próprio mecanismo, já existente). É essa chave que grava em
  // WorldEvents quando ele morre, pra saber quando o slot pode nascer de
  // novo (ver entities/enemies/enemySpawner.ts).
  spawnId?: string;

  // FAUNA (v0.7) — presente só em animais (entities/fauna). Quem tem isso
  // é movido por updateFauna, não pela IA de inimigo.
  fauna?: FaunaRuntime;
};