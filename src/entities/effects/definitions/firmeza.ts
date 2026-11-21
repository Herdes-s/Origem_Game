import type { EffectDefinition } from "../effectTypes";

// Firmeza — efeito POSITIVO do elemento terra (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Multiplicador de defesa (getDefenseMultiplier), vale no dano que o player recebe.
export const FIRMEZA: EffectDefinition = {
  id: "firmeza",
  name: "Firmeza",
  description: "Aumenta sua defesa em 15% por 4 segundos.",
  iconSrc: "/assets/effects/icons/firmeza.png",
  polarity: "positive",
  color: "#a16207",
  levels: [{ durationMs: 4000, defenseMultiplier: 1.15 }],
};
