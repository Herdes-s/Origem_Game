import { npcLine, playerLine, characterCreationStep, type DialogueScript } from "../../entities/dialogue/dialogueTypes";
import { QUESTS_REQUIRED_FOR_RANK_F, type PlayerIdentity } from "../../entities/player/playerIdentity";

// Primeiro encontro com Hya (id do NPC: "recepcionista_guilda") — fiel
// ao documento enviado. O trecho da "ficha do aventureiro" (bola de
// cristal + Nome/Idade/Raça/Nível/Classe) vira um passo interativo
// (characterCreationStep) no meio do roteiro — ver DialoguePanel pra
// como isso é renderizado.

// ---------------------------------------------------------------------------
// PRIMEIRO ENCONTRO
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

// 2ª cena com a Hya — só toca depois que o player já fez a ficha E já
// entregou as 5 missões pedidas (ver playerIdentity.ts →
// isReadyForRankUp). Termina com onCompleteEffect: "grant_rank_f", que
// é o que de fato desbloqueia craft/venda na cidade inteira (ver
// GamePage → handleInteractionButtonClick).

// ---------------------------------------------------------------------------
// FALA DE ACOMPANHAMENTO (entre a ficha e a 5ª missão)
// Dinâmica — muda conforme quantas das 5 missões já foram entregues.
// missionsDelivered: 0 a 4 (com 5 o jogo deve tocar HYA_RANK_UP em vez desta)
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
    playerLine("Obrigado, Hya. Vou continuar me esforçando."),
    npcLine("Vá com cuidado por aí. Essa cidade já perdeu gente demais."),
    npcLine("...Ainda bem que você apareceu quando apareceu. Tem algo em você que eu não sei explicar. Mas isso é conversa pra outro dia."),
    ],
};

// Fala de acompanhamento — toca em toda visita ENTRE o primeiro encontro
// (ficha feita) e a entrega da 5ª missão (HYA_RANK_UP acima). É uma
// função (não um DialogueScript fixo) porque o número que falta muda
// conforme identity.questsCompletedTowardRank — ver
// entities/player/playerIdentity.ts. Substitui a recusa genérica que
// existia antes pra esse período (ver GamePage → ROLES_REQUIRING_RANK).

// ---------------------------------------------------------------------------
// 2ª CENA — RANK UP
// Toca quando o player fala com Hya depois de já ter a ficha e ter entregue
// as 5 missões. Ao terminar, concede o rank F — libera craft e venda em toda
// a cidade.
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
