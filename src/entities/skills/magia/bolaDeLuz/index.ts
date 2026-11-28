import type { SkillDefinition } from "../../skillTypes";

// BOLA DE LUZ (v0.6, parte 8 do sistema de combate) — habilidade RARA de
// TIPO mágico: projétil de longo alcance que explode em área, elemento LUZ
// (fixo, primordial). Só o Mago usa (rara: o Aventureiro não aprende).
// Doc "Sistema de Combate": 160% de (dano do jogador + dano da arma), 40 de
// mana, recarga de 14 s, +25 no medidor de Cegueira e aplica Clareza.
// Substitui a Rajada de Teste (o save migra o id, ver migrateSkillIds.ts).
export const BOLA_DE_LUZ: SkillDefinition = {
  id: "bola_de_luz",
  name: "Bola de Luz",
  category: "magia",
  description: "Esfera de luz que explode em área ao atingir o alvo. Ilumina quem a lança.",
  damage: 25, // só o MONSTRO usaria dano fixo; nenhum monstro usa esta (valor da antiga Rajada de Teste)
  damagePercent: 160,
  cooldownMs: 14000,
  requiredLevel: 1,
  color: "#facc15",
  spriteKey: "fx_magia_luz",
  impactSpriteKey: "fx_explosao_luz",
  iconSrc: "/assets/skills/icons/bola_de_luz.png",
  range: "longo",
  rangeDistance: 7,
  projectileSpeed: 7,
  explosionRadius: 1.5, // provisório, ajustar testando
  element: "luz",
  usesLightAxis: true, // parte 17: precisa de 30% de Luz, dano ×1,0 a ×1,3 e cada uso desloca o eixo 5 pontos pra Luz
  meterGain: 25, // +25 no medidor de Luz (Cegueira em 100); aplica Clareza
  manaCost: 40,
  // Habilidade "grande": preparação mais longa (0,9 s), como a antiga Rajada.
  telegraphMs: 900,
  rarity: "rara",
  compatibleClasses: ["mago"],
};
