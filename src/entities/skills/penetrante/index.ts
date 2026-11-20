import type { SkillDefinition } from "../skillTypes";
import { PERFURACAO } from "./perfuracao";
import { OSSO_ARREMESSADO } from "./ossoArremessado";

export const PENETRANTE_SKILLS: Record<string, SkillDefinition> = {
  [PERFURACAO.id]: PERFURACAO,
  [OSSO_ARREMESSADO.id]: OSSO_ARREMESSADO,
};
