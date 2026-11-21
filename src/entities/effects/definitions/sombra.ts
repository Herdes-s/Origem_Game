import type { EffectDefinition } from "../effectTypes";

// Sombra — efeito POSITIVO do elemento trevas (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Mecânica (parte 8): roubo de vida de 5% do dano causado, ver combat/lifesteal.ts.
export const SOMBRA: EffectDefinition = {
  id: "sombra",
  name: "Sombra",
  description: "Recupera vida igual a 5% do dano que você causa por 4 segundos.",
  iconSrc: "/assets/effects/icons/sombra.png",
  polarity: "positive",
  color: "#6d28d9",
  levels: [{ durationMs: 4000, lifestealPct: 5 }],
};
