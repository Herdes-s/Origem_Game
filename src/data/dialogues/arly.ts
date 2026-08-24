import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// Primeiro encontro com Arly (id do NPC: "ferreiro") — roteiro fiel ao
// documento enviado (NPC_INTERAÇÃO_.pdf). Só toca 1x na vida do save
// (ver entities/dialogue/dialogueState.ts); depois disso o player vai
// direto pro CraftPanel da forja.
export const ARLY_FIRST_MEETING: DialogueScript = {
  npcId: "ferreiro",
  npcDisplayName: "Arly",
  lines: [
    npcLine("Olha, um rosto novo."),
    npcLine("Eu sou Arly, o ferreiro dessa cidade."),
    playerLine("Olá Arly, eu me chamo Player, e vim aqui ver o que você tem por aqui."),
    npcLine("Como você pode ver, não tenho nada de útil. Aqueles monstros... eeh... deixa."),
    playerLine(
      "Enquanto eu vinha aqui, percebi que essa cidade está bem acabada, vi apenas 4 construções que ainda se mantém de pé."
    ),
    npcLine("Sim. A maioria dos moradores fugiu pra Capital assim que a Torre despertou — lá pelo menos tem muralha."),
    playerLine(
      "E por que você ainda fica por aqui? Não deveria ter ido também? Pelo que eu vejo essa sua forja não tem nada."
    ),
    npcLine("Pois é, mas esse não é assunto pra um viajante qualquer. Diga o que quer ou caia fora logo."),
    playerLine("Eu posso te ajudar, eu já enfrentei vários monstros pra chegar aqui."),
    npcLine("..."),
    npcLine("Você ainda é fraco. E sem minério bom, minha forja não serve pra nada mesmo — a rota que eu usava passa perto demais da Torre agora."),
    npcLine("Quem sabe se você ficar mais forte possa me ajudar. Se registre como aventureiro na guilda."),
    playerLine("Certo então..."),
  ],
};
