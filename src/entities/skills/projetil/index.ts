import type { SkillDefinition } from "../skillTypes";
import { TIRO_CERTEIRO } from "./tiroCerteiro";
import { CHUVA_DE_FLECHAS } from "./chuvaDeFlechas";
import { RECUO } from "./recuo";

// Habilidades de categoria "projetil" (parte 20) — as do ARQUEIRO. Mesmo padrão
// das outras pastas de categoria: um Record id → definição, juntado em skillRegistry.ts.
export const PROJETIL_SKILLS: Record<string, SkillDefinition> = {
  [TIRO_CERTEIRO.id]: TIRO_CERTEIRO,
  [CHUVA_DE_FLECHAS.id]: CHUVA_DE_FLECHAS,
  [RECUO.id]: RECUO,
};
