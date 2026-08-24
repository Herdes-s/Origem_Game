// Ajuste o import abaixo para bater com o caminho real do seu projeto
// (mesmo padrão usado em hya.ts)
import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// ---------------------------------------------------------------------------
// GUARDA DA ENTRADA DA CIDADE
// Primeiro contato do player com a civilização. Dá contexto do estado da
// cidade pós-Ruptura e aponta o player para a guilda.
// ---------------------------------------------------------------------------
export const GUARDA_CIDADE_PRIMEIRO_CONTATO: DialogueScript = {
  npcId: "guarda_cidade",
  npcDisplayName: "Guarda da Cidade",
  lines: [
    npcLine("Para. Ninguém entra armado sem eu saber quem é."),
    playerLine("Eu... não lembro de muita coisa. Só acordei numa caverna."),
    npcLine(
      "Depois da Ruptura isso virou normal por aqui. Metade da cidade caiu, mas o centro resistiu — a guilda, a forja e a loja de poções ainda estão de pé, se é isso que procura."
    ),
    npcLine(
      "Se quer ajudar ou sobreviver por aqui, vá até a guilda. Fica logo ali na praça. A Hya vai saber o que fazer com você."
    ),
    playerLine("Obrigado. Vou até lá."),
  ],
};

// ---------------------------------------------------------------------------
// GUARDA 1 DO LABIRINTO — rígido, segue a regra à risca
// ---------------------------------------------------------------------------
export const GUARDA_LABIRINTO_1_SEM_FICHA: DialogueScript = {
  npcId: "guarda_labirinto_1",
  npcDisplayName: "Guarda do Labirinto",
  lines: [
    npcLine(
      "Parado. O labirinto não é passeio. Só aventureiros registrados entram — mostra sua ficha."
    ),
    playerLine("Eu ainda não tenho uma ficha de aventureiro."),
    npcLine("Sem ficha, sem entrada. Vá até a guilda primeiro."),
  ],
};

export const GUARDA_LABIRINTO_1_COM_FICHA: DialogueScript = {
  npcId: "guarda_labirinto_1",
  npcDisplayName: "Guarda do Labirinto",
//   onCompleteEffect: "grant_labirinto_access",
  lines: [
    npcLine("Ficha de aventureiro, deixa eu ver..."),
    npcLine("Rank F... bom, é um começo. Pode passar, mas não conte que eu não avisei o perigo."),
    playerLine("Vou ter cuidado."),
  ],
};

// ---------------------------------------------------------------------------
// GUARDA 2 DO LABIRINTO — cansado, mais humano, solta um pouco de lore
// ---------------------------------------------------------------------------
export const GUARDA_LABIRINTO_2_SEM_FICHA: DialogueScript = {
  npcId: "guarda_labirinto_2",
  npcDisplayName: "Guarda do Labirinto",
  lines: [
    npcLine("Já perdi a conta de quantos entraram lá dentro e não voltaram desde a Ruptura."),
    npcLine(
      "Regra é regra: só quem tem ficha de aventureiro passa. Não é capricho — é pra não mandarmos gente despreparada pra morte à toa."
    ),
    playerLine("Entendo. Vou resolver isso na guilda."),
  ],
};

export const GUARDA_LABIRINTO_2_COM_FICHA: DialogueScript = {
  npcId: "guarda_labirinto_2",
  npcDisplayName: "Guarda do Labirinto",
  lines: [
    npcLine("Ficha registrada, hein. A Hya confiou em você rápido."),
    npcLine("Só não vira estatística lá dentro. A gente já perdeu gente demais."),
    playerLine("Vou voltar. Prometo."),
  ],
};