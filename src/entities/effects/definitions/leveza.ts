import type { EffectDefinition } from "../effectTypes";

// Leveza — efeito POSITIVO do elemento vento (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Multiplicador de velocidade (getSpeedMultiplier).
export const LEVEZA: EffectDefinition = {
  id: "leveza",
  name: "Leveza",
  description: "Aumenta sua velocidade de movimento em 15% por 4 segundos.",
  iconSrc: "/assets/effects/icons/leveza.png",
  polarity: "positive",
  color: "#84cc16",
  levels: [{ durationMs: 4000, speedMultiplier: 1.15 }],
};
