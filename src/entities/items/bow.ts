import { WEAPON_STATS, weaponReachPx } from "./weaponStats";
import { FRAMES_PER_SECOND } from "./weaponStats";

// ARCO (v0.6, parte 18 do sistema de combate — doc "Sistema de Combate:
// Decisões Confirmadas", seção Arqueiro). Arma de tipo novo, PROJÉTIL: o ataque
// básico dispara uma FLECHA em ciclos de 5 tiros, seguidos de uma recarga em que
// o jogador NÃO pode atacar. Qualquer classe com o arco na mão usa o ciclo (a
// classe Arqueiro só chega na parte 20). Nesta parte só existe a flecha FÍSICA
// (dano = FOR × 1,5 + 18 do arco, com knockback); a flecha mágica e a troca
// de tipo são da parte 19. Feito na forja (ver crafting/recipes.ts).
//
// Números do doc (iniciais, a ajustar depois dos testes):
//   flechas por ciclo 5 · intervalo 0,7 s · recarga 3 s · dano do arco 18.
// A DESTREZA reduz o intervalo (0,4 frame por ponto, piso 8 frames — já feito em
// totalStats.ts, o intervalo vem do weaponStats) e a RECARGA em 2% por ponto
// (piso de 50% da base = 1,5 s). Como o intervalo, a recarga usa a DES total do
// jogador (já com efeitos), então com os 5 pontos iniciais ela já cai a 2,7 s.
export const BOW_ITEM_ID = "arco";

export type BowAttackConfig = {
  itemId: string;
  damage: number; // dano do ARCO (vem de weaponStats.ts); o dano do jogador já está no stats.damage
  arrowsPerCycle: number;
  reloadSeconds: number;
  projectileSpeed: number; // px por frame de referência
  color: string; // fallback se o sprite não carregar
  spriteKey: string; // ver skillSprites.ts
  impactSpriteKey: string;
};

export function getBowAttack(
  itemId: string | null | undefined,
): BowAttackConfig | null {
  if (itemId !== BOW_ITEM_ID) return null;
  return {
    itemId: BOW_ITEM_ID,
    damage: WEAPON_STATS[BOW_ITEM_ID].damage,
    arrowsPerCycle: 5,
    reloadSeconds: 3,
    projectileSpeed: 7,
    color: "#d6d3d1",
    spriteKey: "fx_flecha",
    impactSpriteKey: "fx_impacto_flecha",
  };
}

// Alcance do tiro em pixels (12 m = 384 px).
export function bowRangePx(): number {
  return weaponReachPx(WEAPON_STATS[BOW_ITEM_ID]);
}

export const BOW_RELOAD_REDUCTION_PER_DES = 0.02;
export const BOW_RELOAD_MIN_FACTOR = 0.5;

// Recarga em FRAMES com a DES de agora: base × (1 − 2% por ponto), piso 50%.
export function bowReloadFrames(
  config: BowAttackConfig,
  des: number,
): number {
  const factor = Math.max(
    BOW_RELOAD_MIN_FACTOR,
    1 - des * BOW_RELOAD_REDUCTION_PER_DES,
  );
  return config.reloadSeconds * FRAMES_PER_SECOND * factor;
}

// Estado do ciclo (mora num ref do GamePage, não vai pro save: ao carregar o
// jogo o ciclo começa cheio).
export type BowCycle = {
  arrowsLeft: number;
  reloadFrames: number; // frames que FALTAM de recarga; > 0 = recarregando
  reloadTotalFrames: number; // duração total da recarga em andamento (pra barra)
  idleFrames: number; // frames sem atirar com o ciclo pela metade
  lastSyncKey: string; // último estado enviado pro HUD (evita re-render à toa)
};

// Ciclo parado e cheio por padrão.
export const BOW_IDLE_RESET_FRAMES = 3 * FRAMES_PER_SECOND;

export function createBowCycle(arrowsPerCycle = 5): BowCycle {
  return {
    arrowsLeft: arrowsPerCycle,
    reloadFrames: 0,
    reloadTotalFrames: 0,
    idleFrames: 0,
    lastSyncKey: "",
  };
}

export function isBowReloading(cycle: BowCycle): boolean {
  return cycle.reloadFrames > 0;
}

// Avança o ciclo `dt` frames: termina a recarga (volta a ter as 5 flechas) e, se
// o jogador parou de atirar no meio do ciclo, depois de 3 s o ciclo é refeito.
export function tickBowCycle(
  cycle: BowCycle,
  dt: number,
  arrowsPerCycle: number,
): void {
  if (cycle.reloadFrames > 0) {
    cycle.reloadFrames -= dt;
    if (cycle.reloadFrames <= 0) {
      cycle.reloadFrames = 0;
      cycle.reloadTotalFrames = 0;
      cycle.arrowsLeft = arrowsPerCycle;
      cycle.idleFrames = 0;
    }
    return;
  }
  if (cycle.arrowsLeft < arrowsPerCycle) {
    cycle.idleFrames += dt;
    if (cycle.idleFrames >= BOW_IDLE_RESET_FRAMES) {
      cycle.arrowsLeft = arrowsPerCycle;
      cycle.idleFrames = 0;
    }
  }
}

// Gasta uma flecha. false = não dá (recarregando). Ao gastar a última, começa a
// recarga (com a duração da DES de agora).
export function spendArrow(
  cycle: BowCycle,
  reloadFrames: number,
): boolean {
  if (cycle.reloadFrames > 0 || cycle.arrowsLeft <= 0) return false;
  cycle.arrowsLeft -= 1;
  cycle.idleFrames = 0;
  if (cycle.arrowsLeft === 0) {
    cycle.reloadFrames = reloadFrames;
    cycle.reloadTotalFrames = reloadFrames;
  }
  return true;
}

// O que o HUD mostra: flechas que restam e o progresso da recarga (0 a 1; null
// se não está recarregando).
export type BowHudState = {
  equipped: boolean;
  arrowsLeft: number;
  arrowsPerCycle: number;
  reloadProgress: number | null;
};

export const NO_BOW_HUD: BowHudState = {
  equipped: false,
  arrowsLeft: 0,
  arrowsPerCycle: 5,
  reloadProgress: null,
};

export function toBowHudState(
  cycle: BowCycle,
  arrowsPerCycle: number,
): BowHudState {
  return {
    equipped: true,
    arrowsLeft: cycle.arrowsLeft,
    arrowsPerCycle,
    reloadProgress:
      cycle.reloadFrames > 0 && cycle.reloadTotalFrames > 0
        ? 1 - cycle.reloadFrames / cycle.reloadTotalFrames
        : null,
  };
}

// Chave do estado do HUD (flechas + progresso em passos de 5%): só reenvia pro
// React quando muda, no máximo ~20 vezes por recarga.
export function bowHudKey(state: BowHudState): string {
  return `${state.equipped ? 1 : 0}|${state.arrowsLeft}|${
    state.reloadProgress === null ? "-" : Math.round(state.reloadProgress * 20)
  }`;
}
