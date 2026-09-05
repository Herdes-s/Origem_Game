// Retratos de diálogo (estilo visual novel, v0.5) — 1 PNG de corpo
// inteiro por personagem falante, 256x455, cabeça encostando no topo
// do arquivo e pés no último pixel de baixo (ver DialoguePanel para o
// posicionamento: encostado na borda direita da caixa, por trás dela).
//
// Ainda são placeholders gerados por script — trocar os arquivos em
// /public/assets/portraits/*.png pela arte final não exige mudar nada
// aqui, os nomes de arquivo já são definitivos.
const PLAYER_PORTRAIT = "/assets/portraits/player.png";

const NPC_PORTRAITS: Record<string, string> = {
  ferreiro: "/assets/portraits/ferreiro.png",
  vendedora_pocoes: "/assets/portraits/vendedora_pocoes.png",
  recepcionista_guilda: "/assets/portraits/recepcionista_guilda.png",
  guarda_cidade: "/assets/portraits/guarda_cidade.png",
  guarda_labirinto_1: "/assets/portraits/guarda_labirinto_1.png",
  guarda_labirinto_2: "/assets/portraits/guarda_labirinto_2.png",
};

// speaker "player" sempre usa o mesmo retrato; "npc" busca pelo
// npcId do script atual. Retorna null se algum dia existir um NPC
// sem retrato cadastrado ainda — DialoguePanel simplesmente não
// desenha nada nesse caso, sem quebrar o diálogo.
export function getPortraitSrc(npcId: string, speaker: "npc" | "player"): string | null {
  if (speaker === "player") return PLAYER_PORTRAIT;
  return NPC_PORTRAITS[npcId] ?? null;
}
