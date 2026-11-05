import { npcLine, playerLine, characterCreationStep, type DialogueScript } from "../../entities/dialogue/dialogueTypes";
import { QUESTS_REQUIRED_FOR_RANK_F, type PlayerIdentity } from "../../entities/player/playerIdentity";

// Primeiro encontro com Hya (id do NPC: "recepcionista_guilda") — fiel
// ao documento enviado. O trecho da "ficha do aventureiro" (bola de
// cristal + Nome/Idade/Raça/Nível/Classe) vira um passo interativo
// (characterCreationStep) no meio do roteiro — ver DialoguePanel pra
// como isso é renderizado.

// ---------------------------------------------------------------------------
// PRIMEIRO ENCONTRO | PRIMEIRA MISSÃO PRINCIPAL
// Toca uma única vez na vida do save. No meio da cena, o trecho da ficha do
// aventureiro (bola de cristal) vira um mini-formulário de verdade
// (Nome/Idade) dentro da caixa de diálogo — isso é feito pelo componente de
// UI, não faz parte do array de linhas abaixo.
// ---------------------------------------------------------------------------
export const HYA_FIRST_MEETING: DialogueScript = {
  npcId: "recepcionista_guilda",
  npcDisplayName: "Hya",
  lines:  [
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
    npcLine("Como você chegou até aqui? As florestas estão cheias de monstros ao redor dessa cidade."),
    playerLine("Eu... derrotei alguns monstros para chegar aqui."),
    npcLine("Sem armas? Você não parece estar carregando uma espada ou ser um mago."),
    playerLine("Eu não tenho armas, na verdade... eeh... não sei..."),
    // O player não tem memórias de como chegou ali, ou de onde veio — só se
    // lembra de uma frase antes de acordar na caverna:
    // "Espero que você tenha uma vida feliz, jovem #####"
    npcLine("Será que você foi afetado com algum ataque mental?"),
    playerLine("Eu devo me lembrar em algum momento."),
    npcLine("Ok, não se esforce demais, querido aventureiro."),
    npcLine("Na verdade preciso saber mais sobre você para terminar sua ficha de aventureiro."),
    characterCreationStep(),
    npcLine("Pronto, obrigado por esperar. Aqui está sua identificação de aventureiro."),
    playerLine("Obrigado, mas não eram 2 testes?"),
    npcLine("Era sim. Na verdade o segundo teste era para ver sua força, mas como pode ver, não temos nenhum aventureiro ativo nessa cidade atualmente."),
    npcLine("Depois da Ruptura, quase todo aventureiro daqui morreu ou fugiu. Você é o primeiro rosto novo que vejo em meses."),
    npcLine("Então vá ao quadro de missões e cumpra 5 missões de lá."),
    npcLine("Assim poderei te dar a identidade de aventureiro com classificação."),
    playerLine("Ok, vou dar o meu melhor."),
  ],
};

// ---------------------------------------------------------------------------
// FALA DE ACOMPANHAMENTO (entre a ficha e a 5ª missão)
// Dinâmica — muda conforme quantas das 5 missões já foram entregues.
// missionsDelivered: 0 a 4 (com 5 o jogo deve tocar HYA_RANK_UP em vez desta)
// ---------------------------------------------------------------------------
export function buildHyaMidProgress(identity: PlayerIdentity): DialogueScript {
  const remaining = Math.max(QUESTS_REQUIRED_FOR_RANK_F - identity.questsCompletedTowardRank, 0);
  const missoesLabel = remaining === 1 ? "1 missão" : `${remaining} missões`;

  return {
    npcId: "recepcionista_guilda",
    npcDisplayName: "Hya",
    lines:
      identity.questsCompletedTowardRank > 0
        ? [npcLine(`Continue assim! Faltam ${missoesLabel} no quadro pra eu te dar o rank F.`)]
        : [npcLine("Vá até o quadro de missões e cumpra 5 delas — assim posso te dar o rank F.")],
  };
}


