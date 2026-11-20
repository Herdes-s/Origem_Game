import type { SkillDefinition } from "../../skillTypes";

// COMBATE (v0.6, parte 9b do sistema de combate) — habilidade ATIVA do
// GOBLIN, de TIPO cortante: sequência de 3 cortes rápidos de 50% do dano do
// próprio monstro cada; o último corte causa SANGRAMENTO (1% da vida do alvo
// por segundo, por 3 s — efeito "sangramento"). Recarga de 6 s. Sugestão do
// doc "Sistema de Combate" (ele ainda confirma).
//
// SÓ de monstro (monsterOnly): não ganha livro, o player não aprende. Dano
// em % do dano do monstro (monsterDamagePercent), não o dano fixo antigo
// nem a fórmula do player. Como as outras habilidades de monstro, ignora a
// defesa do player (ver enemySkillAI.ts).
export const COMBATE: SkillDefinition = {
  id: "combate",
  name: "Combate",
  category: "cortante",
  description: "Três cortes rápidos em sequência; o último deixa o alvo sangrando.",
  damage: 0, // dano real é monsterDamagePercent
  monsterOnly: true,
  monsterDamagePercent: 50,
  comboHits: 3,
  comboIntervalMs: 250,
  appliesPlayerEffectOnLastHit: "sangramento",
  cooldownMs: 6000,
  requiredLevel: 1,
  color: "#dc2626",
  spriteKey: "fx_corte",
  iconSrc: "/assets/skills/icons/corte.png",
  range: "curto",
  rangeDistance: 1.5, // provisório
  telegraphMs: 400, // preparação curta: são cortes rápidos
  rarity: "comum",
  compatibleClasses: [], // ninguém aprende
};
