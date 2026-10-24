import type { EffectDefinition } from "../effectTypes";

// Cansaço (elemento vento) — lentidão (multiplica a velocidade de
// movimento). Primeiro efeito do motor a usar `speedMultiplier` em vez
// de dano contínuo — ver playerMovement.ts/useGameLoop.ts.
export const CANSACO: EffectDefinition = {
  id: "cansaco",
  name: "Cansaço",
  description: "Seus movimentos ficam mais lentos.",
  polarity: "negative",
  color: "#84cc16",
  iconSrc: "/assets/effects/icons/cansaco.png",
  levels: [
    { durationMs: 4000, speedMultiplier: 0.85 },
    { durationMs: 5000, speedMultiplier: 0.7 },
    { durationMs: 6000, speedMultiplier: 0.55 },
  ],
};
