import type { SkillDefinition } from "../skillTypes";
import { TIRO_CERTEIRO } from "./tiroCerteiro";

// Habilidades de categoria "projetil" (parte 20) — as do ARQUEIRO. Mesmo padrão
// das outras pastas de categoria: um Record id → definição, juntado em skillRegistry.ts.
export const PROJETIL_SKILLS: Record<string, SkillDefinition> = {
  [TIRO_CERTEIRO.id]: TIRO_CERTEIRO,
};
