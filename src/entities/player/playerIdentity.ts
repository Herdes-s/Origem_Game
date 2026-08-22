// Ficha de personagem — nasceu na cena da Hya (bola de cristal +
// preenchimento da ficha, ver data/dialogues/hya.ts). Nome e Idade são
// digitáveis pelo player. Raça e Classe ainda não têm escolha nenhuma
// no jogo (só existe humano, só existe "sem classe"), então ficam
// fixos aqui até essas mecânicas existirem.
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
};

export const DEFAULT_IDENTITY: PlayerIdentity = {
  nome: "",
  idade: "",
  raca: "Humano",
  classe: "Sem classe",
  rank: null,
  questsCompletedTowardRank: 0,
};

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
