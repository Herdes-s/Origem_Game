import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import { ARLY_FIRST_MEETING } from "./arly";
import { BELY_FIRST_MEETING } from "./bely";
import { HYA_FIRST_MEETING } from "./hya";

// Mapa id do NPC → roteiro do primeiro encontro. Só existe "primeiro
// encontro" por enquanto — depois que o save marca aquele NPC como já
// visto (ver entities/dialogue/dialogueState.ts), o player não vê mais
// diálogo nenhum, vai direto pro craft/venda. Quando existir um roteiro
// "de volta" (não previsto ainda), essa função troca de assinatura pra
// receber também um `seen: boolean` e escolher qual dos dois devolver.
const FIRST_MEETING_SCRIPTS: Record<string, DialogueScript> = {
  ferreiro: ARLY_FIRST_MEETING,
  vendedora_pocoes: BELY_FIRST_MEETING,
  recepcionista_guilda: HYA_FIRST_MEETING,
};

// null pra NPCs sem roteiro (ex: "mural_missoes", que é um objeto, não
// uma pessoa — não faz sentido ter diálogo).
export function getFirstMeetingScript(npcId: string): DialogueScript | null {
  return FIRST_MEETING_SCRIPTS[npcId] ?? null;
}
