// ARMAS (v0.6, parte 1 do sistema de combate) — números do documento
// "Sistema de Combate: Classes, Habilidades e Elementos". Uma tabela só por
// itemId, com os valores NA UNIDADE DO DOCUMENTO (dano, segundos, metros);
// a conversão pra unidade do jogo (frames e pixels) mora nos dois helpers
// abaixo, então recalibrar a conversão é mexer em UMA constante.
//
// Substitui entities/combat/weaponDamageBonus.ts (bônus fixo +8/+5/+3):
// agora o dano da arma é o dano de verdade dela, e o ataque normal é
//   dano do jogador (FOR × 1,5) + dano da arma
// (as habilidades usam o mesmo "jogador + arma" × % — parte 4).
//
// Mão vazia = PUNHOS (arma de verdade, categoria impacto). Qualquer item na
// mão direita que não esteja na tabela também cai em punhos.
//
// Arma nova = uma entrada aqui (+ weaponCategory na definição do item).
export type WeaponStats = {
  damage: number; // dano base da arma (soma ao dano do jogador)
  intervalSeconds: number; // tempo entre ataques, antes do bônus de DES
  reachMeters: number; // alcance do golpe (corpo a corpo) ou do tiro (cajado)
};

// Conversão do documento → jogo (decidido: 1 m = 32 px, meio tile; o jogo
// roda a 60 fps de referência, a mesma escala de dt do resto).
export const PX_PER_METER = 32;
export const FRAMES_PER_SECOND = 60;

export const PUNHOS: WeaponStats = {
  damage: 16,
  intervalSeconds: 0.5,
  reachMeters: 1,
};

export const WEAPON_STATS: Record<string, WeaponStats> = {
  espada_de_ferro: { damage: 20, intervalSeconds: 0.6, reachMeters: 2 },
  machado: { damage: 32, intervalSeconds: 1.1, reachMeters: 2 },
  picareta: { damage: 26, intervalSeconds: 0.9, reachMeters: 2.5 },
  cajado: { damage: 18, intervalSeconds: 0.8, reachMeters: 15 },
  // Parte 18: o ARCO dispara flechas (items/bow.ts). Números do doc.
  arco: { damage: 18, intervalSeconds: 0.7, reachMeters: 12 },
};

export function getWeaponStats(itemId: string | null | undefined): WeaponStats {
  if (!itemId) return PUNHOS;
  return WEAPON_STATS[itemId] ?? PUNHOS;
}

// Frames entre ataques ANTES do bônus de DES (DES tira 0,4 frame por ponto,
// ver SCALING.cooldownReductionPerDes — a conta final é em totalStats.ts).
export function weaponIntervalFrames(weapon: WeaponStats): number {
  return weapon.intervalSeconds * FRAMES_PER_SECOND;
}

// Alcance em pixels. Corpo a corpo: é a PROFUNDIDADE da hitbox a partir da
// frente do player (PLAYER_CONFIG.hitboxOffset continua valendo, então a
// espada, 64 px, fica quase igual ao alcance de antes, 60 px). Cajado: a
// distância máxima do tiro.
export function weaponReachPx(weapon: WeaponStats): number {
  return weapon.reachMeters * PX_PER_METER;
}
