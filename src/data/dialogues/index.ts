import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import { isReadyForRankUp, isVerifiedAdventurer, type PlayerIdentity } from "../../entities/player/playerIdentity";
import { ARLY_FIRST_MEETING, ARLY_PRE_RANK_FOLLOWUP, ARLY_POS_RANK_F, getArlyIdleDialogue } from "./arly";
import { BELY_FIRST_MEETING, BELY_PRE_RANK_FOLLOWUP, BELY_POS_RANK_F, getBelyIdleDialogue } from "./bely";
import {
  GUARDA_LABIRINTO_1_COM_FICHA,
  GUARDA_LABIRINTO_1_SEM_FICHA,
  GUARDA_LABIRINTO_2_COM_FICHA,
  GUARDA_LABIRINTO_2_SEM_FICHA,
} from "./guardas";
import {
  HYA_FIRST_MEETING,
  HYA_RANK_UP,
  HYA_SEGUNDA_MISSAO_PRINCIPAL,
  buildHyaMidProgress,
  getHyaIdleDialogue,
} from "./hya";

// Mapa id do NPC → roteiro do primeiro encontro.
const FIRST_MEETING_SCRIPTS: Record<string, DialogueScript> = {
  ferreiro: ARLY_FIRST_MEETING,
  vendedora_pocoes: BELY_FIRST_MEETING,
  recepcionista_guilda: HYA_FIRST_MEETING,
};

// Fala de acompanhamento pra quando o player já viu o primeiro encontro
// mas ainda não tem rank F — mesma ideia do checkpoint dos guardas, só
// que aqui é só ida (ainda não existe uma versão "com ficha" escrita
// pra Arly/Bely; quando existir, entra do lado dessa aqui). A da Hya é
// função porque muda com o progresso das missões (ver hya.ts).
const PRE_RANK_FOLLOWUP_SCRIPTS: Record<string, DialogueScript> = {
  ferreiro: ARLY_PRE_RANK_FOLLOWUP,
  vendedora_pocoes: BELY_PRE_RANK_FOLLOWUP,
};

// Fala de "depois do rank F" — toca só UMA vez, na primeira visita ao
// Arly/Bely depois que o player já é aventureiro verificado (ver
// GamePage → seenPosRankF, marcado via onCompleteEffect:
// "mark_pos_rank_f_seen" quando o roteiro termina). Nas visitas
// seguintes, getDialogueScript já retorna null e o painel de loja abre
// direto.
const POS_RANK_F_SCRIPTS: Record<string, DialogueScript> = {
  ferreiro: ARLY_POS_RANK_F,
  vendedora_pocoes: BELY_POS_RANK_F,
};

// Guardas do labirinto não seguem o padrão "só fala uma vez" dos outros
// NPCs — eles são um checkpoint: sempre que o player interage, a fala
// reflete o status ATUAL do rank (barra sem ficha, libera com rank F),
// então nem entram em FIRST_MEETING_SCRIPTS nem olham `seenFirstMeeting`.
const GUARDA_LABIRINTO_SCRIPTS: Record<string, { semFicha: DialogueScript; comFicha: DialogueScript }> = {
  guarda_labirinto_1: { semFicha: GUARDA_LABIRINTO_1_SEM_FICHA, comFicha: GUARDA_LABIRINTO_1_COM_FICHA },
  guarda_labirinto_2: { semFicha: GUARDA_LABIRINTO_2_SEM_FICHA, comFicha: GUARDA_LABIRINTO_2_COM_FICHA },
};

// Decide qual roteiro (se algum) tocar ao interagir com um NPC:
// 1. É um guarda do labirinto → sempre fala, sem/com ficha conforme o
//    rank atual (ver comentário acima).
// 2. Nunca viu esse NPC → primeiro encontro.
// 3. Já viu, é a Hya, e o player já fez a ficha + entregou as 5
//    missões, mas ainda não tem rank → cena de virar aventureiro
//    verificado (ver playerIdentity.ts → isReadyForRankUp).
// 4. Já viu, ainda não tem rank F (e não é o caso 3) → fala de
//    acompanhamento (Hya reflete quantas missões faltam; Arly/Bely
//    repetem a recusa em personagem em vez do texto genérico).
// 5. Já tem rank F e ainda não viu a fala de "depois do rank F" do
//    Arly/Bely → toca ela uma vez (ver POS_RANK_F_SCRIPTS acima).
// 6. É a Hya, já tem rank F, e mainQuest2Status ainda é "not_started"
//    → dá a missão principal 2 (HYA_SEGUNDA_MISSAO_PRINCIPAL), uma
//    única vez (ver playerIdentity.ts).
// 7. Qualquer outro caso (já tem rank F e já viu a fala acima, ou é a
//    Hya com a missão 2 ativa/pronta pra entregar/concluída) → null
//    (sem diálogo; GamePage abre o painel funcional direto).
export function getDialogueScript(
  npcId: string,
  seenFirstMeeting: boolean,
  identity: PlayerIdentity,
  seenPosRankF: boolean,
): DialogueScript | null {
  const guarda = GUARDA_LABIRINTO_SCRIPTS[npcId];
  if (guarda) {
    return isVerifiedAdventurer(identity) ? guarda.comFicha : guarda.semFicha;
  }

  if (!seenFirstMeeting) {
    return FIRST_MEETING_SCRIPTS[npcId] ?? null;
  }

  if (npcId === "recepcionista_guilda") {
    if (isReadyForRankUp(identity)) return HYA_RANK_UP;
    if (!isVerifiedAdventurer(identity)) return buildHyaMidProgress(identity);
    // Missão principal 2 — toca uma única vez, na primeira visita à
    // Hya depois do rank F (ver playerIdentity.ts →
    // MAIN_QUEST_2_TARGET_ANDAR e onCompleteEffect abaixo, que muda
    // mainQuest2Status de "not_started" pra "active").
    if (identity.mainQuest2Status === "not_started") return HYA_SEGUNDA_MISSAO_PRINCIPAL;
    // "ready_to_report" = andar 1 já está 100% limpo (ver GamePage →
    // efeito de conclusão de sala), mas AINDA NÃO EXISTE o roteiro de
    // entrega/relatório que a Hya promete na fala. Enquanto não
    // existir, cai pra null (painel funcional abre direto, igual
    // sempre foi) — a missão fica "presa" nesse estágio até o roteiro
    // ser escrito e um terceiro `if` entrar aqui pra tocá-lo (e mudar
    // mainQuest2Status pra "completed" via um onCompleteEffect novo).
    return null;
  }

  if (!isVerifiedAdventurer(identity)) {
    return PRE_RANK_FOLLOWUP_SCRIPTS[npcId] ?? null;
  }

  if (!seenPosRankF) {
    return POS_RANK_F_SCRIPTS[npcId] ?? null;
  }

  return null;
}

// Bate-papo puramente ambiental (opção "Falar") — só existe pros papéis
// bloqueados por rank (forja/poções/guilda). GamePage só oferece o
// botão extra quando getDialogueScript acima já retornou null (ou
// seja, nenhum roteiro obrigatório pendente); sem essa checagem, o
// player era jogado direto pro painel funcional (SellPanel/CraftPanel)
// assim que virava aventureiro verificado, sem chance de só conversar.
export function getIdleDialogue(npcId: string, identity: PlayerIdentity): DialogueScript | null {
  if (npcId === "ferreiro") return getArlyIdleDialogue();
  if (npcId === "vendedora_pocoes") return getBelyIdleDialogue();
  if (npcId === "recepcionista_guilda") return getHyaIdleDialogue(identity);
  return null;
}
