import type { SkillDefinition } from "../skillTypes";
import { CRITICO } from "./critico";

// Categoria "passiva": habilidades que não se "usam" — só têm efeito
// enquanto equipadas num slot passivo (ver passiveBonuses.ts).
export const PASSIVA_SKILLS: Record<string, SkillDefinition> = {
  [CRITICO.id]: CRITICO,
};
