import type { TileMap } from "../types/game";

// IDs dos tiles — adicionar um tipo novo de bloco é só adicionar uma
// entrada aqui e uma em TILE_DEFINITIONS. O MAP continua sendo uma matriz
// de números (fácil de editar à mão), só que agora cada número pode
// significar muito mais que "chão" ou "parede".
export const TILE = {
  FLOOR: 0,
  WALL: 1,
  WATER: 2,
  GRASS: 3,
  SPAWN_CAVE: 4,
  PORTAL: 5,
  ROAD: 6,
  ROAD_BREACK: 7,
  DOOR: 8,
  FLOOR_SOLID: 9,
  GRASS_SOLID: 10,
  BLOCK_RUINA: 11,
  BLOCK_RUINA_2: 12,
  VAO: 13,
  RED: 14,
  MADEIRA: 15,
  CAVE_FLOOR_WORN: 16,
  CAVE_WALL: 17,
  CAVE_RUBBLE: 18,
  CAVE_WALL_CRYSTAL: 19,
  CAVE_FLOOR: 20,
  SOLID_CAVE_FLOOR: 21,
  DEAD_DIRT: 22,
  DEAD_GRASS: 23,
  SOLID_DEAD_DIRT: 24,
  CHAPEL_FLOOR: 25,
  CHAPEL_FLOOR_CORRUPT: 26,
  CHAPEL_MOSAIC: 27,
  CHAPEL_WALL: 28,
  CHAPEL_RUBBLE: 29,
  CHAPEL_FLOOR_SOLID: 30,
  LIBRARY_SHELF: 31,
  MADEIRA_SOLID: 32,
} as const;

export type TileDefinition = {
  id: number;
  name: string;
  color: string; // placeholder até existir textura de verdade
  textureSrc?: string; // caminho pra imagem 64×64 do tile — opcional
  solid: boolean; // bloqueia movimento (colisão)?
  spawnPoint?: boolean; // marca um covil de spawn de inimigos
};