// ---------------------------------------------------------------------------
// 2ª CENA — RANK UP
// Toca quando o player fala com Hya depois de já ter a ficha e ter entregue
// as 5 missões. Ao terminar, concede o rank F — libera craft e venda em toda
// a cidade.
// ---------------------------------------------------------------------------
export const HYA_RANK_UP: DialogueScript = {
  npcId: "recepcionista_guilda",
  npcDisplayName: "Hya",
  onCompleteEffect: "grant_rank_f",
  lines: [
    npcLine("Voltou! Deixa eu ver aqui..."),
    npcLine("5 missões cumpridas, exatamente como eu pedi."),
    playerLine("Então já posso ser um aventureiro de verdade?"),
    npcLine("Pode sim. Sua identidade agora tem classificação — rank F."),
    npcLine("Não é muito, mas é um começo. Com isso, a Bely e o Arly já vão poder negociar com você."),
    npcLine("Leve também isto: o livro de treinamento que a guilda entrega a quem passa a ter rank. O seu ensina a acertar pontos fracos — o Crítico."),
    playerLine("Obrigado, Hya. Vou continuar me esforçando."),
    npcLine("Vá com cuidado por aí. Essa cidade já perdeu gente demais."),
    npcLine("...Ainda bem que você apareceu quando apareceu. Tem algo em você que eu não sei explicar. Mas isso é conversa pra outro dia."),
  ],
};


// ---------------------------------------------------------------------------
// SEGUNDA MISSÃO PRINCIPAL
// Toca na primeira vez que o player fala com a Hya depois de já ter o rank F
// (ou seja, na visita seguinte a HYA_RANK_UP). Introduz o labirinto/torre
// como uma estrutura de andares e dá a missão de limpar o 1º andar.
// ---------------------------------------------------------------------------
export const HYA_SEGUNDA_MISSAO_PRINCIPAL: DialogueScript = {
  npcId: "recepcionista_guilda",
  npcDisplayName: "Hya",
  onCompleteEffect: "start_missao_principal_2",
  lines: [
    npcLine("Rank F já rendendo frutos, hein? Vim pensando numa coisa pra você."),
    playerLine("Manda."),
    npcLine("Aquele labirinto não é bem um labirinto — é a Torre. Ela é dividida em andares, e ninguém sabe ao certo quantos existem."),
    npcLine("Cada andar guarda o que chamamos de Eco: um pedaço de outro lugar, preso ali dentro."),
    playerLine("Outro lugar? Como assim?"),
    npcLine("A Torre sempre existiu entre coisas que não deveriam se tocar. Às vezes o que vaza dela não é só mana — é um fragmento inteiro de outro mundo."),
    npcLine("O primeiro andar guarda os restos de um reino que já caiu em algum lugar. Os esqueletos não estão vivos, exatamente — são a memória daquela queda, ainda se debatendo."),
    playerLine("Isso é... bem mais estranho do que eu esperava."),
    npcLine("E olha que essa é a explicação simples. O resto eu mesma não entendo direito."),
    npcLine("O que importa agora: existem várias salas ali dentro. Feche todas, e a sala principal deve abrir — é lá que costuma ficar a passagem pro andar seguinte."),
    npcLine("Quando terminar, quero um relatório completo do que você encontrou."),
    playerLine("Relatório? Não basta eu voltar dizendo que limpei?"),
    npcLine("Não pra guilda. Sem relatório formal, não temos como provar pra Capital que a Torre está sendo contida — e sem prova, o pouco de apoio que ainda recebemos de lá seca de vez."),
    npcLine("Então: limpe o primeiro andar, e nos mande um relatório."),
    playerLine("Entendido. Vou até lá."),
  ],
};

