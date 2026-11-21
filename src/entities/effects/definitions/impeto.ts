import type { EffectDefinition } from "../effectTypes";

// Ímpeto — efeito POSITIVO do elemento fogo (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Multiplicador de dano causado (getDamageMultiplier), vale no ataque normal e nas habilidades.
export const IMPETO: EffectDefinition = {
  id: "impeto",
  name: "Ímpeto",
  description: "Causa 10% a mais de dano por 4 segundos.",
  iconSrc: "/assets/effects/icons/impeto.png",
  polarity: "positive",
  color: "#f97316",
  levels: [{ durationMs: 4000, damageMultiplier: 1.1 }],
};
