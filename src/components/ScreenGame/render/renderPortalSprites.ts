import type { Portal } from "../../../data/maps/types";
import { isRoomLocked } from "../../../data/maps/labirinto";
import { TILE_SIZE } from "../../../data/map";

// Desenha a sprite de cada portal que tiver `visual` preenchido (ver
// data/maps/types.ts → PortalVisual) — mesmo esquema de
// renderSingleBuilding.ts: um retângulo tileX/tileY/size×size, uma
// imagem só, sem nenhum ajuste de escala manual. Portais SEM `visual`
// (portas de prédio da cidade, saída torre→floresta etc.) nunca passam
// por aqui, continuam 100% invisíveis como sempre foram.
//
// Trancado (isRoomLocked) troca pra sprite fechada — preta, uma só por
// direção, igual pros dois kinds — e some com a sprite aberta (verde
// mob / vermelha chefe). Por isso renderLockedPortals.ts (o cadeado
// badge) pula todo portal que já tenha `visual`: a sprite fechada já
// avisa sozinha, o cadeado em cima ficaria redundante.
//
// `disabled` pula isRoomLocked de propósito e força a fechada sempre —
// é o caso do portal de chefe (ainda sem sala) e de qualquer portal
// decorativo sem destino real: `isRoomLocked` só sabe responder sobre
// mapId de sala de verdade, então nunca deve decidir a sprite de um
// portal que não leva a lugar nenhum.
export function renderPortalSprites(
  ctx: CanvasRenderingContext2D,
  portals: Portal[],
  completedRooms: string[],
  camX: number,
  camY: number,
  screenW: number,
  screenH: number,
  sprites: Map<string, HTMLImageElement>,
) {
  for (const portal of portals) {
    if (!portal.visual) continue;
    const { kind, facing, tileX, tileY, size } = portal.visual;

    const isLocked = portal.disabled || isRoomLocked(portal.targetMapId, completedRooms);
    const spriteKey = isLocked
      ? `portal_fechado_preto_${facing}`
      : `portal_aberto_${kind === "chefe" ? "vermelho" : "verde"}_${facing}`;

    const img = sprites.get(spriteKey);
    if (!img) continue; // ainda carregando — aparece assim que estiver pronto

    const drawX = tileX * TILE_SIZE - camX;
    const drawY = tileY * TILE_SIZE - camY;
    const drawSize = size * TILE_SIZE;

    if (drawX + drawSize < 0 || drawX > screenW || drawY + drawSize < 0 || drawY > screenH) {
      continue; // fora da tela
    }

    ctx.drawImage(img, drawX, drawY, drawSize, drawSize);
  }
}
