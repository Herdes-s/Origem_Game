import type { EffectDefinition } from "../effectTypes";

// Fraqueza (elemento terra) — efeito NEGATIVO de excesso do medidor de Terra
// (ver elementMeter.ts): reduz o DANO que o player CAUSA, no ataque normal e
// nas habilidades (getDamageMultiplier em activeEffects.ts). Um nível só;
// número placeholder (o do antigo nível 2).
export const FRAQUEZA: EffectDefinition = {
  id: "fraqueza",
  name: "Fraqueza",
  description: "Você está enfraquecido: causa menos dano.",
  polarity: "negative",
  color: "#a16207",
  iconSrc: "/assets/effects/icons/fraqueza.png",
  levels: [{ durationMs: 0, damageMultiplier: 0.7 }],
};
