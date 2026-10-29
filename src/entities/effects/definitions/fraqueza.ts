import type { EffectDefinition } from "../effectTypes";

// Fraqueza (elemento terra) — reduz o DANO que o player CAUSA, tanto no
// ataque normal quanto nas habilidades (ver getDamageMultiplier em
// activeEffects.ts). Não mexe mais na velocidade (isso é do cansaço). Os
// multiplicadores por nível são placeholder pra ele balancear.
export const FRAQUEZA: EffectDefinition = {
  id: "fraqueza",
  name: "Fraqueza",
  description: "Você está enfraquecido: causa menos dano.",
  polarity: "negative",
  color: "#a16207",
  iconSrc: "/assets/effects/icons/fraqueza.png",
  levels: [
    { durationMs: 4000, damageMultiplier: 0.85 },
    { durationMs: 5000, damageMultiplier: 0.7 },
    { durationMs: 6000, damageMultiplier: 0.55 },
  ],
};
