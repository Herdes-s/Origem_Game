// NPC — bem mais simples que Enemy: não luta, não anda, não tem level.
// Só fica parado num ponto do mapa até o player chegar perto.
//
// `spriteSrc` aponta pra uma sheet de IDLE — 4 frames de frente, 64x64
// cada, EMPILHADOS VERTICALMENTE, um embaixo do outro (64x256 total; ver
// entities/npc/npcSprite.ts). Todo NPC anima no mesmo frame compartilhado
// (useNpcAnimation.ts), já que nenhum muda de estado ou direção.
//
// `role` decide o que a proximidade abre — "pocoes"/"forja" abrem o
// CraftPanel (craftar), "guilda" abre o SellPanel (vender item por
// moeda). Adicionar um NPC de outro papel é só somar um valor novo nesse
// union e um `case` a mais em quem trata a interação (GamePage), sem
// mexer em nada de renderização/detecção.
export type NpcRole = "pocoes" | "forja" | "guilda";

export type NpcConfig = {
  id: string;
  name: string;
  spriteSrc: string;
  tileX: number; // posição no mapa, em tiles (mesma convenção de BuildingConfig)
  tileY: number;
  role: NpcRole;
  interactionRadius: number; // em px — alcance pra abrir a interação sozinho
};