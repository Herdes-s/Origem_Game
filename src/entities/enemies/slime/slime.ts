import type { EnemyTierConfig } from "../enemyTypes";
import { RESPAWN_GAME_MS } from "../enemyTypes";
import type { AttributeWeights } from "../enemyLeveling";

// RAÇA: SLIME — "personalidade" tanque: peso bem mais alto em CON/RES do
// que em DES, então tende a sair lento e resistente (ver enemyLeveling.ts
// pra como o peso vira atributo de verdade).
export const SLIME_ATTRIBUTE_WEIGHTS: AttributeWeights = {
  for: 1,
  des: 0.6,
  con: 1.5,
  res: 1.3,
};

// Hierarquia da raça: slime (vaga solto) → slimeHeroi (patrulha) →
// bossSlime (patrulha, maior e mais raro). O MAPA decide quem nasce e em
// que level (data/maps/*.ts) — aqui só ficam as características fixas do
// "cargo". Sprite reaproveitado: ainda não existe arte própria pro tier
// de chefão, então bossSlime usa a mesma sheet "forte" só que maior — até
// ter sprite dedicado (mesmo espírito de placeholder do resto do jogo).
//
// contactRadius (distância pra encostar e causar dano) subiu em todos os
// tiers — antes ficava bem menor que o alcance de ataque do player
// (~70-72px, ver PLAYER_CONFIG.attackRadius/hitboxOffset+hitboxW em
// player.ts), então dava pra ficar batendo e recuando sem nunca entrar
// no alcance de contra-ataque do inimigo (kiting trivial). Agora chega
// perto (boss praticamente empata com o player).
export const SLIME_TIERS: Record<string, EnemyTierConfig> = {
  slime: {
    tier: "slime",
    race: "slime",
    label: "Slime",
    spriteStyle: "directional",
    spriteKey: "slime_weak",
    sizeScale: 1,
    behavior: "wander",
    visionRadius: 180,
    contactRadius: 50,
    baseSpeed: 1.75,
    damageCooldown: 60,
    color: "#4ade80",
    description: "Uma massa gelatinosa que se arrasta pelo chão. Fraco sozinho, mas some em bando.",
    xpTier: "normal",
    scoreReward: 10,
    respawnGameMs: RESPAWN_GAME_MS.normal,
    drop: { itemId: "pedaco_slime", chance: 1, min: 1, max: 2 },
  },
  slimeHeroi: {
    tier: "slimeHeroi",
    race: "slime",
    label: "Slime Herói",
    spriteStyle: "directional",
    spriteKey: "slime_strong",
    sizeScale: 1.25,
    behavior: "patrol",
    visionRadius: 260,
    contactRadius: 60,
    baseSpeed: 1.98,
    damageCooldown: 50,
    color: "#16a34a",
    description: "Um slime mais velho e denso, endurecido por ter sobrevivido a muitas lutas.",
    xpTier: "heroi",
    scoreReward: 25,
    respawnGameMs: RESPAWN_GAME_MS.heroi,
    drop: { itemId: "pedaco_slime", chance: 1, min: 2, max: 4 },
  },
  bossSlime: {
    tier: "bossSlime",
    race: "slime",
    label: "Slime Chefão",
    spriteStyle: "directional",
    spriteKey: "slime_strong", // placeholder — reaproveita a sheet "forte", maior
    sizeScale: 1.7,
    behavior: "stationary",
    visionRadius: 320,
    contactRadius: 72,
    baseSpeed: 2.61,
    damageCooldown: 40,
    color: "#0f5132",
    description: "O núcleo de toda uma colônia de slimes, crescido a um tamanho absurdo. Pulsa com energia própria.",
    xpTier: "boss",
    scoreReward: 60,
    respawnGameMs: RESPAWN_GAME_MS.boss,
    drop: { itemId: "nucleo_slime", chance: 1, min: 1, max: 1 },
  },
};