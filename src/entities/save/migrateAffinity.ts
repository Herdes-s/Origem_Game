import {
  ADVENTURER_CLASS_ID,
  rollAffinity,
  sanitizeAffinity,
} from "../affinity/affinity";
import type { SaveData } from "./saveGame";

// Afinidade no save (parte 13). Roda em todo loadGame, é idempotente:
// - afinidade salva inválida (faltou elemento, número estranho) é descartada;
// - save antigo que JÁ está numa classe de verdade e ainda não tem sorteio
//   (a afinidade nasceu depois) sorteia agora, uma vez, e fica guardado — sem
//   isso essa pessoa nunca sortearia, porque o sorteio normal acontece ao
//   TROCAR de classe (ver applyClassChange em usePlayerSkills.ts);
// - save de Aventureiro sem sorteio segue sem sorteio (sorteia na 1ª troca).
export function migrateSaveAffinity(save: SaveData): SaveData {
  const valid = sanitizeAffinity(save.affinity);
  const classId = save.identity?.classe ?? ADVENTURER_CLASS_ID;

  if (valid) {
    // já tinha: devolve o save com o objeto limpo (sem campos extras)
    return { ...save, affinity: valid };
  }

  const { affinity: _discarded, ...rest } = save;
  void _discarded;
  if (classId !== ADVENTURER_CLASS_ID) {
    return { ...rest, affinity: rollAffinity() };
  }
  return rest;
}