export const TILE_DEFINITIONS: Record<number, TileDefinition> = {
  [TILE.FLOOR]: {
    id: TILE.FLOOR,
    name: "Chão",
    color: "#1e293b",
    textureSrc: "/assets/tiles/floor.png",
    solid: false,
  },
  [TILE.FLOOR_SOLID]: {
    id: TILE.FLOOR_SOLID,
    name: "Chão",
    color: "#1e293b",
    textureSrc: "/assets/tiles/floor.png",
    solid: true,
  },
  [TILE.WALL]: {
    id: TILE.WALL,
    name: "Parede",
    color: "#475569",
    textureSrc: "/assets/tiles/wall.png",
    solid: true,
  },
  [TILE.WATER]: {
    id: TILE.WATER,
    name: "Água",
    color: "#1e40af",
    textureSrc: "/assets/tiles/water.png",
    // Não bloqueia mais — dá pra nadar através dela (10% de velocidade,
    // ver WATER_SPEED_MULTIPLIER em utils/collision.ts). Continua tendo
    // efeito na jogabilidade, só que "lento" em vez de "parede".
    solid: false,
  },
  [TILE.GRASS]: {
    id: TILE.GRASS,
    name: "Grama",
    color: "#166534",
    textureSrc: "/assets/tiles/grass.png",
    solid: false,
  },
  [TILE.GRASS_SOLID]: {
    id: TILE.GRASS_SOLID,
    name: "Grama",
    color: "#166534",
    textureSrc: "/assets/tiles/grass.png",
    solid: true,
  },
  [TILE.SPAWN_CAVE]: {
    id: TILE.SPAWN_CAVE,
    name: "Covil",
    color: "#7c2d12",
    textureSrc: "/assets/tiles/spawn_cave.png",
    solid: false,
    spawnPoint: true,
  },
  [TILE.PORTAL]: {
    id: TILE.PORTAL,
    name: "Portal",
    color: "#a855f7",
    textureSrc: "/assets/tiles/portal.png",
    solid: false,
  },
  [TILE.ROAD]: {
    id: TILE.ROAD,
    name: "Estrada",
    color: "#787060",
    textureSrc: "/assets/tiles/road.png",
    solid: false,
  },
  [TILE.ROAD_BREACK]: {
    id: TILE.ROAD_BREACK,
    name: "Estrada_solida",
    color: "#787060",
    textureSrc: "/assets/tiles/road.png",
    solid: true,
  },
  [TILE.DOOR]: {
    id: TILE.DOOR,
    name: "Porta",
    color: "#fff",
    textureSrc: "/assets/tiles/door.png",
    solid: false,
  },
  [TILE.BLOCK_RUINA]: {
    id: TILE.BLOCK_RUINA,
    name: "Bloco de ruina",
    color: "#fff",
    textureSrc: "/assets/tiles/bloco_ruina.png",
    solid: true,
  },
  [TILE.BLOCK_RUINA_2]: {
    id: TILE.BLOCK_RUINA_2,
    name: "Bloco de ruina",
    color: "#fff",
    textureSrc: "/assets/tiles/bloco_ruina_lado.png",
    solid: true,
  },
  [TILE.VAO]: {
    id: TILE.VAO,
    name: "Vão",
    color: "#000",
    textureSrc: "/assets/tiles/vao.png",
    solid: true,
  },
  [TILE.RED]: {
    id: TILE.RED,
    name: "Red",
    color: "#ff0000",
    textureSrc: "/assets/tiles/red.png",
    solid: false,
  },
  [TILE.MADEIRA]: {
    id: TILE.MADEIRA,
    name: "Madeira",
    color: "#ff0000",
    textureSrc: "/assets/tiles/madeira.png",
    solid: false,
  },
  [TILE.MADEIRA_SOLID]: {
    id: TILE.MADEIRA_SOLID,
    name: "Madeira_solid",
    color: "#ff0000",
    textureSrc: "/assets/tiles/madeira.png",
    solid: true,
  },
  [TILE.CAVE_FLOOR_WORN]: {
    id: TILE.CAVE_FLOOR_WORN,
    name: "Chão de caverna gasto",
    color: "#29283b",
    textureSrc: "/assets/tiles/cave_floor_worn.png",
    solid: false,
  },
  [TILE.CAVE_WALL]: {
    id: TILE.CAVE_WALL,
    name: "Rocha da caverna",
    color: "#343653",
    textureSrc: "/assets/tiles/cave_wall.png",
    solid: true,
  },
  [TILE.CAVE_RUBBLE]: {
    id: TILE.CAVE_RUBBLE,
    name: "Cascalho",
    color: "#29283b",
    textureSrc: "/assets/tiles/cave_rubble.png",
    solid: false,
  },
  [TILE.CAVE_WALL_CRYSTAL]: {
    id: TILE.CAVE_WALL_CRYSTAL,
    name: "Rocha cristalizada",
    color: "#253d66",
    textureSrc: "/assets/tiles/cave_wall_crystal.png",
    solid: true,
  },
  [TILE.CAVE_FLOOR]: {
    id: TILE.CAVE_FLOOR,
    name: "Piso de caverna",
    color: "#23253a",
    textureSrc: "/assets/tiles/cave_floor.png",
    solid: false,
  },
  [TILE.SOLID_CAVE_FLOOR]: {
    id: TILE.SOLID_CAVE_FLOOR,
    name: "Piso de caverna solido",
    color: "#23253a",
    textureSrc: "/assets/tiles/cave_floor.png",
    solid: true,
  },
  [TILE.DEAD_DIRT]: {
    id: TILE.DEAD_DIRT,
    name: "Terra morta",
    color: "#514638",
    textureSrc: "/assets/tiles/dead_dirt.png",
    solid: false,
  },
  [TILE.DEAD_GRASS]: {
    id: TILE.DEAD_GRASS,
    name: "Grama morta",
    color: "#555039",
    textureSrc: "/assets/tiles/dead_grass.png",
    solid: false,
  },
  [TILE.SOLID_DEAD_DIRT]: {
    id: TILE.SOLID_DEAD_DIRT,
    name: "Terra morta",
    color: "#514638",
    textureSrc: "/assets/tiles/dead_dirt.png",
    solid: true,
  },
  [TILE.CHAPEL_FLOOR]: {
    id: TILE.CHAPEL_FLOOR,
    name: "Piso da Capela",
    color: "#a28b70",
    textureSrc: "/assets/tiles/chapel/chapel_floor.png",
    solid: false,
  },
  [TILE.CHAPEL_FLOOR_SOLID]: {
    id: TILE.CHAPEL_FLOOR_SOLID,
    name: "Piso da Capela",
    color: "#a28b70",
    textureSrc: "/assets/tiles/chapel/chapel_floor.png",
    solid: true,
  },
  [TILE.CHAPEL_FLOOR_CORRUPT]: {
    id: TILE.CHAPEL_FLOOR_CORRUPT,
    name: "Piso corrompido",
    color: "#463044",
    textureSrc: "/assets/tiles/chapel/chapel_floor_corrupt.png",
    solid: true,
  },
  [TILE.CHAPEL_MOSAIC]: {
    id: TILE.CHAPEL_MOSAIC,
    name: "Mosaico da capela",
    color: "#8f795f",
    textureSrc: "/assets/tiles/chapel/chapel_mosaic.png",
    solid: false,
  },
  [TILE.CHAPEL_WALL]: {
    id: TILE.CHAPEL_WALL,
    name: "Parede da capela",
    color: "#756451",
    textureSrc: "/assets/tiles/chapel/chapel_wall.png",
    solid: true,
  },
  [TILE.CHAPEL_RUBBLE]: {
    id: TILE.CHAPEL_RUBBLE,
    name: "Entulho da capela",
    color: "#63564c",
    textureSrc: "/assets/tiles/chapel/chapel_rubble.png",
    solid: false,
  },
  [TILE.LIBRARY_SHELF]: {
    id: TILE.LIBRARY_SHELF,
    name: "Estante da biblioteca",
    color: "#70472f",
    textureSrc: "/assets/tiles/library_shelf.png",
    solid: true,
  },
};

