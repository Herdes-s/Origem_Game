import type { EffectDefinition } from "../effectTypes";

// Veneno (v0.7) — aplicado pela mordida da aranha da caverna: perde 1,5% da
// vida MÁXIMA por segundo durante 6 s (renova ao ser mordido de novo, não
// acumula). Dano contínuo que ignora a defesa, como queimadura e sangramento.
export const VENENO: EffectDefinition = {
  id: "veneno",
  name: "Veneno",
  description: "Você está envenenado: perde 1,5% da vida máxima por segundo.",
  iconSrc: "/assets/effects/icons/veneno.png",
  polarity: "negative",
  color: "#22c55e",
  levels: [{ durationMs: 6000, damageMaxHpPctPerSecond: 1.5 }],
};
