import type { SkillDefinition } from "./skillTypes";
import { CORTANTE_SKILLS } from "./cortante";

// Mesmo padrão de itemRegistry.ts: um Record só, id → definição, juntando
// o Record de cada pasta de categoria. Só "cortante" existe até agora —
// "impacto", "penetrante" e "magia" ganham a própria pasta (mesmo
// padrão) quando a primeira habilidade de cada uma nascer.
export const SKILLS: Record<string, SkillDefinition> = {
  ...CORTANTE_SKILLS,
};

export function getSkillDefinition(skillId: string): SkillDefinition | undefined {
  return SKILLS[skillId];
}
