import type { EffectDefinition } from "../effectTypes";

// Desidratação (elemento água) — efeito NEGATIVO de excesso do medidor de
// Água (ver elementMeter.ts): perde vida por falta de água no corpo, mais
// fraco que a queimadura. Um nível só; número placeholder pra balancear.
export const DESIDRATACAO: EffectDefinition = {
  id: "desidratacao",
  name: "Desidratação",
  description: "Você está desidratado e perde vida aos poucos.",
  polarity: "negative",
  color: "#0891b2",
  iconSrc: "/assets/effects/icons/desidratacao.png",
  levels: [{ durationMs: 0, damagePerSecond: 1 }],
};
