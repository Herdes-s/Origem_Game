// NPC — bem mais simples que Enemy: não luta, não anda, não tem level.
// Só fica parado num ponto do mapa até o player chegar perto.
//
// `spriteSrc` aponta pra uma sheet de IDLE — 4 frames de frente, 64x64
// cada, numa linha só (256x64 total; ver entities/npc/npcSprite.ts). Todo
// NPC anima no mesmo frame compartilhado (useNpcAnimation.ts), já que
// nenhum muda de estado ou direção.
//
// `role` decide o que a proximidade abre (hoje só "pocoes" existe — abre
// o CraftPanel). Adicionar um NPC de outro papel (guilda, forja) é só
// somar um valor novo nesse union e um `case` a mais em quem trata a
// interação (GamePage), sem mexer em nada de renderização/detecção.
export type NpcRole = "pocoes" | "forja";

export type NpcConfig = {
  id: string;
  name: string;
  spriteSrc: string;
  tileX: number; // posição no mapa, em tiles (mesma convenção de BuildingConfig)
  tileY: number;
  role: NpcRole;
  interactionRadius: number; // em px — alcance pra abrir a interação sozinho
};