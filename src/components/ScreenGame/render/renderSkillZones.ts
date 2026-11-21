import type { SkillZone } from "../../../entities/skills/skillZone";
import { SKILL_SPRITES } from "../../../entities/skills/skillSprites";

// Zona de habilidade no chão (v0.6, parte 8 — hoje a Área de Trevas, ver
// skills/skillZone.ts): disco escuro com borda tracejada que gira devagar e
// pulsa, some em fade no último meio segundo. Sem sprite (desenhada à mão
// com a `color` da habilidade). Dentro do ctx.scale(ZOOM), em coordenadas de
// mundo, igual renderProjectiles.
export function renderSkillZones(
  ctx: CanvasRenderingContext2D,
  zones: SkillZone[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  sprites: Map<string, HTMLImageElement>,
) {
  if (zones.length === 0) return;
  const now = performance.now();

  for (const zone of zones) {
    // Orbe ainda voando (parte 10): desenha o sprite entre a origem e o centro.
    if (zone.delayMs > 0) {
      const t = 1 - zone.delayMs / Math.max(1, zone.totalDelayMs);
      const ox = zone.originX + (zone.x - zone.originX) * t - camX;
      const oy = zone.originY + (zone.y - zone.originY) * t - camY;
      const cfg = zone.orbSpriteKey ? SKILL_SPRITES[zone.orbSpriteKey] : undefined;
      const img = zone.orbSpriteKey ? sprites.get(zone.orbSpriteKey) : undefined;
      ctx.save();
      ctx.translate(ox, oy);
      if (cfg && img) {
        ctx.imageSmoothingEnabled = false;
        if (cfg.rotate) ctx.rotate(Math.atan2(zone.y - zone.originY, zone.x - zone.originX));
        const frame = Math.floor(now / cfg.frameMs) % cfg.frames;
        ctx.drawImage(
          img,
          frame * cfg.frameSize, 0, cfg.frameSize, cfg.frameSize,
          -cfg.drawSize / 2, -cfg.drawSize / 2, cfg.drawSize, cfg.drawSize,
        );
      } else {
        ctx.fillStyle = zone.color;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const x = zone.x - camX;
    const y = zone.y - camY;
    const r = zone.radiusPx;
    if (x < -r || x > viewW + r || y < -r || y > viewH + r) continue;

    const fadeOut = Math.min(1, zone.remainingMs / 500); // 1 → 0 no último 0,5 s
    const fadeIn = Math.min(1, (zone.durationMs - zone.remainingMs) / 250);
    const pulse = 0.85 + 0.15 * Math.sin(now / 260);
    const alpha = fadeOut * fadeIn * pulse;

    ctx.save();
    ctx.translate(x, y);
    // escalonado pra ficar achatado (visão de cima/3-4): leve elipse
    ctx.scale(1, 0.8);

    const gradient = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    gradient.addColorStop(0, `rgba(15, 5, 35, ${0.7 * alpha})`);
    gradient.addColorStop(0.7, `rgba(46, 16, 101, ${0.55 * alpha})`);
    gradient.addColorStop(1, `rgba(46, 16, 101, 0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(now / 2400);
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = zone.color;
    ctx.globalAlpha = 0.8 * alpha;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
