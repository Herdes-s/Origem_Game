import type { SkillDefinition } from "../../skillTypes";

// COMBATE (v0.6, parte 9b do sistema de combate) — habilidade ATIVA do
// GOBLIN, de TIPO cortante: sequência de 3 cortes rápidos de 50% do dano do
// próprio monstro cada; o último corte causa SANGRAMENTO (1% da vida do alvo
// por segundo, por 3 s — efeito "sangramento"). Recarga de 6 s. Sugestão do
// doc "Sistema de Combate" (ele ainda confirma).
//
// O PLAYER também aprende (livro_combate, parte 10): 3 cortes de 50% de
// (dano do jogador + dano da arma) cada, e o último deixa o INIMIGO sangrando
// (1% da vida máxima dele por segundo, 3 s). Já o MONSTRO usa o mesmo
// registro com monsterDamagePercent (% do dano dele) e sangra o PLAYER. Exige
// arma cortante, como o Corte. Não tem lugar no jogo ainda (sem recompensa).
export const COMBATE: SkillDefinition = {
  id: "combate",
  name: "Combate",
  category: "cortante",
  description: "Três cortes rápidos em sequência; o último deixa o alvo sangrando.",
  damage: 0, // dano real é monsterDamagePercent
  damagePercent: 50, // player: por golpe (3 golpes)
  monsterDamagePercent: 50,
  comboHits: 3,
  comboIntervalMs: 250,
  appliesPlayerEffectOnLastHit: "sangramento", // monstro: sangra o player
  appliesEnemyBleedOnLastHit: { pctPerSecond: 1, durationMs: 3000 }, // player: sangra o inimigo
  exhaustionGain: 25, // soma ao medidor de Exaustão (provisório)
  cooldownMs: 6000,
  requiredLevel: 1,
  color: "#dc2626",
  spriteKey: "fx_corte",
  iconSrc: "/assets/skills/icons/combate.png",
  range: "curto",
  rangeDistance: 1.5, // provisório
  telegraphMs: 400, // preparação curta: são cortes rápidos
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
