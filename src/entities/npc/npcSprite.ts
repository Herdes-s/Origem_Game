// NPC não anda nem tem direção, então diferente de player/inimigo não
// precisa de uma sheet por personagem — todo NPC segue o MESMO formato:
// 4 frames de frente, 64x64 cada, numa linha só (256x64 total). Por isso
// isso é config compartilhada, não uma constante por NPC como
// GOBLIN_WALK_SPRITE/PLAYER_WALK_SPRITE — quem muda de arquivo é só o
// `spriteSrc` de cada NpcConfig (data/maps/*.ts).
export const NPC_IDLE_SPRITE = {
  frameW: 64,
  frameH: 64,
  frameCount: 4,
  frameSpeed: 16,
};