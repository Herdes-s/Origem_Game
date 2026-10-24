import type { EffectDefinition } from "./effectTypes";
import { QUEIMADURA } from "./definitions/queimadura";
import { DESIDRATACAO } from "./definitions/desidratacao";
import { CANSACO } from "./definitions/cansaco";
import { FRAQUEZA } from "./definitions/fraqueza";
import { CEGUEIRA } from "./definitions/cegueira";
import { ESCURIDAO } from "./definitions/escuridao";
import { CURA_CONTINUA } from "./definitions/curaContinua";
import { FURIA } from "./definitions/furia";

// Mesmo padrão de itemRegistry/skillRegistry: um Record só, id → definição.
export const EFFECTS: Record<string, EffectDefinition> = {
  [QUEIMADURA.id]: QUEIMADURA,
  [DESIDRATACAO.id]: DESIDRATACAO,
  [CANSACO.id]: CANSACO,
  [FRAQUEZA.id]: FRAQUEZA,
  [CEGUEIRA.id]: CEGUEIRA,
  [ESCURIDAO.id]: ESCURIDAO,
  [CURA_CONTINUA.id]: CURA_CONTINUA,
  [FURIA.id]: FURIA,
};

export function getEffectDefinition(effectId: string): EffectDefinition | undefined {
  return EFFECTS[effectId];
}
