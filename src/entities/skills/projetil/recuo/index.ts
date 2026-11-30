import type { SkillDefinition } from "../../skillTypes";

// RECUO (v0.6, parte 20b — doc "Sistema de Combate: Decisões Confirmadas",
// seção Arqueiro). Habilidade comum do ARQUEIRO de MOVIMENTO: salta 6 m PARA
// TRÁS (oposto à direção em que ele olha), parando na primeira parede, e a
// recarga das flechas em andamento termina 1 s mais cedo. Recarga de 8 s.
// Mesma BUILD do Tiro Certeiro:
//  - flecha FÍSICA: sem mana, +20 de Exaustão;
//  - flecha MÁGICA: 15 de mana e +10 no medidor do elemento (aplica o efeito
//    positivo dele, ex: Leveza do Vento).
// Não causa dano. O salto é INSTANTÂNEO (o player aparece no destino, com poeira
// na saída e na chegada), decisão de Claude, ele ainda não viu. Sem espaço pra
// saltar (parede logo atrás) a habilidade NÃO sai e não gasta nada. Aventureiro
// usa com 70% do poder (não muda nada aqui: não tem dano). Provisório.
export const RECUO: SkillDefinition = {
  id: "recuo",
  name: "Recuo",
  category: "projetil",
  description:
    "Salta 6 metros para trás e termina 1 segundo mais cedo a recarga das flechas. Exige o arco. Com a flecha mágica leva o elemento escolhido.",
  damage: 0,
  cooldownMs: 8000,
  requiredLevel: 1,
  color: "#d6b98c",
  spriteKey: "fx_recuo", // poeira do salto
  iconSrc: "/assets/skills/icons/recuo.png",
  range: "curto", // sem mira: dispara na hora, sem alvo
  rangeDistance: 0,
  dashMeters: 6, // 6 m = 192 px = 3 tiles
  reloadSkipMs: 1000,
  elementFollowsPlayer: true, // só na build mágica: o efeito positivo e o medidor
  meterGain: 10,
  exhaustionGain: 20,
  manaCost: 15,
  rarity: "comum",
  compatibleClasses: ["arqueiro"],
};
