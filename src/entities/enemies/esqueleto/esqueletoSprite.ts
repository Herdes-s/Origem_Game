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