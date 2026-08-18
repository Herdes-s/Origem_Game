import { getHpColor, roundRect } from "../utils/canvasHelpers";

const HUB_X = 12;
const HUB_Y = 12;
const BAR_W = 140;
const BAR_H = 14;
const BAR_RADIUS = 4;
const COIN_ICON_SIZE = 18;

// Desenha a HUD: barra de HP (canto sup. esquerdo), moedas + ícone e
// tempo de jogo (canto sup. direito). Chamado fora do ctx.scale(ZOOM), em
// pixels de tela reais.
//
// `score` continua sendo recebido (a tela de morte ainda mostra ele —
// ver renderDeathScreen.ts) mas NÃO é desenhado aqui — fica invisível no
// HUD por enquanto, até ganhar um lugar próprio no futuro.
export function renderHud(
  ctx: CanvasRenderingContext2D,
  hp: number,
  hpMax: number,
  _score: number,
  moedas: number,
  screenW: number,
  gameTimeLabel: string,
  coinIcon: HTMLImageElement | null,
) {
  const percent = Math.max(0, Math.min(1, hp / hpMax));

  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("HP", HUB_X, HUB_Y + 10);

  const barX = HUB_X + 22;
  const barY = HUB_Y;

  ctx.fillStyle = "#1e293b";
  roundRect(ctx, barX, barY, BAR_W, BAR_H, BAR_RADIUS);
  ctx.fill();

  if (percent > 0) {
    ctx.fillStyle = getHpColor(percent);
    const filledW = Math.max(1, percent * BAR_W);
    roundRect(ctx, barX, barY, filledW, BAR_H, BAR_RADIUS);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(225,225,225,0.15)";
  roundRect(ctx, barX + 2, barY + 2, BAR_W - 4, BAR_H / 3, BAR_RADIUS - 1);
  ctx.fill();

  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.5;
  roundRect(ctx, barX, barY, BAR_W, BAR_H, BAR_RADIUS);
  ctx.stroke();

  ctx.font = "10px monospace";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`${hp} / ${hpMax}`, barX, barY + BAR_H + 13);

  // Moedas — maior que o score era antes (11px → 14px), com o ícone à
  // esquerda do número. textAlign "right" ancora o TEXTO em screenW-12;
  // o ícone entra à esquerda dele, então precisa medir a largura do
  // texto primeiro pra saber onde termina o espaço do ícone.
  const moedasLabel = `${moedas}`;
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "#fde68a";
  const moedasTextX = screenW - 12;
  const moedasY = 28;
  ctx.fillText(moedasLabel, moedasTextX, moedasY);

  if (coinIcon) {
    const textW = ctx.measureText(moedasLabel).width;
    const iconX = moedasTextX - textW - COIN_ICON_SIZE - 4;
    const iconY = moedasY - COIN_ICON_SIZE + 3;
    ctx.drawImage(coinIcon, iconX, iconY, COIN_ICON_SIZE, COIN_ICON_SIZE);
  }

  ctx.font = "12px monospace";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(gameTimeLabel, screenW - 12, moedasY + 15);
  ctx.textAlign = "left";
}