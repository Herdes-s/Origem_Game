import type { Portal } from "../../../data/maps/types";
import { isRoomLocked } from "../../../data/maps/labirinto";
import { TILE_SIZE } from "../../../data/map";
import type { Position } from "../../../types/game";
import { drawLockBadge } from "../utils/lockIcon";

const LOCK_BADGE_RADIUS = 11;

// Raio de revelação do cadeado — mesmo espírito de LOCK_REVEAL_MARGIN em
// renderNpcs.ts, mas porta não tem "interactionRadius" próprio (ela só
// tranca/destranca ao pisar em cima, não tem botão de ação), então uso
// um raio fixo: perto o bastante de já ver a porta se aproximando, não
// o mapa inteiro esmaecido o tempo todo.
const PORTAL_LOCK_REVEAL_RADIUS = 90;

// Desenha um cadeado sobre cada portal TRANCADO (ver isRoomLocked em
// data/maps/labirinto/index.ts) que esteja perto do player — mesmo
// badge visual de renderNpcs.ts (drawLockBadge, ver utils/lockIcon.ts),
// só que centralizado no TILE do portal em vez de num NPC. Portais que
// não são sala de labirinto (torre→floresta, escada pro próximo andar
// — essa já tem seu próprio aviso em texto) nunca aparecem aqui, porque
// isRoomLocked só considera mapId de sala. Portais com `visual` (ver
// renderPortalSprites.ts) também pulam esse badge — a sprite fechada
// preta já avisa sozinha, o cadeado em cima seria redundante.
export function renderLockedPortals(
  ctx: CanvasRenderingContext2D,
  portals: Portal[],
  completedRooms: string[],
  playerPos: Position,
  camX: number,
  camY: number,
  gameSprites: Map<string, HTMLImageElement>,
) {
  for (const portal of portals) {
    if (portal.visual) continue;
    if (!isRoomLocked(portal.targetMapId, completedRooms)) continue;

    const worldX = portal.tx * TILE_SIZE + TILE_SIZE / 2;
    const worldY = portal.ty * TILE_SIZE + TILE_SIZE / 2;

    const dx = playerPos.x - worldX;
    const dy = playerPos.y - worldY;
    if (dx * dx + dy * dy > PORTAL_LOCK_REVEAL_RADIUS ** 2) continue;

    const badgeX = worldX - camX;
    const badgeY = worldY - camY;
    drawLockBadge(ctx, badgeX, badgeY, LOCK_BADGE_RADIUS, gameSprites.get("npc_locked"));
  }
}
