import type { MapDefinition } from "./types";
import type { ResourceNodeConfig } from "../../entities/items/world/resourceNode";
import { isTileSolid } from "../tiles";
import { TILE_SIZE } from "../map";
import { CAVERNA } from "./caverna";
import { FLORESTA } from "./floresta";
import { CIDADE } from "./cidade";
import { GUILDA } from "./guilda";
import { FORJA } from "./forja";
import { LOJA_POCOES } from "./lojaPocoes";
import { HOSPEDARIA } from "./hospedaria";
import { FAZENDA } from "./fazenda";
import { TORRE } from "./labirinto/andar01";
import { LABIRINTO_A1_SALA01 } from "./labirinto/andar01_salas/sala01";
import { LABIRINTO_A1_SALA02 } from "./labirinto/andar01_salas/sala02";
import { LABIRINTO_A1_SALA03 } from "./labirinto/andar01_salas/sala03";
import { LABIRINTO_A1_SALA04 } from "./labirinto/andar01_salas/sala04";
import { LABIRINTO_A1_SALA05 } from "./labirinto/andar01_salas/sala05";

import { LABIRINTO_A1_SALA06 } from "./labirinto/andar01_salas/sala06";
import { LABIRINTO_A1_SALA07 } from "./labirinto/andar01_salas/sala07";
import { LABIRINTO_A1_SALA08 } from "./labirinto/andar01_salas/sala08";
import { LABIRINTO_A1_SALA09 } from "./labirinto/andar01_salas/sala09";
import { LABIRINTO_A1_SALA10 } from "./labirinto/andar01_salas/sala10";
import { LABIRINTO_A1_SALA11 } from "./labirinto/andar01_salas/sala11";
export type {
  MapDefinition,
  Portal,
  WanderSpawnConfig,
  PatrolSpawnConfig,
  EnemyRace,
  BuildingConfig,
} from "./types";
export type { NpcConfig, NpcRole } from "../../entities/npc/npcTypes";
export { ROLES_REQUIRING_RANK } from "../../entities/npc/npcTypes";
export type {
  ResourceNodeConfig,
  ResourceNodeState,
} from "../../entities/items/world/resourceNode";

export const MAPS: Record<string, MapDefinition> = {
  caverna: CAVERNA,
  floresta: FLORESTA,
  cidade: CIDADE,
  guilda: GUILDA,
  forja: FORJA,
  loja_pocoes: LOJA_POCOES,
  hospedaria: HOSPEDARIA,
  fazenda: FAZENDA,
  torre: TORRE,
  labirinto_a1_sala01: LABIRINTO_A1_SALA01,
  labirinto_a1_sala02: LABIRINTO_A1_SALA02,
  labirinto_a1_sala03: LABIRINTO_A1_SALA03,
  labirinto_a1_sala04: LABIRINTO_A1_SALA04,
  labirinto_a1_sala05: LABIRINTO_A1_SALA05,
  labirinto_a1_sala06: LABIRINTO_A1_SALA06,
  labirinto_a1_sala07: LABIRINTO_A1_SALA07,
  labirinto_a1_sala08: LABIRINTO_A1_SALA08,
  labirinto_a1_sala09: LABIRINTO_A1_SALA09,
  labirinto_a1_sala10: LABIRINTO_A1_SALA10,
  labirinto_a1_sala11: LABIRINTO_A1_SALA11,
};

export const DEFAULT_MAP_ID = "caverna";

// "Mapa atual" — estado simples em memória, trocado via setCurrentMapId()
// quando o player entra num portal. Não é React state de propósito: a
// única coisa que realmente precisa saber qual é o mapa atual são o loop
// de update e o de desenho, e os dois já leem tudo via ref/imperativo a
// cada frame — não precisa de re-render pra isso.
let currentMapId = DEFAULT_MAP_ID;

export function getCurrentMapId(): string {
  return currentMapId;
}

export function setCurrentMapId(id: string): void {
  if (!MAPS[id]) return; // id inválido — ignora, mantém o mapa atual
  currentMapId = id;
}

