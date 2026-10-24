import type { EffectDefinition } from "../effectTypes";

// Queimadura (elemento fogo) — dano contínuo. Reaplicar enquanto já está
// queimando sobe o nível (até o teto = quantidade de níveis abaixo) e
// renova a duração pra do novo nível. Números são placeholder pra ele
// balancear testando.
export const QUEIMADURA: EffectDefinition = {
  id: "queimadura",
  name: "Queimadura",
  description: "Você está pegando fogo e perde vida continuamente.",
  polarity: "negative",
  color: "#ea580c",
  iconSrc: "/assets/effects/icons/queimadura.png",
  levels: [
    { durationMs: 4000, damagePerSecond: 1 },
    { durationMs: 5000, damagePerSecond: 2 },
    { durationMs: 6000, damagePerSecond: 3 },
    { durationMs: 7000, damagePerSecond: 4 },
    { durationMs: 8000, damagePerSecond: 5 },
  ],
};
