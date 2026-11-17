import type { EffectDefinition } from "../effectTypes";
import { SLIME_REGEN_PCT_PER_SECOND } from "../../combat/regeneration";

// Cura contínua — efeito POSITIVO do núcleo de slime (ver
// entities/effects/nucleoEffect.ts). A cura de verdade (hpMaxPctPerSecond) vive
// na config do núcleo (NucleoTemporaryEffect), não aqui: esta definição só
// dá ao anel nome, descrição, cor e ícone. O `levels` tem 1 entrada só por
// exigência do tipo — a duração real é a CARGA restante do núcleo.
export const CURA_CONTINUA: EffectDefinition = {
  id: "cura_continua",
  name: "Cura contínua",
  description: `O núcleo cura ${SLIME_REGEN_PCT_PER_SECOND}% da sua vida máxima por segundo enquanto você está em combate.`,
  polarity: "positive",
  color: "#4ade80",
  iconSrc: "/assets/effects/icons/cura_continua.png",
  levels: [{ durationMs: 0 }],
};
