import type { BuildingConfig } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";

// Desenha os prédios do mapa atual por cima do grid de tiles. A colisão
// de verdade já vem do grid (HOUSE_WALL sólido, DOOR andável/portal) —
// isso aqui é só visual, cobrindo o mosaico de tile por baixo com uma
// imagem única, alinhada exatamente ao retângulo tileX/tileY/tilesW/
// tilesH do prédio (por padrão a imagem já vem pronta nesse múltiplo de
// 64px e é esticada ao retângulo; props com arte de outro tamanho usam
// `fit: "contain"` pra não distorcer — ver BuildingConfig.fit).
//
// Prédios com `occludesEntities: true` NÃO entram aqui — eles são
// desenhados individualmente pelo Y-sort em ScreenGame/index.tsx (ver
// renderSingleBuilding abaixo), pra poder ficar na frente OU atrás de
// player/inimigos dependendo da posição de cada um.
export function renderBuildings(
  ctx: CanvasRenderingContext2D,
  buildings: BuildingConfig[],
  camX: number,
  camY: number,
  screenW: number,
  screenH: number,
  sprites: Map<string, HTMLImageElement>,
) {
  for (const building of buildings) {
    if (building.occludesEntities) continue;
    renderSingleBuilding(ctx, building, camX, camY, screenW, screenH, sprites);
  }
}

// Desenha UM prédio só — corpo do loop de renderBuildings, extraído pra
// poder ser chamado individualmente no Y-sort (prédios com
// occludesEntities: true).
export function renderSingleBuilding(
  ctx: CanvasRenderingContext2D,
  building: BuildingConfig,
  camX: number,
  camY: number,
  screenW: number,
  screenH: number,
  sprites: Map<string, HTMLImageElement>,
) {
  const img = sprites.get(building.spriteSrc);
  if (!img) return; // ainda carregando — aparece assim que estiver pronto

  const drawX = building.tileX * TILE_SIZE - camX;
  const drawY = building.tileY * TILE_SIZE - camY;
  const drawW = building.tilesW * TILE_SIZE;
  const drawH = building.tilesH * TILE_SIZE;

  if (drawX + drawW < 0 || drawX > screenW || drawY + drawH < 0 || drawY > screenH) {
    return; // fora da tela — pula
  }

  if (building.fit === "contain") {
    // Mantém a proporção da imagem: escala até caber no footprint, fica
    // centralizada na horizontal e encostada na base do retângulo.
    const scale = Math.min(drawW / img.width, drawH / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, drawX + (drawW - w) / 2, drawY + drawH - h, w, h);
    return;
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}
