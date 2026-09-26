// Ficha de personagem — nasceu na cena da Hya (bola de cristal +
// preenchimento da ficha, ver data/dialogues/hya.ts). Nome e Idade são
// digitáveis pelo player. Raça ainda não tem escolha nenhuma no jogo (só
// existe humano), fica fixa aqui até essa mecânica existir. Classe (v0.6)
// já é de verdade — `classe` guarda o ID da classe (ver entities/classes/
// classRegistry.ts), não mais um texto solto pra mostrar.
export type PlayerIdentity = {
  nome: string;
  idade: string;
  raca: string;
  classe: string;
  // null = ainda não é um aventureiro VERIFICADO — craft/venda ficam
  // bloqueados em toda a cidade até isso virar "F" (ver GamePage,
  // handleInteractionButtonClick). Só existe rank F por enquanto.
  rank: string | null;
  // Quantas missões já foram entregues rumo ao rank F — quando bate
  // QUESTS_REQUIRED_FOR_RANK_F, a Hya passa a ter uma 2ª cena de
  // diálogo (ver data/dialogues/hya.ts → HYA_RANK_UP) que, ao
  // terminar, define rank = "F".
  questsCompletedTowardRank: number;
  // Missão principal 2 (ver data/dialogues/hya.ts →
  // HYA_SEGUNDA_MISSAO_PRINCIPAL): "not_started" até a Hya dar a
  // missão (1ª visita depois do rank F); "active" enquanto o andar alvo
  // (MAIN_QUEST_2_TARGET_ANDAR) não está totalmente limpo;
  // "ready_to_report" quando TODAS as salas do andar já foram
  // concluídas mas o player ainda não voltou pra entregar o relatório
  // pra Hya (ela pede isso na fala — sem isso, "completed" nunca
  // acontece sozinho); "completed" só depois desse diálogo de entrega
  // (ainda não escrito — ver getDialogueScript em data/dialogues/
  // index.ts).
  mainQuest2Status: "not_started" | "active" | "ready_to_report" | "completed";
};

export const DEFAULT_IDENTITY: PlayerIdentity = {
  nome: "",
  idade: "",
  raca: "Humano",
  classe: "aventureiro",
  rank: null,
  questsCompletedTowardRank: 0,
  mainQuest2Status: "not_started",
};

// Andar do labirinto que precisa estar 100% limpo (todas as salas) pra
// missão principal 2 virar "ready_to_report" — ver LABIRINTO_FLOORS em
// data/maps/labirinto/index.ts.
export const MAIN_QUEST_2_TARGET_ANDAR = 1;

export const QUESTS_REQUIRED_FOR_RANK_F = 5;

export function hasIdentity(identity: PlayerIdentity): boolean {
  return identity.nome.trim().length > 0;
}

export function isVerifiedAdventurer(identity: PlayerIdentity): boolean {
  return identity.rank !== null;
}

export function isReadyForRankUp(identity: PlayerIdentity): boolean {
  return (
    !isVerifiedAdventurer(identity) &&
    hasIdentity(identity) &&
    identity.questsCompletedTowardRank >= QUESTS_REQUIRED_FOR_RANK_F
  );
}
