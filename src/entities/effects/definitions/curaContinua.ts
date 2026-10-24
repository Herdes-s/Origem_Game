import type { EffectDefinition } from "../effectTypes";

// Cura contínua — efeito POSITIVO do núcleo de slime (ver
// entities/effects/nucleoEffect.ts). A cura de verdade (hpPerSecond) vive
// na config do núcleo (NucleoTemporaryEffect), não aqui: esta definição só
// dá ao anel nome, descrição, cor e ícone. O `levels` tem 1 entrada só por
// exigência do tipo — a duração real é a CARGA restante do núcleo.
export const CURA_CONTINUA: EffectDefinition = {
  id: "cura_continua",
  name: "Cura contínua",
  description: "O núcleo cura você aos poucos enquanto está em combate.",
  polarity: "positive",
  color: "#4ade80",
  iconSrc: "/assets/effects/icons/cura_continua.png",
  levels: [{ durationMs: 0 }],
};
