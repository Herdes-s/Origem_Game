import type { EffectDefinition } from "./effectTypes";
import { QUEIMADURA } from "./definitions/queimadura";
import { DESIDRATACAO } from "./definitions/desidratacao";
import { CANSACO } from "./definitions/cansaco";
import { FRAQUEZA } from "./definitions/fraqueza";
import { CEGUEIRA } from "./definitions/cegueira";
import { TREVAS } from "./definitions/trevas";
import { EXAUSTAO } from "./definitions/exaustao";
import { DIVIDIDO } from "./definitions/dividido";
import { SANGRAMENTO } from "./definitions/sangramento";
import { RENOVACAO } from "./definitions/renovacao";
import { IMPETO } from "./definitions/impeto";
import { FIRMEZA } from "./definitions/firmeza";
import { LEVEZA } from "./definitions/leveza";
import { CLAREZA } from "./definitions/clareza";
import { SOMBRA } from "./definitions/sombra";
import { CURA_CONTINUA } from "./definitions/curaContinua";
import { FURIA } from "./definitions/furia";
import { VENENO } from "./definitions/veneno";

// Mesmo padrão de itemRegistry/skillRegistry: um Record só, id → definição.
export const EFFECTS: Record<string, EffectDefinition> = {
  [QUEIMADURA.id]: QUEIMADURA,
  [DESIDRATACAO.id]: DESIDRATACAO,
  [CANSACO.id]: CANSACO,
  [FRAQUEZA.id]: FRAQUEZA,
  [CEGUEIRA.id]: CEGUEIRA,
  [TREVAS.id]: TREVAS,
  [EXAUSTAO.id]: EXAUSTAO,
  [DIVIDIDO.id]: DIVIDIDO,
  [SANGRAMENTO.id]: SANGRAMENTO,
  [RENOVACAO.id]: RENOVACAO,
  [IMPETO.id]: IMPETO,
  [FIRMEZA.id]: FIRMEZA,
  [LEVEZA.id]: LEVEZA,
  [CLAREZA.id]: CLAREZA,
  [SOMBRA.id]: SOMBRA,
  [CURA_CONTINUA.id]: CURA_CONTINUA,
  [FURIA.id]: FURIA,
  [VENENO.id]: VENENO,
};

export function getEffectDefinition(effectId: string): EffectDefinition | undefined {
  return EFFECTS[effectId];
}
