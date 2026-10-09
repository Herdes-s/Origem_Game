import type { SkillDefinition } from "../skillTypes";
import { BOLA_DE_TESTE } from "./bolaDeTeste";
import { RAJADA_DE_TESTE } from "./rajadaDeTeste";

export const MAGIA_SKILLS: Record<string, SkillDefinition> = {
  [BOLA_DE_TESTE.id]: BOLA_DE_TESTE,
  [RAJADA_DE_TESTE.id]: RAJADA_DE_TESTE,
};
