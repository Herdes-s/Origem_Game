import type { EffectDefinition } from "../effectTypes";

// Cegueira (elemento luz) — efeito PURAMENTE visual (`screenOverlay`),
// sem nenhum efeito mecânico ainda: clareia a tela, como se tivesse
// ofuscado.
export const CEGUEIRA: EffectDefinition = {
  id: "cegueira",
  name: "Cegueira",
  description: "Sua visão fica ofuscada por um clarão.",
  polarity: "negative",
  color: "#fef9c3",
  iconSrc: "/assets/effects/icons/cegueira.png",
  levels: [
    { durationMs: 3000, screenOverlay: { color: "255, 255, 255", alpha: 0.3 } },
    { durationMs: 4000, screenOverlay: { color: "255, 255, 255", alpha: 0.5 } },
    { durationMs: 5000, screenOverlay: { color: "255, 255, 255", alpha: 0.7 } },
  ],
};
