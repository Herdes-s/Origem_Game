import type { SkillDefinition } from "../skillTypes";
import { BOLA_DE_AGUA } from "./bolaDeAgua";
import { RAJADA_DE_TESTE } from "./rajadaDeTeste";

export const MAGIA_SKILLS: Record<string, SkillDefinition> = {
  [BOLA_DE_AGUA.id]: BOLA_DE_AGUA,
  [RAJADA_DE_TESTE.id]: RAJADA_DE_TESTE,
};