// ---------------------------------------------------------------------------
// RELATÓRIO DO 1º ANDAR — ENTREGA DA MISSÃO PRINCIPAL 2
// Toca na primeira visita à Hya depois que o andar 1 já está 100% limpo
// (mainQuest2Status === "ready_to_report", ver GamePage → efeito de
// conclusão de sala). Ao terminar, fecha a missão (→ "completed") — ver
// data/dialogues/index.ts, que passa a tocar isso em vez de cair em
// null (painel abrindo direto).
// ---------------------------------------------------------------------------
export const HYA_MISSAO_PRINCIPAL_2_RELATORIO: DialogueScript = {
  npcId: "recepcionista_guilda",
  npcDisplayName: "Hya",
  onCompleteEffect: "complete_missao_principal_2",
  lines: [
    playerLine("Voltei. O primeiro andar está limpo — todas as salas."),
    npcLine("Já vi pelo seu jeito que não foi fácil. Senta, me conta com calma."),
    playerLine("Os esqueletos guardavam pedaços de algo... um reino, eu acho. Era como você tinha dito."),
    npcLine("E a sala principal? Chegou a abrir?"),
    playerLine("Abriu. Tem uma passagem lá dentro, mas não desci."),
    npcLine("Fez bem. Isso já é mais do que eu esperava pro primeiro relatório."),
    npcLine("*ela anota tudo numa ficha e guarda numa gaveta*"),
    npcLine("Vou mandar isso pra Capital ainda essa semana. Com prova concreta de que o andar 1 está contido, talvez o apoio volte a vir com mais regularidade."),
    playerLine("Espero que ajude de verdade."),
    npcLine("Ajuda, sim. Cada relatório desses é um motivo a menos pra acharem que já perdemos essa cidade."),
    npcLine("Descansa um pouco. Quando tiver algo novo pra você, eu chamo."),
  ],
};

// ---------------------------------------------------------------------------
// BATE-PAPO (Falar) — mesmo esquema de getArlyIdleDialogue (ver
// arly.ts): toca quando o player escolhe "Falar" em vez de abrir o
// SellPanel da guilda direto. Puramente ambiental, sem
// onCompleteEffect. Nunca é chamado quando mainQuest2Status ===
// "ready_to_report" — nesse estado pendingDialogueScript já é
// HYA_MISSAO_PRINCIPAL_2_RELATORIO, então o botão "Falar" único já
// cobre a entrega (ver GamePage → canChatCasually).
// ---------------------------------------------------------------------------
export function getHyaIdleDialogue(): DialogueScript {
  const lines: DialogueScript[] = [
    { npcId: "recepcionista_guilda", npcDisplayName: "Hya", lines: [npcLine("Precisando vender algo, ou só passou pra dar oi?")] },
    { npcId: "recepcionista_guilda", npcDisplayName: "Hya", lines: [npcLine("A Capital anda devagar com o apoio. Mas seguimos.")] },
    { npcId: "recepcionista_guilda", npcDisplayName: "Hya", lines: [npcLine("Cuidado lá dentro da Torre. Já vi gente boa não voltar.")] },
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

// ---------------------------------------------------------------------------
// REGISTRO DE MONSTRO — HYA (recepcionista da guilda)
// Toca na primeira vez que o player tenta vender/entregar material de uma
// espécie de monstro ainda não registrada. Depois de registrada, a guilda
// passa a aceitar aquele material normalmente (sem precisar repetir a cena).
// ---------------------------------------------------------------------------
export function getHyaMonsterRegistryDialogue(monsterName: string): DialogueScript {
  return {
    npcId: "recepcionista_guilda",
    npcDisplayName: "Hya",
    // onCompleteEffect: "unlock_monster_material_trade",
    lines: [
      playerLine(`Encontrei um(a) ${monsterName} lá dentro. Trouxe uma prova.`),
      npcLine("Deixa eu registrar isso primeiro..."),
      npcLine(`${monsterName}. Não é a primeira vez que ouço falar, mas precisava de confirmação de alguém em campo.`),
      npcLine("Pronto, registrado. Agora posso aceitar material desse tipo sempre que você trouxer."),
      playerLine("Ótimo, vou continuar explorando."),
    ],
  };
}