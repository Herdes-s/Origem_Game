import type { EffectDefinition } from "../effectTypes";

// Sombra — efeito POSITIVO do elemento trevas (v0.6, parte 5): entra ao USAR uma
// habilidade desse elemento e dura 4 s (usar de novo renova, não empilha).
// A MECÂNICA (roubo de vida de 5% do dano causado) ainda não existe: hoje é só o ícone e o tempo. Vem com a Área de Trevas (parte 8).
export const SOMBRA: EffectDefinition = {
  id: "sombra",
  name: "Sombra",
  description: "Recupera vida igual a 5% do dano que você causa por 4 segundos.",
  polarity: "positive",
  color: "#6d28d9",
  levels: [{ durationMs: 4000 }],
};
