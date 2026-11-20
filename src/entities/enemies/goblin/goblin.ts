import type { EnemyTierConfig } from "../enemyTypes";
import { RESPAWN_GAME_MS } from "../enemyTypes";
import type { AttributeWeights } from "../enemyLeveling";

// RAÇA: GOBLIN — "personalidade" ágil e frágil: peso bem mais alto em DES
// do que em CON/RES, então tende a sair rápido e fraco na defesa (ver
// enemyLeveling.ts pra como o peso vira atributo de verdade).
export const GOBLIN_ATTRIBUTE_WEIGHTS: AttributeWeights = {
  for: 1,
  des: 1.7,
  con: 0.5,
  res: 0.6,
};

// Hierarquia da raça: goblin (vaga solto) → goblinHeroi (patrulha) →
// bossGoblin (patrulha, maior e mais raro). O MAPA decide quem nasce e em
// que level (data/maps/*.ts) — aqui só ficam as características fixas do
// "cargo". Sprite reaproveitado: as 3 tiers usam a mesma sheet (o goblin
// já era compartilhado entre fraco/forte antes) — só o tamanho de desenho
// muda, até ter arte própria pro chefão.
//
// contactRadius (distância pra encostar e causar dano) subiu em todos os
// tiers — antes ficava bem menor que o alcance de ataque do player
// (~70-72px, ver PLAYER_CONFIG.attackRadius/hitboxOffset+hitboxW em
// player.ts), então dava pra ficar batendo e recuando sem nunca entrar
// no alcance de contra-ataque do inimigo (kiting trivial). Agora chega
// perto (boss praticamente empata com o player).
export const GOBLIN_TIERS: Record<string, EnemyTierConfig> = {
  goblin: {
    tier: "goblin",
    race: "goblin",
    label: "Goblin",
    spriteStyle: "directional",
    spriteKey: "goblin",
    sizeScale: 1,
    behavior: "wander",
    visionRadius: 200,
    contactRadius: 46,
    baseSpeed: 2.93,
    damageCooldown: 45,
    color: "#65a30d",
    description: "Pequeno, rápido e oportunista. Ataca em grupo e foge se ficar sozinho contra alguém forte.",
    xpTier: "normal",
    scoreReward: 12,
    respawnGameMs: RESPAWN_GAME_MS.normal,
    drop: { itemId: "sangue_de_goblin", chance: 1, min: 1, max: 2 },
    passives: ["astucia"], // parte 9b: 15% de esquiva de golpe físico direto
  },
  goblinHeroi: {
    tier: "goblinHeroi",
    race: "goblin",
    label: "Goblin Herói",
    spriteStyle: "directional",
    spriteKey: "goblin",
    sizeScale: 1.2,
    behavior: "patrol",
    visionRadius: 280,
    contactRadius: 56,
    baseSpeed: 3.77,
    damageCooldown: 38,
    color: "#3f6212",
    description: "Um goblin que sobreviveu o bastante pra liderar os outros — mais ousado e mais bem armado.",
    xpTier: "heroi",
    scoreReward: 28,
    respawnGameMs: RESPAWN_GAME_MS.heroi,
    drop: { itemId: "sangue_de_goblin", chance: 1, min: 2, max: 4 },
    skills: ["combate"], // parte 9b (o chefão segue só com a Bola de Água)
    passives: ["astucia"],
  },
  bossGoblin: {
    tier: "bossGoblin",
    race: "goblin",
    label: "Goblin Chefão",
    spriteStyle: "directional",
    spriteKey: "goblin", // placeholder — reaproveita a mesma sheet, maior
    sizeScale: 1.6,
    behavior: "stationary",
    visionRadius: 340,
    contactRadius: 68,
    baseSpeed: 5.86,
    damageCooldown: 30,
    color: "#1a2e05",
    description: "O maior goblin já visto na região, envolto numa fúria que parece nunca se esgotar.",
    xpTier: "boss",
    scoreReward: 65,
    respawnGameMs: RESPAWN_GAME_MS.boss,
    drop: { itemId: "nucleo_goblin", chance: 1, min: 1, max: 1 },
    // v0.6 parte 11 — demonstração do loadout de habilidade de monstro:
    // arremessa a mesma Bola de Água que o player pode usar, com
    // preparação (telegraph) antes de sair de verdade.
    skills: ["combate"],
    passives: ["astucia"],
  },
};
