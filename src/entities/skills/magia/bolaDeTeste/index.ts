import type { SkillDefinition } from "../../skillTypes";

// Habilidade de TESTE de longo alcance (v0.6, parte 8) — valida mira +
// projétil fim a fim: toca o ícone (arma), toca no cenário (mira), sai
// um projétil que viaja até 6 tiles ou até colidir com qualquer coisa.
// Mesmo espírito da golpeDeTeste (cortante/curto alcance): existe só
// pra provar o motor, não pra ser uma habilidade de verdade balanceada.
export const BOLA_DE_TESTE: SkillDefinition = {
  id: "bola_de_teste",
  name: "Bola de Teste",
  category: "magia",
  description: "Habilidade de teste do motor — projétil simples de longo alcance.",
  damage: 12,
  cooldownMs: 2000,
  requiredLevel: 1,
  color: "#0ea5e9",
  spriteKey: "fx_magia_agua",
  impactSpriteKey: "fx_explosao_agua",
  iconSrc: "/assets/skills/icons/bola_de_teste.png",
  range: "longo",
  rangeDistance: 6,
  projectileSpeed: 6,
  explosionRadius: 1.5, // parte 3: explode em área ao acertar (provisório; vira a Bola de Água na parte 4)
  element: "agua",
  manaCost: 8,
  // Preparação de 0,6s (mesmo valor do padrão do monstro, então o goblin
  // chefão que também usa esta habilidade não muda) — o player precisa
  // ficar parado carregando antes do projétil sair.
  telegraphMs: 600,
  rarity: "comum",
  compatibleClasses: ["mago"],
};
