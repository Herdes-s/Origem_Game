// Ficha de personagem — nasceu na cena da Hya (bola de cristal +
// preenchimento da ficha, ver data/dialogues/hya.ts), mas por enquanto
// é aberta direto pelo PlayerHud (clique no card do HUD), sem depender
// do diálogo ainda — isso muda quando o teste da guilda virar
// interativo (parte futura).
//
// Nome e Idade são digitáveis pelo player. Raça e Classe ainda não têm
// escolha nenhuma no jogo (só existe humano, só existe "sem classe"),
// então ficam fixos aqui até essas mecânicas existirem.
export type PlayerIdentity = {
  nome: string;
  idade: string;
  raca: string;
  classe: string;
};

export const DEFAULT_IDENTITY: PlayerIdentity = {
  nome: "Herdes",
  idade: "20",
  raca: "Humano",
  classe: "Sem classe",
};

export function hasIdentity(identity: PlayerIdentity): boolean {
  return identity.nome.trim().length > 0;
}
