import type { EffectDefinition } from "../effectTypes";

// Dividido (v0.6, parte 10) — efeito POSITIVO da passiva DIVISÃO do player (a
// versão do player da passiva do Slime): ao cair a 50% de vida, o corpo "se
// divide em dois" por 8 s e cada golpe vale como dois de 60% (120% no total).
// Entra uma vez por combate (ver gameLoopSteps.ts → tickPassives). Números
// derivados do doc do Slime (2 corpos x 60% do dano); placeholder pra ele
// balancear.
export const DIVIDIDO: EffectDefinition = {
  id: "dividido",
  name: "Dividido",
  description: "Seu corpo se divide em dois: você causa 20% a mais de dano por 8 segundos.",
  polarity: "positive",
  color: "#4ade80",
  iconSrc: "/assets/effects/icons/dividido.png",
  levels: [{ durationMs: 8000, damageMultiplier: 1.2 }],
};
