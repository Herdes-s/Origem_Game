import type { SkillDefinition } from "./skillTypes";
import { CORTANTE_SKILLS } from "./cortante";
import { MAGIA_SKILLS } from "./magia";

// Mesmo padrão de itemRegistry.ts: um Record só, id → definição, juntando
// o Record de cada pasta de categoria. "impacto" e "penetrante" ganham a
// própria pasta (mesmo padrão) quando a primeira habilidade de cada uma
// nascer.
export const SKILLS: Record<string, SkillDefinition> = {
  ...CORTANTE_SKILLS,
  ...MAGIA_SKILLS,
};

export function getSkillDefinition(skillId: string): SkillDefinition | undefined {
  return SKILLS[skillId];
}
