import type { SkillDefinition } from "../skillTypes";
import { BOLA_ELEMENTAL } from "./bolaElemental";
import { BOLA_DE_LUZ } from "./bolaDeLuz";
import { AREA_DE_TREVAS } from "./areaDeTrevas";

export const MAGIA_SKILLS: Record<string, SkillDefinition> = {
  [BOLA_ELEMENTAL.id]: BOLA_ELEMENTAL,
  [BOLA_DE_LUZ.id]: BOLA_DE_LUZ,
  [AREA_DE_TREVAS.id]: AREA_DE_TREVAS,
};
