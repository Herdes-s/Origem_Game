import type { EffectDefinition } from "../effectTypes";

// Renovação — efeito POSITIVO do elemento água (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Cura 1,25% da vida máxima por segundo × 4 s = 5% (healMaxHpPctPerSecond em tickEffects).
export const RENOVACAO: EffectDefinition = {
  id: "renovacao",
  name: "Renovação",
  description: "Regenera 5% da sua vida máxima ao longo de 4 segundos.",
  iconSrc: "/assets/effects/icons/renovacao.png",
  polarity: "positive",
  color: "#38bdf8",
  levels: [{ durationMs: 4000, healMaxHpPctPerSecond: 1.25 }],
};
