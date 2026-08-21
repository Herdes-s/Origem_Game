const COIN_ICON_SIZE = 18;

// Desenha a HUD do canto sup. direito: moedas + ícone e tempo de jogo.
// A barra de HP saiu daqui — agora é o componente DOM PlayerHud (canto
// sup. esquerdo, ver components/PlayerHud), junto do retrato e nome do
// player. Chamado fora do ctx.scale(ZOOM), em pixels de tela reais.
//
// `hp`/`hpMax` continuam chegando aqui só porque a assinatura é
// compartilhada com quem monta o HudState — não são mais usados pra
// desenhar nada neste arquivo.
//
// `score` continua sendo recebido (a tela de morte ainda mostra ele —
// ver renderDeathScreen.ts) mas NÃO é desenhado aqui — fica invisível no
// HUD por enquanto, até ganhar um lugar próprio no futuro.
export function renderHud(
  ctx: CanvasRenderingContext2D,
  _hp: number,
  _hpMax: number,
  _score: number,
  moedas: number,
  screenW: number,
  gameTimeLabel: string,
  coinIcon: HTMLImageElement | null,
) {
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