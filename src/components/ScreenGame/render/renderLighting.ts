// Uma fonte de luz já resolvida em coordenadas de MUNDO (pixels), pronta
// pra ser convertida pra tela dentro de renderLighting. `radius` também
// em pixels de mundo (quem monta a lista já multiplicou tiles*TILE_SIZE).
// `color` é opcional — "r, g, b" (ex: "34, 197, 94") pra um brilho
// TINGIDO (portal verde/vermelho, v0.6); sem `color`, a luz só revela a
// cena original sem tingir de nada (pedra luminosa, tocha, lanterna).
export type LightPoint = {
  x: number;
  y: number;
  radius: number;
  color?: string;
};

// Camada de escuridão ambiente com "furos" de luz — mesmo princípio de
// composição em canvas que useFlashCanvas já usa pro flash de dano
// (desenha num canvas offscreen, depois cola em cima do principal), só
// que aqui é tela inteira: 1) pinta um retângulo escuro translúcido por
// cima de tudo; 2) "apaga" (globalCompositeOperation destination-out) um
// gradiente radial ao redor de cada fonte de luz, revelando a cena
// original por baixo, com uma borda suave em vez de um círculo com
// contorno duro.
//
// Chamada DEPOIS do ctx.restore() (fora do ctx.scale(ZOOM) do resto do
// desenho) — por isso recebe camX/camY/zoom pra converter cada luz de
// coordenada de MUNDO pra pixel de TELA na mão, e SCREEN_W/SCREEN_H já
// são o tamanho real do canvas.
export function renderLighting(
  ctx: CanvasRenderingContext2D,
  lightCanvas: HTMLCanvasElement | null,
  lightCtx: CanvasRenderingContext2D | null,
  screenW: number,
  screenH: number,
  camX: number,
  camY: number,
  zoom: number,
  darkness: number, // 0 = sem escurecer nada, ~0.85 = quase breu
  lights: LightPoint[],
): void {
  if (darkness <= 0.01 || !lightCanvas || !lightCtx) return;

  if (lightCanvas.width !== screenW || lightCanvas.height !== screenH) {
    lightCanvas.width = screenW;
    lightCanvas.height = screenH;
  }

  lightCtx.globalCompositeOperation = "source-over";
  lightCtx.clearRect(0, 0, screenW, screenH);
  lightCtx.fillStyle = `rgba(8, 10, 22, ${darkness})`;
  lightCtx.fillRect(0, 0, screenW, screenH);

  lightCtx.globalCompositeOperation = "destination-out";
  for (const light of lights) {
    const sx = (light.x - camX) * zoom;
    const sy = (light.y - camY) * zoom;
    const sr = light.radius * zoom;

    if (sr <= 0) continue;
    if (sx + sr < 0 || sx - sr > screenW || sy + sr < 0 || sy - sr > screenH) continue; // fora da tela

    const gradient = lightCtx.createRadialGradient(sx, sy, 0, sx, sy, sr);
    gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
    gradient.addColorStop(0.65, "rgba(0, 0, 0, 0.9)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    lightCtx.fillStyle = gradient;
    lightCtx.beginPath();
    lightCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    lightCtx.fill();
  }
  lightCtx.globalCompositeOperation = "source-over";

  // Brilho COLORIDO (portal verde/vermelho, v0.6) — passe extra, aditivo,
  // por cima do que a escuridão já revelou: tinge a área da luz sem
  // apagar o que já foi desenhado, então o portal continua legível E
  // ganha a cor dele. Só roda pras luzes que pediram `color`.
  const tintedLights = lights.filter((light) => light.color);
  if (tintedLights.length > 0) {
    lightCtx.globalCompositeOperation = "lighter";
    for (const light of tintedLights) {
      const sx = (light.x - camX) * zoom;
      const sy = (light.y - camY) * zoom;
      const sr = light.radius * zoom;

      if (sr <= 0) continue;
      if (sx + sr < 0 || sx - sr > screenW || sy + sr < 0 || sy - sr > screenH) continue;

      const gradient = lightCtx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      gradient.addColorStop(0, `rgba(${light.color}, 0.55)`);
      gradient.addColorStop(1, `rgba(${light.color}, 0)`);
      lightCtx.fillStyle = gradient;
      lightCtx.beginPath();
      lightCtx.arc(sx, sy, sr, 0, Math.PI * 2);
      lightCtx.fill();
    }
    lightCtx.globalCompositeOperation = "source-over";
  }

  ctx.drawImage(lightCanvas, 0, 0);
}
