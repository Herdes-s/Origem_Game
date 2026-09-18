// Ícone de cadeado desenhado com formas geométricas (sem depender de
// fonte emoji) — fallback vetorial pra quando o sprite real (ver
// useGameSprites.ts → "npc_locked") ainda não carregou. Usado tanto
// pelo cadeado de NPC (renderNpcs.ts) quanto pelo de porta trancada do
// labirinto (renderLockedPortals.ts) — um só lugar pra manter os dois
// visualmente idênticos.
//
// x/y é o centro do badge; r é o raio do badge.
export function drawLockIcon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const bodyW = r * 1.1;
  const bodyH = r * 0.9;
  const bodyX = x - bodyW / 2;
  const bodyY = y - bodyH / 4;
  const shackleR = r * 0.45;

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = Math.max(1.5, r * 0.16);

  // Argola (arco superior)
  ctx.beginPath();
  ctx.arc(x, bodyY, shackleR, Math.PI, 0, false);
  ctx.stroke();

  // Corpo do cadeado
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
}

// Desenha o badge completo (círculo escuro de fundo + ícone, sprite real
// se já carregado, senão o fallback vetorial acima) — mesmo desenho nos
// dois usos (NPC e porta), só muda ONDE é chamado.
export function drawLockBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lockIcon: HTMLImageElement | undefined,
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(15, 15, 20, 0.85)";
  ctx.fill();

  const size = radius * 1.3;
  if (lockIcon) {
    // Desliga o suavizamento só pra esse desenho — o resto do canvas
    // continua suave, mas o ícone (pixel art) sai nítido não importa a
    // resolução do arquivo fonte.
    const prevSmoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(lockIcon, x - size / 2, y - size / 2, size, size);
    ctx.imageSmoothingEnabled = prevSmoothing;
  } else {
    // Ainda carregando o ícone — mantém o desenho vetorial como
    // fallback, pra nunca ficar sem indicação nenhuma de bloqueado.
    drawLockIcon(ctx, x, y, radius);
  }
}
