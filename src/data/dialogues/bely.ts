import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// Primeiro encontro com Bely (id do NPC: "vendedora_pocoes") — fiel ao
// documento enviado. Mesmo padrão de arly.ts.
export const BELY_FIRST_MEETING: DialogueScript = {
  npcId: "vendedora_pocoes",
  npcDisplayName: "Bely",
  lines: [
    npcLine("Olá aventureiro, o que te trás a essa vila destruída?"),
    playerLine("Eu tava procurando um lugar para descansar, os monstros não param de aparecer na floresta."),
    npcLine("Aquele lugar cheio de Trevas e escuridão."),
    playerLine("Como assim?"),
    npcLine("Você não precisa saber, recomendo sair daqui logo."),
    playerLine("O que houve com essa vila?"),
    npcLine("Quer mesmo saber? Monstros — eles invadiram a uma semana, metade dos moradores morreram e a outra metade fugiram."),
    playerLine("E por que ainda tem pessoas aqui?"),
    npcLine("Bem..."),
    npcLine("Você é um aventureiro?"),
    playerLine("Aventureiro? Eu me aventuro por aí."),
    npcLine("Sim, mas não é isso que quero dizer, você tem registro na guild?"),
    npcLine("Mostra sua identidade de aventureiro."),
    playerLine("Eu não tenho isso, eu preciso?"),
    npcLine("Apenas se quiser ganhar matando monstros."),
    npcLine("E eu não posso divulgar informações para qualquer um, vai que você é um monstro disfarçado."),
    npcLine("Você passa em testes na guild para ver de que raça você é, e se tem aptidão para lutar."),
    npcLine("Assim eu posso garantir que é seguro compartilhar informações com você."),
    playerLine("Entendi, então eu apenas tenho que ter essa licença?"),
    npcLine("Isso mesmo."),
    playerLine("Então vou lá agora..."),
  ],
};

// Fala de acompanhamento — mesmo esquema de ARLY_PRE_RANK_FOLLOWUP (ver
// arly.ts): toca em toda visita depois do primeiro encontro, enquanto o
// player ainda não tem rank F. Versão "antes de virar aventureiro"; a
// de depois ainda será escrita.
export const BELY_PRE_RANK_FOLLOWUP: DialogueScript = {
  npcId: "vendedora_pocoes",
  npcDisplayName: "Bely",
  lines: [npcLine("Sem identidade de aventureiro eu não posso te vender nada — já expliquei isso.")],
};
