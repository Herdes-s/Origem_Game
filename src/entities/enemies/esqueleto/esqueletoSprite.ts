// Walk, idle, attack e death agora são 4 arquivos separados (256x256
// cada, 4 linhas — uma por direção), em vez de uma folha só.
// Compartilhado pelas duas variantes (fraco/forte) — só os atributos
// diferem entre elas.

export const ESQUELETO_WALK_SPRITE = {
  src: "/assets/sprites/enemies/esqueleto/esqueleto_walk.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

export const ESQUELETO_IDLE_SPRITE = {
  src: "/assets/sprites/enemies/esqueleto/esqueleto_idle.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

// Sprite de nado (dentro d'água, ver TILE.WATER) — só o esqueleto tem
// isso por enquanto (as outras raças ainda não trocam de sprite na
// água, só ficam mais lentas, ver renderEnemies.ts). PLACEHOLDER:
// aponta pro mesmo arquivo do idle até a arte de nado de verdade
// existir — troque só o `src` quando tiver a sprite própria.
export const ESQUELETO_SWIM_SPRITE = {
  src: ESQUELETO_IDLE_SPRITE.src,
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

export const ESQUELETO_ATTACK_SPRITE = {
  src: "/assets/sprites/enemies/esqueleto/esqueleto_attack.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

export const ESQUELETO_DEATH_SPRITE = {
  src: "/assets/sprites/enemies/esqueleto/esqueleto_death.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

export const ESQUELETO_FRAME_SPEED: Record<string, number> = {
  idle: 8,
  move: 8,
  attack: 5,
  death: 10,
};