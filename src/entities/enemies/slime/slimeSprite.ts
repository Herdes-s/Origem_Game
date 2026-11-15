// Slime agora é direcional também (frente/costas/lados), igual player e
// goblin — deixou de ser "visão única". Walk/attack/death são 3 arquivos
// separados por variante (fraco, forte e chefão têm cor e tamanho
// diferentes, então cada um tem seu próprio conjunto de arquivos).

export const SLIME_WEAK_WALK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_weak_walk.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_WEAK_IDLE_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_weak_idle.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_WEAK_ATTACK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_weak_attack.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_WEAK_DEATH_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_weak_death.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

// ---

export const SLIME_STRONG_WALK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_strong_walk.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_STRONG_IDLE_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_strong_idle.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_STRONG_ATTACK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_strong_attack.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_STRONG_DEATH_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_strong_death.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

// ---

// Chefão: arte própria (paleta escura) de idle/walk/attack. A de MORTE é
// provisória — recolor da morte do slime forte com a paleta do chefão,
// até ele pintar o slime_boss_death.png definitivo (mesmo nome e tamanho).
export const SLIME_BOSS_WALK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_boss_walk.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_BOSS_IDLE_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_boss_idle.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_BOSS_ATTACK_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_boss_attack.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};
export const SLIME_BOSS_DEATH_SPRITE = {
  src: "/assets/sprites/enemies/slime/slime_boss_death.png",
  frameW: 64,
  frameH: 64,
  frameCount: 4,
};

// ---

export const SLIME_FRAME_SPEED: Record<string, number> = {
  idle: 14,
  move: 14,
  attack: 6,
  death: 12,
};
