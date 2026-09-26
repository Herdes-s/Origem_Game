import type { SkillDefinition } from "../skillTypes";
import { GOLPE_DE_TESTE } from "./golpeDeTeste";

// Cada habilidade mora na sua própria pasta (ver golpeDeTeste/) — esse
// arquivo só junta todas as da categoria "cortante" num Record, pro
// skillRegistry.ts (que junta TODAS as categorias) não precisar saber
// quantos arquivos existem lá dentro.
export const CORTANTE_SKILLS: Record<string, SkillDefinition> = {
  [GOLPE_DE_TESTE.id]: GOLPE_DE_TESTE,
};
