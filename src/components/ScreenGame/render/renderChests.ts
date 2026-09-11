import type { ChestConfig } from "../../../data/maps/types";
import { TILE_SIZE } from "../../../data/map";

const CHEST_SIZE_PX = 40; // um pouco menor que o tile (64px), mesmo espírito de renderResourceNodes

// Desenha os baús do mapa atual — objeto de mundo simples (uma sprite só,
// sem estágio "aberto"/"fechado" por enquanto, diferente dos nós de
// recurso que têm 3 estágios). Culling básico pela tela, mesmo padrão
// de renderResourceNodes/renderPickups.
export function renderChests(
  ctx: CanvasRenderingContext2D,
  chests: ChestConfig[],
  camX: number,
  camY: number,
  screenW: number,
  screenH: number,
  chestSprite: HTMLImageElement | undefined,
) {
  for (const chest of chests) {
    const cx = chest.tx * TILE_SIZE + TILE_SIZE / 2;
    const cy = chest.ty * TILE_SIZE + TILE_SIZE / 2;
    const screenX = cx - camX;
    const screenY = cy - camY;

    if (screenX < -TILE_SIZE || screenX > screenW + TILE_SIZE) continue;
    if (screenY < -TILE_SIZE || screenY > screenH + TILE_SIZE) continue;

    if (chestSprite) {
      ctx.drawImage(
        chestSprite,
        Math.round(screenX - CHEST_SIZE_PX / 2),
        Math.round(screenY - CHEST_SIZE_PX / 2),
        CHEST_SIZE_PX,
        CHEST_SIZE_PX,
      );
    } else {
      // fallback sem sprite carregada ainda — retângulo marrom simples
      ctx.fillStyle = "#92400e";
      ctx.fillRect(
        Math.round(screenX - CHEST_SIZE_PX / 2),
        Math.round(screenY - CHEST_SIZE_PX / 2),
        CHEST_SIZE_PX,
        CHEST_SIZE_PX,
      );
    }
  }
}
