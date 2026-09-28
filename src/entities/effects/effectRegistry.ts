import type { EffectDefinition } from "./effectTypes";
import { QUEIMADURA } from "./definitions/queimadura";

// Mesmo padrão de itemRegistry/skillRegistry: um Record só, id → definição.
export const EFFECTS: Record<string, EffectDefinition> = {
  [QUEIMADURA.id]: QUEIMADURA,
};

export function getEffectDefinition(effectId: string): EffectDefinition | undefined {
  return EFFECTS[effectId];
}
