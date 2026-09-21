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

// Fala de acompanhamento — toca em TODA visita depois do primeiro
// encontro, enquanto o player ainda não tem rank F (substitui a recusa
// genérica que existia antes, ver GamePage → ROLES_REQUIRING_RANK). É a
// versão "antes de virar aventureiro" que o usuário escreveu; a versão
// de depois do rank F ainda não existe — quando existir, entra aqui do
// lado dela e getDialogueScript passa a escolher pelo rank, mesmo
// esquema dos guardas do labirinto (ver guardas.ts/dialogues/index.ts).

// ---------------------------------------------------------------------------
// FALA DE ACOMPANHAMENTO (antes do rank F)
// Toca em toda visita depois do primeiro encontro, enquanto o player ainda
// não tem rank F.
// ---------------------------------------------------------------------------
export const ARLY_PRE_RANK_FOLLOWUP: DialogueScript = {
  npcId: "ferreiro",
  npcDisplayName: "Arly",
  lines: [npcLine("Ainda sem registro? Já disse, vá na guilda primeiro. Aqui não tenho nada pra você.")],
};

// ---------------------------------------------------------------------------
// FALA DE DEPOIS DO RANK F
// Toca na primeira visita após o player conseguir o rank F com a Hya. Libera
// negociação/crafting básico com o Arly.
// ---------------------------------------------------------------------------
export const ARLY_POS_RANK_F: DialogueScript = {
  npcId: "ferreiro",
  npcDisplayName: "Arly",
  lines: [
    npcLine("Rank F, hein? Não é grande coisa, mas já é o suficiente pra eu confiar em você."),
    npcLine("Ainda não tenho minério bom, mas com uma ficha eu posso te ensinar o básico de forja com o que sobrou."),
    playerLine("Vou aceitar. Preciso de qualquer vantagem que eu conseguir."),
    npcLine("Bom. Só não espere milagre — sem minério decente, o melhor que faço é remendar equipamento."),
  ],
  onCompleteEffect: "mark_pos_rank_f_seen",
};

// ---------------------------------------------------------------------------
// BATE-PAPO (Falar) — separado da ação normal da forja
// Toca quando o player escolhe "Falar" em vez de abrir o CraftPanel
// direto (ver GamePage → canChatCasually). Puramente ambiental: não tem
// onCompleteEffect e não avança nada. Uma linha é sorteada por vez entre
// as opções abaixo, pra não repetir sempre a mesma.
// ---------------------------------------------------------------------------
const ARLY_IDLE_LINES: DialogueScript[] = [
  { npcId: "ferreiro", npcDisplayName: "Arly", lines: [npcLine("Ainda de pé, hein? Bom sinal.")] },
  { npcId: "ferreiro", npcDisplayName: "Arly", lines: [npcLine("Se achar minério bom por aí, me avisa.")] },
  { npcId: "ferreiro", npcDisplayName: "Arly", lines: [npcLine("Essa forja já viu dias melhores. Mas ainda dá pro gasto.")] },
];

export function getArlyIdleDialogue(): DialogueScript {
  return ARLY_IDLE_LINES[Math.floor(Math.random() * ARLY_IDLE_LINES.length)];
}

// ---------------------------------------------------------------------------
// PERGAMINHO DE RECEITA — ARLY (ferreiro)
// Toca quando o player entrega/mostra um pergaminho de receita de forja
// encontrado na Torre pela primeira vez. Gere um DialogueScript por item.
// ---------------------------------------------------------------------------
export function getArlyRecipeLearnedDialogue(itemName: string): DialogueScript {
  return {
    npcId: "ferreiro",
    npcDisplayName: "Arly",
    // onCompleteEffect: "unlock_recipe",
    lines: [
      playerLine(`Achei isso na Torre. Você entende o que é?`),
      npcLine("Deixa eu ver..."),
      npcLine(`Isso é uma receita antiga. Faz tempo que ninguém forja um(a) ${itemName} por aqui.`),
      npcLine("A guilda tinha registros assim, mas perdemos quase tudo na Ruptura."),
      npcLine(`Com isso eu já consigo forjar ${itemName} pra você, se trouxer o material certo.`),
      playerLine("Que bom que serviu de alguma coisa."),
    ],
  };
}