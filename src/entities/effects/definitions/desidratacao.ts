import type { EffectDefinition } from "../effectTypes";

// Desidratação (elemento água) — dano contínuo leve. Mesmo mecanismo da
// queimadura, só que mais fraco e com cara de "sede" em vez de fogo.
// Números placeholder pra ele balancear testando.
export const DESIDRATACAO: EffectDefinition = {
  id: "desidratacao",
  name: "Desidratação",
  description: "Você está desidratado e perde vida aos poucos.",
  polarity: "negative",
  color: "#0891b2",
  iconSrc: "/assets/effects/icons/desidratacao.png",
  levels: [
    { durationMs: 4000, damagePerSecond: 0.5 },
    { durationMs: 5000, damagePerSecond: 1 },
    { durationMs: 6000, damagePerSecond: 1.5 },
  ],
};
