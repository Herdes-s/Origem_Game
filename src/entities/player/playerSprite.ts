export const PLAYER_WALK_SPRITE = {
    src: "/assets/sprites/player/player_walk.png",
    frameW: 64,
    frameH: 64,
    frameCount: 4,
    frameSpeed: 8,
};

// Mesmo formato da sheet de walk (64×64, 4 frames por direção, linhas na
// mesma ordem de DIRECTION_ROW) — só troca o arquivo e fica mais lenta
// (frameSpeed maior = anima mais devagar), por ser um ciclo de "respirar
// parado" e não de passada.
export const PLAYER_IDLE_SPRITE = {
    src: "/assets/sprites/player/player_idle.png",
    frameW: 64,
    frameH: 64,
    frameCount: 4,
    frameSpeed: 14,
};

export const PLAYER_ATTACK_SPRITE = {
    src: "/assets/sprites/player/player_attack.png",
    frameW: 64,
    frameH: 64,
    frameCount: 4,
}

export const PLAYER_ATTACK_FRAME_SPEED = 3;