import type { EnemyTierConfig } from "../enemyTypes";
import { RESPAWN_GAME_MS } from "../enemyTypes";
import type { AttributeWeights } from "../enemyLeveling";

// RAÇA: ESQUELETO — "personalidade" ágil e frágil: peso bem mais alto em DES
// do que em CON/RES, então tende a sair rápido e fraco na defesa (ver
// enemyLeveling.ts pra como o peso vira atributo de verdade).
export const ESQUELETO_ATTRIBUTE_WEIGHTS: AttributeWeights = {
  for: 1,
  des: 1.7,
  con: 0.5,
  res: 0.6,
};

// Hierarquia da raça: esqueleto (vaga solto) → esqueletoHeroi (patrulha) →
// bossEsqueleto (patrulha, maior e mais raro). O MAPA decide quem nasce e em
// que level (data/maps/*.ts) — aqui só ficam as características fixas do
// "cargo". Sprite reaproveitado: as 3 tiers usam a mesma sheet (o esqueleto
// já era compartilhado entre fraco/forte antes) — só o tamanho de desenho
// muda, até ter arte própria pro chefão.
//
// contactRadius (distância pra encostar e causar dano) subiu em todos os
// tiers — antes ficava bem menor que o alcance de ataque do player
// (~70-72px, ver PLAYER_CONFIG.attackRadius/hitboxOffset+hitboxW em
// player.ts), então dava pra ficar batendo e recuando sem nunca entrar
// no alcance de contra-ataque do inimigo (kiting trivial). Agora chega
// perto (boss praticamente empata com o player).
export const ESQUELETO_TIERS: Record<string, EnemyTierConfig> = {
  esqueleto: {
    tier: "esqueleto",
    race: "esqueleto",
    label: "Esqueleto",
    spriteStyle: "directional",
    spriteKey: "esqueleto",
    sizeScale: 1,
    behavior: "wander",
    visionRadius: 200,
    contactRadius: 46,
    baseSpeed: 4.75,
    damageCooldown: 45,
    color: "#fff",
    description: "Ossos reanimados por alguma magia esquecida, ainda vestindo farrapos de uma vida antiga.",
    xpTier: "normal",
    scoreReward: 12,
    respawnGameMs: RESPAWN_GAME_MS.normal,
    drop: { itemId: "osso", chance: 1, min: 1, max: 2 },
    skills: ["osso_arremessado"], // parte 9c: osso perfurante que escurece a tela
    passives: ["reconstrucao"], // parte 9c: revive uma vez com 25% da vida
  },
  esqueletoHeroi: {
    tier: "esqueletoHeroi",
    race: "esqueleto",
    label: "Esqueleto Herói",
    spriteStyle: "directional",
    spriteKey: "esqueleto",
    sizeScale: 1.2,
    behavior: "patrol",
    visionRadius: 280,
    contactRadius: 56,
    baseSpeed: 4.75,
    damageCooldown: 38,
    color: "#fff",
    description: "Um esqueleto mais antigo, com a armadura enferrujada mas os golpes ainda precisos.",
    xpTier: "heroi",
    scoreReward: 28,
    respawnGameMs: RESPAWN_GAME_MS.heroi,
    drop: { itemId: "osso", chance: 1, min: 2, max: 4 },
    skills: ["osso_arremessado"], // parte 9c (o chefão fica como está)
    passives: ["reconstrucao"],
  },
  bossEsqueleto: {
    tier: "bossEsqueleto",
    race: "esqueleto",
    label: "Esqueleto Chefão",
    spriteStyle: "directional",
    spriteKey: "esqueleto", // placeholder — reaproveita a mesma sheet, maior
    sizeScale: 1.6,
    behavior: "stationary",
    visionRadius: 340,
    contactRadius: 68,
    baseSpeed: 4.75,
    damageCooldown: 30,
    color: "#fff",
    description: "O guardião de algum túmulo esquecido, maior e mais pesado que os outros de sua espécie.",
    xpTier: "boss",
    scoreReward: 65,
    respawnGameMs: RESPAWN_GAME_MS.boss,
  },
};