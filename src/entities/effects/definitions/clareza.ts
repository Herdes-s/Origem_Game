import type { EffectDefinition } from "../effectTypes";

// Clareza — efeito POSITIVO do elemento luz (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// A MECÂNICA ainda não existe (não há inimigo escondido nem raio de visão no jogo): hoje é só o ícone e o tempo. Vem com a Bola de Luz (parte 8).
export const CLAREZA: EffectDefinition = {
  id: "clareza",
  name: "Clareza",
  description: "Revela inimigos escondidos e amplia sua visão por 4 segundos.",
  polarity: "positive",
  color: "#fde047",
  levels: [{ durationMs: 4000 }],
};
