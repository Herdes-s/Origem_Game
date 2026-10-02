import type { SkillDefinition } from "./skillTypes";
import { CORTANTE_SKILLS } from "./cortante";
import { MAGIA_SKILLS } from "./magia";
import { IMPACTO_SKILLS } from "./impacto";
import { PENETRANTE_SKILLS } from "./penetrante";

// Mesmo padrão de itemRegistry.ts: um Record só, id → definição, juntando
// o Record de cada pasta de categoria.
export const SKILLS: Record<string, SkillDefinition> = {
  ...CORTANTE_SKILLS,
  ...MAGIA_SKILLS,
  ...IMPACTO_SKILLS,
  ...PENETRANTE_SKILLS,
};

export function getSkillDefinition(skillId: string): SkillDefinition | undefined {
  return SKILLS[skillId];
}
