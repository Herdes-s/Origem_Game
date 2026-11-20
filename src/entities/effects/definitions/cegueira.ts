import type { EffectDefinition } from "../effectTypes";

// Cegueira (elemento luz) — efeito NEGATIVO de excesso do medidor de Luz
// (ver elementMeter.ts): a tela fica branca (`screenOverlay`) e a visão
// diminui (visionMultiplier: o raio de luz do player em mapa escuro cai 40%).
// Números placeholder.
export const CEGUEIRA: EffectDefinition = {
  id: "cegueira",
  name: "Cegueira",
  description: "Sua visão fica ofuscada por um clarão.",
  polarity: "negative",
  color: "#fef9c3",
  iconSrc: "/assets/effects/icons/cegueira.png",
  levels: [
    {
      durationMs: 0,
      screenOverlay: { color: "255, 255, 255", alpha: 0.5 },
      visionMultiplier: 0.6,
    },
  ],
};
