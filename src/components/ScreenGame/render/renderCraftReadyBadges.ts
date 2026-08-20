import type { NpcConfig } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";
import type { CraftOrder } from "../../../entities/items/crafting/craftQueue";
import { isOrderReady } from "../../../entities/items/crafting/craftQueue";

const BADGE_RADIUS = 10;
const OFFSET_X = 18; // canto superior direito do NPC
const OFFSET_Y = -34;

// Bolinha com número acima do NPC — quantos pedidos de craft PRONTOS (já
// terminou o tempo, mas ainda não foi coletado) essa loja tem esperando.
// Só aparece quando > 0.
//
// Deliberadamente NÃO usa "!" nem "?" — esses ficam reservados pro
// sistema de missão (que ainda não existe): "!" = missão nova disponível,
// "?" = missão pronta pra entregar, é o padrão universal de RPG (WoW,
// Skyrim, etc.). Craft pronto é um conceito diferente, então usa um
// indicador próprio, sem risco de colidir visualmente quando a missão
// chegar.
export function renderCraftReadyBadges(
  ctx: CanvasRenderingContext2D,
  npcs: NpcConfig[],
  craftQueue: CraftOrder[],
  currentGameMs: number,
  camX: number,
  camY: number,
) {
  for (const npc of npcs) {
    const readyCount = craftQueue.reduce(
      (count, order) =>
        order.shop === npc.role && isOrderReady(order, currentGameMs) ? count + 1 : count,
      0,
    );
    if (readyCount <= 0) continue;

    const worldX = npc.tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = npc.tileY * TILE_SIZE + TILE_SIZE / 2;
    const badgeX = Math.round(worldX - camX + OFFSET_X);
    const badgeY = Math.round(worldY - camY + OFFSET_Y);

    ctx.beginPath();
    ctx.arc(badgeX, badgeY, BADGE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#78350f";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(readyCount), badgeX, badgeY + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}