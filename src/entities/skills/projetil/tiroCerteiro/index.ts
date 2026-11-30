import type { SkillDefinition } from "../../skillTypes";

// TIRO CERTEIRO (v0.6, parte 20 — doc "Sistema de Combate: Decisões
// Confirmadas", seção Arqueiro). Habilidade comum do ARQUEIRO: um tiro em ALVO
// ÚNICO, de longo alcance, com 220% de dano e CRÍTICO GARANTIDO, recarga de 8 s.
// Exige o arco equipado (categoria "projetil"). A BUILD é o tipo de flecha em uso
// na hora do disparo:
//  - flecha FÍSICA: sem mana, dano de FOR (jogador + 18 do arco) e +30 no medidor
//    de Exaustão (provisório, na proporção do Guerreiro);
//  - flecha MÁGICA: 25 de mana, dano de INT × 0,9, leva o ELEMENTO do jogador
//    (sprite, efeito positivo e +15 no medidor do elemento, com a força e o
//    acúmulo por afinidade das partes 14/14b).
// O Aventureiro usa com 70% do poder. É a recompensa da missão da guilda do
// Arqueiro (derrotar 25 inimigos com arco). Números do doc, provisórios.
export const TIRO_CERTEIRO: SkillDefinition = {
  id: "tiro_certeiro",
  name: "Tiro Certeiro",
  category: "projetil",
  description:
    "Um tiro em alvo único, de longo alcance, que sempre causa dano crítico. Exige o arco. Com a flecha mágica leva o elemento escolhido.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 220,
  cooldownMs: 8000,
  requiredLevel: 1,
  color: "#fcd34d",
  // Build física: a flecha comum. A mágica troca pelos sprites do elemento
  // (elementSprites, a mesma arte da flecha mágica do ataque básico).
  spriteKey: "fx_flecha",
  impactSpriteKey: "fx_impacto_flecha",
  iconSrc: "/assets/skills/icons/tiro_certeiro.png",
  range: "longo",
  rangeDistance: 6, // em TILES: 6 tiles = 12 m = 384 px, o mesmo alcance do arco
  projectileSpeed: 10, // mais rápido que a flecha comum (7)
  // sem explosionRadius: alvo único, para no primeiro inimigo
  guaranteedCrit: true,
  elementFollowsPlayer: true, // só na build mágica (ver activateSkill)
  elementSprites: {
    fogo: { spriteKey: "fx_flecha_fogo", impactSpriteKey: "fx_explosao_cajado_fogo" },
    agua: { spriteKey: "fx_flecha_agua", impactSpriteKey: "fx_explosao_cajado_agua" },
    terra: { spriteKey: "fx_flecha_terra", impactSpriteKey: "fx_explosao_cajado_terra" },
    vento: { spriteKey: "fx_flecha_vento", impactSpriteKey: "fx_explosao_cajado_vento" },
  },
  meterGain: 15, // build mágica: +15 no medidor do elemento (aplica o efeito positivo dele)
  exhaustionGain: 30, // build física: +30 no medidor de Exaustão
  manaCost: 25, // só na build mágica
  telegraphMs: 300, // mirada curta: o player para um instante antes de soltar
  rarity: "comum",
  compatibleClasses: ["arqueiro"],
};
