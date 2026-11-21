import type { EffectDefinition } from "../effectTypes";

// Clareza — efeito POSITIVO do elemento luz (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// Mecânica (parte 8): amplia a visão (raio de luz do player em mapa escuro, +50%). "Revelar inimigos escondidos" NÃO existe: o jogo não tem inimigo escondido.
export const CLAREZA: EffectDefinition = {
  id: "clareza",
  name: "Clareza",
  description: "Revela inimigos escondidos e amplia sua visão por 4 segundos.",
  iconSrc: "/assets/effects/icons/clareza.png",
  polarity: "positive",
  color: "#fde047",
  levels: [{ durationMs: 4000, visionMultiplier: 1.5 }],
};
