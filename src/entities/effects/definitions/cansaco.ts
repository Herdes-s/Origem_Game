import type { EffectDefinition } from "../effectTypes";

// Cansaço (elemento vento) — efeito NEGATIVO de excesso do medidor de Vento
// (ver elementMeter.ts): a velocidade de movimento diminui. Um nível só;
// número placeholder (o do antigo nível 2).
export const CANSACO: EffectDefinition = {
  id: "cansaco",
  name: "Cansaço",
  description: "Seus movimentos ficam mais lentos.",
  polarity: "negative",
  color: "#84cc16",
  iconSrc: "/assets/effects/icons/cansaco.png",
  levels: [{ durationMs: 0, speedMultiplier: 0.7 }],
};
