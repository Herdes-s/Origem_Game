import type { EffectDefinition } from "../effectTypes";

// Queimadura (elemento fogo) — efeito NEGATIVO de excesso: entra quando o
// medidor de Fogo chega a 100 e dura até ele baixar (ver elementMeter.ts),
// perdendo vida continuamente (ignora defesa). Um nível só — o número é o do
// antigo nível 2, placeholder pra ele balancear testando.
export const QUEIMADURA: EffectDefinition = {
  id: "queimadura",
  name: "Queimadura",
  description: "Você está pegando fogo e perde vida continuamente.",
  polarity: "negative",
  color: "#ea580c",
  iconSrc: "/assets/effects/icons/queimadura.png",
  levels: [{ durationMs: 0, damagePerSecond: 2 }],
};
