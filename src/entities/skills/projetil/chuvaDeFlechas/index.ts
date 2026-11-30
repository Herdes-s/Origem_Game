import type { SkillDefinition } from "../../skillTypes";

// CHUVA DE FLECHAS (v0.6, parte 20b — doc "Sistema de Combate: Decisões
// Confirmadas", seção Arqueiro). Habilidade comum do ARQUEIRO: 5 flechas caem
// numa ÁREA PEQUENA (cerca de 3 m) no ponto mirado, 40% de dano cada (200% no
// total), recarga de 10 s. A área é pequena de propósito, pra não competir com a
// Bola Elemental do Mago. Mesma BUILD do Tiro Certeiro (ver tiroCerteiro):
//  - flecha FÍSICA: sem mana, dano de FOR, +35 de Exaustão;
//  - flecha MÁGICA: 30 de mana, dano de INT × 0,9, leva o elemento do jogador
//    (+20 no medidor do elemento, efeito positivo, ciclo e conflito).
// Implementada como ZONA (a mesma da Área de Trevas): 5 ticks de 200 ms = uma
// flecha por tick, a 1ª sai na hora. Os ticks NÃO critam e cada um desconta a
// defesa do inimigo (por isso são 5 acertos de 40% e não vários menores).
// Aventureiro usa com 70% do poder. Valores provisórios, a testar.
export const CHUVA_DE_FLECHAS: SkillDefinition = {
  id: "chuva_de_flechas",
  name: "Chuva de Flechas",
  category: "projetil",
  description:
    "Cinco flechas caem numa área pequena no ponto mirado. Exige o arco. Com a flecha mágica leva o elemento escolhido.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 40, // POR TICK (uma flecha); 5 ticks = 200% no total
  cooldownMs: 10000,
  requiredLevel: 1,
  color: "#fcd34d",
  // Build física: a chuva comum. A mágica troca pela do elemento (elementSprites).
  spriteKey: "fx_chuva_flechas",
  iconSrc: "/assets/skills/icons/chuva_de_flechas.png",
  range: "longo",
  rangeDistance: 6, // até onde a chuva pode ser aberta
  zone: {
    radius: 0.75, // tiles (1 tile = 2 m): 1,5 m de raio = 3 m de diâmetro = 96 px
    durationMs: 1000,
    tickMs: 200, // 1000 / 200 = exatamente 5 flechas
  },
  elementFollowsPlayer: true, // só na build mágica (ver activateSkill)
  elementSprites: {
    fogo: { spriteKey: "fx_chuva_flechas_fogo" },
    agua: { spriteKey: "fx_chuva_flechas_agua" },
    terra: { spriteKey: "fx_chuva_flechas_terra" },
    vento: { spriteKey: "fx_chuva_flechas_vento" },
  },
  meterGain: 20, // build mágica: +20 no medidor do elemento
  exhaustionGain: 35, // build física: +35 no medidor de Exaustão
  manaCost: 30, // só na build mágica
  telegraphMs: 400,
  rarity: "comum",
  compatibleClasses: ["arqueiro"],
};
