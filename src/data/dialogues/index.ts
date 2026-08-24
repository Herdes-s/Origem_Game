import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import { isReadyForRankUp, type PlayerIdentity } from "../../entities/player/playerIdentity";
import { ARLY_FIRST_MEETING } from "./arly";
import { BELY_FIRST_MEETING } from "./bely";
import { GUARDA_LABIRINTO_1_SEM_FICHA, GUARDA_LABIRINTO_2_SEM_FICHA } from "./guardas";
import { HYA_FIRST_MEETING, HYA_RANK_UP } from "./hya";

// Mapa id do NPC → roteiro do primeiro encontro.
const FIRST_MEETING_SCRIPTS: Record<string, DialogueScript> = {
  ferreiro: ARLY_FIRST_MEETING,
  vendedora_pocoes: BELY_FIRST_MEETING,
  recepcionista_guilda: HYA_FIRST_MEETING,
  guarda_labirinto_1: GUARDA_LABIRINTO_1_SEM_FICHA,
  guarda_labirinto_2: GUARDA_LABIRINTO_2_SEM_FICHA,
};

// Decide qual roteiro (se algum) tocar ao interagir com um NPC:
// 1. Nunca viu esse NPC → primeiro encontro.
// 2. Já viu, é a Hya, e o player já fez a ficha + entregou as 5
//    missões, mas ainda não tem rank → cena de virar aventureiro
//    verificado (ver playerIdentity.ts → isReadyForRankUp).
// 3. Qualquer outro caso → null (sem diálogo; GamePage decide se abre
//    o painel funcional direto ou bloqueia por falta de rank).
export function getDialogueScript(
  npcId: string,
  seenFirstMeeting: boolean,
  identity: PlayerIdentity,
): DialogueScript | null {
  if (!seenFirstMeeting) {
    return FIRST_MEETING_SCRIPTS[npcId] ?? null;
  }

  if (npcId === "recepcionista_guilda" && isReadyForRankUp(identity)) {
    return HYA_RANK_UP;
  }

  return null;
}
