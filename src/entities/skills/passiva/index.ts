import type { SkillDefinition } from "../skillTypes";
import { CRITICO } from "./critico";
import { REGENERACAO } from "./regeneracao";
import { DIVISAO } from "./divisao";
import { ASTUCIA } from "./astucia";
import { RECONSTRUCAO } from "./reconstrucao";

// Categoria "passiva": habilidades que não se "usam" — só têm efeito
// enquanto equipadas num slot passivo (ver passiveBonuses.ts).
export const PASSIVA_SKILLS: Record<string, SkillDefinition> = {
  [CRITICO.id]: CRITICO,
  [REGENERACAO.id]: REGENERACAO,
  [DIVISAO.id]: DIVISAO,
  [ASTUCIA.id]: ASTUCIA,
  [RECONSTRUCAO.id]: RECONSTRUCAO,
};
