import type { EffectDefinition } from "../effectTypes";

// Escuridão (elemento trevas) — "a tela escurece", efeito PURAMENTE
// visual (`screenOverlay`), mesma mecânica da cegueira só que escura em
// vez de clara.
export const ESCURIDAO: EffectDefinition = {
  id: "escuridao",
  name: "Escuridão",
  description: "Uma escuridão sobrenatural toma conta da sua visão.",
  polarity: "negative",
  color: "#1e1b4b",
  iconSrc: "/assets/effects/icons/escuridao.png",
  levels: [
    { durationMs: 3000, screenOverlay: { color: "0, 0, 0", alpha: 0.35 } },
    { durationMs: 4000, screenOverlay: { color: "0, 0, 0", alpha: 0.55 } },
    { durationMs: 5000, screenOverlay: { color: "0, 0, 0", alpha: 0.75 } },
  ],
};