const FALLBACK_DEFINITION: TileDefinition = {
  id: -1,
  name: "Desconhecido",
  color: "#000000",
  solid: true, // tile não mapeado ou fora do mapa = trata como parede (seguro)
};

export function getTileDefinition(tileId: number | undefined): TileDefinition {
  if (tileId === undefined) return FALLBACK_DEFINITION;
  return TILE_DEFINITIONS[tileId] ?? FALLBACK_DEFINITION;
}

export function isTileSolid(tileId: number | undefined): boolean {
  return getTileDefinition(tileId).solid;
}

// Água não é mais sólida (ver TILE_DEFINITIONS acima), mas ainda precisa
// ser IDENTIFICÁVEL pra aplicar velocidade reduzida e trocar sprite —
// ver WATER_SPEED_MULTIPLIER/isWaterAt em utils/collision.ts.
export function isTileWater(tileId: number | undefined): boolean {
  return tileId === TILE.WATER;
}

// Tamanho nativo das texturas dos tiles — bate com TILE_SIZE (data/map.ts)
export const TILE_TEXTURE_SIZE = 64;

// Lista {id, src} de todo tile que tem textura — usado pelo loader
// (useTileTextures) pra saber o que carregar, sem precisar repetir a
// lista na mão em outro arquivo.
export function listTileTextures(): { id: number; src: string }[] {
  return Object.values(TILE_DEFINITIONS)
    .filter(
      (def): def is TileDefinition & { textureSrc: string } => !!def.textureSrc,
    )
    .map((def) => ({ id: def.id, src: def.textureSrc }));
}

// Acha todos os tiles de um certo tipo no mapa — usado hoje pra achar
// covis de spawn (TILE.SPAWN_CAVE), mas serve pra qualquer marcador futuro.
export function findTileCoords(
  map: TileMap,
  tileId: number,
): { tx: number; ty: number }[] {
  const coords: { tx: number; ty: number }[] = [];

  for (let ty = 0; ty < map.length; ty++) {
    for (let tx = 0; tx < map[ty].length; tx++) {
      if (map[ty][tx] === tileId) coords.push({ tx, ty });
    }
  }

  return coords;
}