export function getCurrentMap(): MapDefinition {
  return MAPS[currentMapId] ?? MAPS[DEFAULT_MAP_ID];
}

export function getMapById(id: string): MapDefinition {
  return MAPS[id] ?? MAPS[DEFAULT_MAP_ID];
}

// Pixel de partida do mapa ATUAL — mesma fórmula de getMapStartPixel()
// (entities/enemies/enemySpawner.ts), mas repetida aqui pra não criar
// import circular (enemySpawner já importa deste arquivo).
function currentMapStartPixel(): { x: number; y: number } {
  const map = getCurrentMap();
  return {
    x: map.startTx * TILE_SIZE + TILE_SIZE / 2,
    y: map.startTy * TILE_SIZE + TILE_SIZE / 2,
  };
}

// Confere se uma posição salva ainda cabe de verdade no mapa atual —
// dentro dos limites do grid e não em cima de um tile sólido. Chamada só
// UMA vez, ao carregar o save (ver GamePage), pra pegar o caso de uma
// posição salva ficar inválida (ex: o mapa foi editado/diminuído numa
// atualização do jogo depois do save ter sido feito, ou o save
// corrompeu) — antes disso, a única saída era resetar o jogo inteiro
// (ver GameMenu → "Resetar jogo"). Se a posição salva não passar,
// devolve o ponto de partida do mapa em vez dela.
export function resolveSavedPosition(
  saved: { x: number; y: number } | undefined,
): { x: number; y: number } {
  if (!saved) return currentMapStartPixel();

  const map = getCurrentMap();
  const tx = Math.floor(saved.x / TILE_SIZE);
  const ty = Math.floor(saved.y / TILE_SIZE);
  const row = map.tiles[ty];
  const valid =
    row !== undefined && tx >= 0 && tx < row.length && !isTileSolid(row[tx]);

  return valid ? saved : currentMapStartPixel();
}

// Todo spriteSrc único usado por algum prédio, em qualquer mapa
// registrado — mesmo papel que listTileTextures() já tem pros tiles.
// useBuildingSprites.ts pré-carrega essa lista uma vez só, e o render de
// cada mapa resolve pelo spriteSrc do seu próprio `buildings`.
export function listBuildingSprites(): string[] {
  const seen = new Set<string>();
  for (const map of Object.values(MAPS)) {
    for (const building of map.buildings) {
      seen.add(building.spriteSrc);
    }
  }
  return Array.from(seen);
}

// Mesma ideia, pros sprites de NPC.
export function listNpcSprites(): string[] {
  const seen = new Set<string>();
  for (const map of Object.values(MAPS)) {
    for (const npc of map.npcs) {
      seen.add(npc.spriteSrc);
    }
  }
  return Array.from(seen);
}

// Todo spriteSrc de nó de recurso que tiver imagem própria (macieira) —
// pedra não tem (cai no ícone do item), então não aparece aqui.
export function listResourceNodeSprites(): string[] {
  const seen = new Set<string>();
  for (const map of Object.values(MAPS)) {
    for (const node of map.resourceNodes) {
      if (node.spriteSrc) seen.add(node.spriteSrc);
      if (node.spriteSrcDepleted) seen.add(node.spriteSrcDepleted);
      if (node.spriteSrcHarvested) seen.add(node.spriteSrcHarvested);
    }
  }
  return Array.from(seen);
}

// TODOS os nós de recurso de TODOS os mapas, cada um já com o mapId
// marcado — usado pra montar o estado global em GamePage (o estado de
// cada nó precisa sobreviver a trocar de mapa, diferente de
// inimigo/pickup, porque "recarregar em X horas de jogo" só faz sentido
// contando o tempo mesmo enquanto o player está em outro lugar).
export function listAllResourceNodes(): (ResourceNodeConfig & {
  mapId: string;
})[] {
  const all: (ResourceNodeConfig & { mapId: string })[] = [];
  for (const map of Object.values(MAPS)) {
    for (const node of map.resourceNodes) {
      all.push({ ...node, mapId: map.id });
    }
  }
  return all;
}
