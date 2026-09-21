import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// Primeiro encontro com Bely (id do NPC: "vendedora_pocoes") — fiel ao
// documento enviado. Mesmo padrão de arly.ts.
export const BELY_FIRST_MEETING: DialogueScript = {
  npcId: "vendedora_pocoes",
  npcDisplayName: "Bely",
  lines: [
    npcLine("Olá, aventureiro. O que te trás a essa cidade destruída?"),
    // (era "vila destruída" — padronizado pra "cidade" pra bater com o
    // resto do jogo)
    playerLine("Eu tava procurando um lugar para descansar, os monstros não param de aparecer na floresta."),
    npcLine("Aquele lugar... desde a Ruptura ficou impregnado de uma escuridão que não é natural."),
    playerLine("Como assim?"),
    npcLine("Você não precisa saber. Recomendo sair daqui logo, antes que essa escuridão te alcance também."),
    playerLine("O que houve com essa cidade?"),
    npcLine("Quer mesmo saber? Monstros — eles invadiram há uma semana, quando a Torre despertou. Metade dos moradores morreu, a outra metade fugiu."),
    playerLine("E por que ainda tem pessoas aqui?"),
    npcLine("Bem..."),
    npcLine("Você é um aventureiro?"),
    playerLine("Aventureiro? Eu me aventuro por aí."),
    npcLine("Sim, mas não é isso que quero dizer. Você tem registro na guilda?"),
    npcLine("Mostra sua identidade de aventureiro."),
    playerLine("Eu não tenho isso, eu preciso?"),
    npcLine("Apenas se quiser ganhar algo matando monstros."),
    npcLine("E eu não posso divulgar informações pra qualquer um. Vai que você é um monstro disfarçado."),
    npcLine("Você passa por testes na guilda pra ver de que raça você é, e se tem aptidão pra lutar."),
    npcLine("Assim eu posso garantir que é seguro compartilhar informações com você."),
    playerLine("Entendi, então eu apenas preciso dessa licença?"),
    npcLine("Isso mesmo."),
    npcLine("...E se um dia quiser saber mais sobre a Torre, volte aqui. Mas só depois que tiver rank pra aguentar a resposta."),
    playerLine("Então vou lá agora..."),
  ],
};

// Fala de acompanhamento — mesmo esquema de ARLY_PRE_RANK_FOLLOWUP (ver
// arly.ts): toca em toda visita depois do primeiro encontro, enquanto o
// player ainda não tem rank F. Versão "antes de virar aventureiro"; a
// de depois ainda será escrita.

// ---------------------------------------------------------------------------
// FALA DE ACOMPANHAMENTO (antes do rank F)
// Toca em toda visita depois do primeiro encontro, enquanto o player ainda
// não tem rank F.
// ---------------------------------------------------------------------------
export const BELY_PRE_RANK_FOLLOWUP: DialogueScript = {
  npcId: "vendedora_pocoes",
  npcDisplayName: "Bely",
  lines: [npcLine("Sem identidade de aventureiro eu não posso te vender nada — já expliquei isso.")],
};

// ---------------------------------------------------------------------------
// FALA DE DEPOIS DO RANK F
// Toca na primeira visita após o player conseguir o rank F com a Hya. Libera
// venda de poções.
// ---------------------------------------------------------------------------
export const BELY_POS_RANK_F: DialogueScript = {
  npcId: "vendedora_pocoes",
  npcDisplayName: "Bely",
  lines: [
    npcLine("Rank F. Bom, já é o suficiente pra eu abrir minhas prateleiras pra você."),
    npcLine("Só um aviso: preço de poção não é fixo. Sobe conforme a escassez... e ultimamente está tudo escasso."),
    playerLine("Entendido. Vou economizar o quanto puder."),
    npcLine("Ah, e sobre aquela pergunta que você fez, sobre a Torre... ainda não é hora. Mas você vai voltar, eu sei que vai."),
  ],
  onCompleteEffect: "mark_pos_rank_f_seen",
};

// ---------------------------------------------------------------------------
// BATE-PAPO (Falar) — mesmo esquema de ARLY_IDLE_LINES (ver arly.ts):
// toca quando o player escolhe "Falar" em vez de abrir o SellPanel da
// loja de poções direto. Puramente ambiental, sem onCompleteEffect.
// ---------------------------------------------------------------------------
const BELY_IDLE_LINES: DialogueScript[] = [
  { npcId: "vendedora_pocoes", npcDisplayName: "Bely", lines: [npcLine("Precisando de poção ou só de conversa hoje?")] },
  { npcId: "vendedora_pocoes", npcDisplayName: "Bely", lines: [npcLine("As prateleiras seguem vazias, mas o estoque de fundo ainda aguenta.")] },
  { npcId: "vendedora_pocoes", npcDisplayName: "Bely", lines: [npcLine("Cuidado lá fora. Essa escuridão não perdoa desatenção.")] },
];

export function getBelyIdleDialogue(): DialogueScript {
  return BELY_IDLE_LINES[Math.floor(Math.random() * BELY_IDLE_LINES.length)];
}

// ---------------------------------------------------------------------------
// PERGAMINHO DE RECEITA — BELY (vendedora de poções)
// Mesmo conceito, só que pro lado da alquimia.
// ---------------------------------------------------------------------------
export function getBelyRecipeLearnedDialogue(itemName: string): DialogueScript {
  return {
    npcId: "vendedora_pocoes",
    npcDisplayName: "Bely",
    // onCompleteEffect: "unlock_recipe",
    lines: [
      playerLine(`Achei esse pergaminho na Torre. Consegue usar?`),
      npcLine("..."),
      npcLine(`Uma receita de ${itemName}. Eu já soube preparar isso, há muito tempo.`),
      npcLine("Vou precisar de um tempo pra lembrar o processo certo, mas com o pergaminho eu chego lá."),
      npcLine(`A partir de agora já posso vender ${itemName}, contanto que você traga os ingredientes.`),
      playerLine("Vou ficar de olho por mais pergaminhos, então."),
    ],
  };
}