import { npcLine, playerLine, type DialogueScript } from "../../entities/dialogue/dialogueTypes";

// Primeiro encontro com Hya (id do NPC: "recepcionista_guilda") — fiel
// ao documento enviado. NOTA: o trecho da "ficha do aventureiro" (bola
// de cristal + Nome/Idade/Raça/Nível/Classe) ainda está como texto
// puro aqui — vira um passo interativo de criação de personagem numa
// parte futura, sem mudar a estrutura desse roteiro.
export const HYA_FIRST_MEETING: DialogueScript = {
  npcId: "recepcionista_guilda",
  npcDisplayName: "Hya",
  lines: [
    npcLine("Seja bem-vindo, no que eu poderia te ajudar?"),
    playerLine("Oi, eu me chamo Player, eu queria saber mais sobre onde estamos."),
    playerLine("Essa cidade parece uma cidade fantasma."),
    npcLine("Você é um aventureiro?"),
    playerLine("Não, eu preciso me tornar um aventureiro para ter acesso a mais informações?"),
    npcLine("Sim, eu preciso saber se você não é um monstro disfarçado."),
    npcLine("E embora eu já tenha visto muitas pessoas diferentes, você parece bem suspeito."),
    playerLine("Há, tudo bem, o que tenho que fazer para virar um aventureiro?"),
    npcLine("São 2 testes. O primeiro é essa bola de cristal."),
    npcLine("Ela é feita de um cristal encontrado em... um lugar. Ela consegue ver pela sua mana de que espécie você é."),
    playerLine("Tudo bem, só tenho que colocar minha mão nela?"),
    npcLine("Isso aí, apenas coloque a mão."),
    playerLine("Ok, *coloca a mão*"),
    npcLine("*a bola brilha branco e surge uma ficha*"),
    npcLine("Ok, você é um humano — isso consegue analisar sua alma e ver suas informações genéticas."),
    npcLine("Mas isso é estranho, você é... como eu posso dizer."),
    npcLine("Como você chegou até aqui? As florestas estão cheias de monstros ao redor dessa vila."),
    playerLine("Eu... derrotei alguns monstros para chegar aqui."),
    npcLine("Sem armas? Você não parece estar carregando uma espada ou ser um mago."),
    playerLine("Eu não tenho armas, na verdade... eeh... não sei..."),
    npcLine(
      "*player não tem memórias de como chegou ali, ou de onde veio, apenas se lembra de uma frase antes de acordar na caverna: \"Espero que você tenha uma vida feliz, jovem #####\"*",
    ),
    npcLine("Será que você foi afetado com algum ataque mental?"),
    playerLine("Eu devo me lembrar em algum momento."),
    npcLine("Ok, não se esforce demais, querido aventureiro."),
    npcLine("Na verdade preciso saber mais sobre você para terminar sua ficha de aventureiro."),
    npcLine("Nome. Idade. Raça. Nível. Classe."),
    npcLine("Pronto, obrigado por esperar. Aqui está sua identificação de aventureiro."),
    playerLine("Obrigado, mas não eram 2 testes?"),
    npcLine("Era sim. Na verdade o segundo teste era para ver sua força, mas como pode ver, não temos nenhum aventureiro ativo nessa vila atualmente."),
    npcLine("Então vá ao quadro de missões e cumpra 5 missões de lá."),
    npcLine("Assim poderei te dar a identidade de aventureiro com classificação."),
    playerLine("Ok, vou dar o meu melhor."),
  ],
};
