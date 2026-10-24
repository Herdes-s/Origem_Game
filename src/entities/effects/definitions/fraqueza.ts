import type { EffectDefinition } from "../effectTypes";

// Fraqueza (elemento terra) — a ideia de verdade é reduzir o DANO
// causado, mas isso ainda não está ligado em lugar nenhum (precisa
// mexer no cálculo de dano do ataque normal e das habilidades, fica pra
// um passe de balanceamento futuro). Por enquanto reaproveita o mesmo
// `speedMultiplier` do cansaço, mais fraco, só pra já existir e poder
// ser testado — ajuste quando o efeito de dano real entrar.
export const FRAQUEZA: EffectDefinition = {
  id: "fraqueza",
  name: "Fraqueza",
  description: "Você está enfraquecido.",
  polarity: "negative",
  color: "#a16207",
  iconSrc: "/assets/effects/icons/fraqueza.png",
  levels: [
    { durationMs: 4000, speedMultiplier: 0.92 },
    { durationMs: 5000, speedMultiplier: 0.85 },
    { durationMs: 6000, speedMultiplier: 0.78 },
  ],
};
