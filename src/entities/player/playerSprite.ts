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

// Sprite de nado (dentro d'água, ver TILE.WATER) — PLACEHOLDER: aponta
// pro mesmo arquivo do idle até a arte de nado de verdade existir.
// Quando tiver a sprite própria, troque só o `src` abaixo (mesmo padrão
// 64x64/4 frames/4 direções) — nada mais no código precisa mudar.
export const PLAYER_SWIM_SPRITE = {
    src: "/assets/sprites/player/player_swin.png",
    frameW: 64,
    frameH: 64,
    frameCount: 4,
};

export const PLAYER_ATTACK_SPRITE = {
    src: "/assets/sprites/player/player_attack.png",
    frameW: 64,
    frameH: 64,
    frameCount: 4,
}

export const PLAYER_ATTACK_FRAME_SPEED = 3;

// Formato comum de qualquer sheet de player direcional (64x64, 4 frames,
// uma linha por direção na ordem de DIRECTION_ROW) — usado tanto pelas
// sheets de ataque por ferramenta quanto pelas de colheita, abaixo.
export type PlayerToolSpriteMeta = {
    src: string;
    frameW: number;
    frameH: number;
    frameCount: number;
};

// Ataque com ferramenta/arma equipada na mão direita — só entra em uso
// se o itemId equipado tiver uma entrada aqui; sem entrada (mão vazia,
// ou ferramenta/arma futura ainda sem sprite próprio) cai no soco
// genérico (PLAYER_ATTACK_SPRITE acima). Chave = itemId equipado (ver
// definitions/ferramentas.ts e definitions/armas.ts).
export const PLAYER_ATTACK_SPRITE_BY_TOOL: Record<string, PlayerToolSpriteMeta> = {
    machado: {
        src: "/assets/sprites/player/player_attack_machado.png",
        frameW: 64,
        frameH: 64,
        frameCount: 4,
    },
    picareta: {
        src: "/assets/sprites/player/player_attack_picareta.png",
        frameW: 64,
        frameH: 64,
        frameCount: 4,
    },
    espada_de_ferro: {
        src: "/assets/sprites/player/player_attack_espada.png",
        frameW: 64,
        frameH: 64,
        frameCount: 4,
    },
};

// Balanço em LOOP tocado enquanto o canal de colheita estiver ativo
// (ver harvestChannel.ts) — a ferramenta usada é a do requiredTool do
// yield que está sendo colhido, não necessariamente a equipada agora
// (na prática são sempre a mesma coisa, já que sem equipar não dá nem
// pra iniciar o canal). Sem entrada aqui pro requiredTool em questão
// (ex: "Coletar" sem ferramenta), a colheita não troca de sprite —
// continua no idle normal.
export const PLAYER_HARVEST_SPRITE_BY_TOOL: Record<string, PlayerToolSpriteMeta> = {
    machado: {
        src: "/assets/sprites/player/player_harvest_machado.png",
        frameW: 64,
        frameH: 64,
        frameCount: 4,
    },
    picareta: {
        src: "/assets/sprites/player/player_harvest_picareta.png",
        frameW: 64,
        frameH: 64,
        frameCount: 4,
    },
};

// Ritmo do balanço de colheita — mais lento que o ataque (PLAYER_ATTACK_
// FRAME_SPEED=3) porque é uma ação repetida por vários segundos, não um
// golpe rápido; ajuste livre, é só esse número.
export const PLAYER_HARVEST_FRAME_SPEED = 6;