import type { EffectDefinition } from "../effectTypes";

// Sangramento (v0.6, parte 9b) — efeito NEGATIVO aplicado pelo último corte
// do Combate do Goblin: perde 1% da vida MÁXIMA por segundo, por 3 s (some
// sozinho; levar outro corte renova os 3 s, não acumula). Ignora a defesa,
// como os outros danos contínuos (queimadura, desidratação); a ESP reduz o
// dano e a duração (ver tickEffects / applyEffect). Números do doc.
export const SANGRAMENTO: EffectDefinition = {
  id: "sangramento",
  name: "Sangramento",
  description: "Você está sangrando: perde 1% da vida máxima por segundo.",
  iconSrc: "/assets/effects/icons/sangramento.png",
  polarity: "negative",
  color: "#b91c1c",
  levels: [{ durationMs: 3000, damageMaxHpPctPerSecond: 1 }],
};
