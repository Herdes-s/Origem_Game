import type { SkillDefinition } from "../skillTypes";
import { CORTE } from "./corte";
import { COMBATE } from "./combate";

// Cada habilidade mora na sua própria pasta (ver corte/) — esse
// arquivo só junta todas as da categoria "cortante" num Record, pro
// skillRegistry.ts (que junta TODAS as categorias) não precisar saber
// quantos arquivos existem lá dentro.
export const CORTANTE_SKILLS: Record<string, SkillDefinition> = {
  [CORTE.id]: CORTE,
  [COMBATE.id]: COMBATE,
};
