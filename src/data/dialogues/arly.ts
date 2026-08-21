import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// Primeiro encontro com Arly (id do NPC: "ferreiro") — roteiro fiel ao
// documento enviado (NPC_INTERAÇÃO_.pdf). Só toca 1x na vida do save
// (ver entities/dialogue/dialogueState.ts); depois disso o player vai
// direto pro CraftPanel da forja.
export const ARLY_FIRST_MEETING: DialogueScript = {
  npcId: "ferreiro",
  npcDisplayName: "Arly",
  lines: [
    npcLine("Olha, um rosto nosso."),
    npcLine("Eu sou Arly, o ferreiro dessa pacata vila."),
    playerLine("Olá Arly, eu me chamo Player, e vim aqui ver o que você tem por aqui."),
    npcLine("Como você pode ver, não tenho nada de útil, aqueles monstros... eeh... deixa."),
    playerLine(
      "Enquanto eu vinha aqui, eu percebi que essa vila está bem acabada, vi apenas 4 construções que ainda se mantém de pé.",
    ),
    npcLine("Sim, todos os moradores se mudaram para a cidade, essa pequena vila não é mais segura."),
    playerLine(
      "E por que você ainda fica por aqui? Não deveria ter ido também? Pelo que eu vejo essa sua forja não tem nada.",
    ),
    npcLine("Pois é, mas esse não é assunto para um viajante qualquer. Diga o que quer ou caia fora logo."),
    playerLine("Eu posso te ajudar, eu já enfrentei vários monstros para chegar aqui."),
    npcLine("..."),
    npcLine("Você ainda é fraco. Quem sabe se você ficar mais forte possa me ajudar — se registre como um aventureiro na guilda."),
    playerLine("Certo então..."),
  ],
};
