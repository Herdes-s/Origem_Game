import type { EffectDefinition } from "../effectTypes";

// Trevas (elemento trevas) — efeito NEGATIVO de excesso do medidor de Trevas
// (ver elementMeter.ts): a tela fica mais escura (`screenOverlay`). Antes
// era "escuridao" — o id passou a "trevas" em tudo (decisão do doc de
// combate). O ícone ainda é o escuridao.png antigo. Número placeholder.
export const TREVAS: EffectDefinition = {
  id: "trevas",
  name: "Trevas",
  description: "Uma escuridão sobrenatural toma conta da sua visão.",
  polarity: "negative",
  color: "#1e1b4b",
  iconSrc: "/assets/effects/icons/escuridao.png",
  // durationMs 3000: vale quando o efeito é APLICADO por uma habilidade (Osso
  // Arremessado do Esqueleto, parte 9c); entrando pelo medidor ele é
  // sustentado e este tempo não conta.
  levels: [{ durationMs: 3000, screenOverlay: { color: "0, 0, 0", alpha: 0.55 } }],
};
