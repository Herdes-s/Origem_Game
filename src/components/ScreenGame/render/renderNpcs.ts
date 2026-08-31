import type { NpcConfig } from "../../../data/maps";
import { ROLES_REQUIRING_RANK } from "../../../data/maps";
import { TILE_SIZE } from "../../../data/map";
import { NPC_IDLE_SPRITE } from "../../../entities/npc/npcSprite";
import type { Position } from "../../../types/game";

const NPC_SIZE = 64; // mesmo tamanho de frame que player/inimigo — tamanho de DESENHO, não muda com a sheet virar animada
const LOCK_BADGE_RADIUS = 11;

// Margem extra sobre o interactionRadius do NPC pra decidir "perto o
// bastante pra mostrar o cadeado" — um pouco maior que o raio real de
// interação, assim o aviso já aparece um instante ANTES do botão de
// ação, não exatamente no mesmo pixel.
const LOCK_REVEAL_MARGIN = 24;

// NPC não tem direção (sempre de frente) nem outro estado (sempre idle) —
// só um frameIndex compartilhado (ver useNpcAnimation.ts), avançando
// pelos 4 frames da sheet em loop constante. Desenhado centralizado no
// tile dela (tileX/tileY), igual ao player.
//
// `isVerifiedAdventurer` decide se os NPCs de papel bloqueado (ver
// ROLES_REQUIRING_RANK — forja/poções/guilda) desenham esmaecidos com um
// ícone de cadeado por cima — mas só quando o player está PERTO (dentro do
// interactionRadius do NPC + uma margem, ver LOCK_REVEAL_MARGIN); de
// longe o NPC aparece normal, pra não ficar esmaecido o mapa inteiro o
// tempo todo.
// Ícone de cadeado desenhado com formas geométricas (sem depender de
// fonte emoji). x/y é o centro do badge; r é o raio do badge.
function drawLockIcon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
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

export function renderNpcs(
  ctx: CanvasRenderingContext2D,
  npcs: NpcConfig[],
  camX: number,
  camY: number,
  screenW: number,
  screenH: number,
  sprites: Map<string, HTMLImageElement>,
  frameIndex: number,
  isVerifiedAdventurer: boolean,
  playerPos: Position,
  gameSprites: Map<string, HTMLImageElement>,
) {
  for (const npc of npcs) {
    const img = sprites.get(npc.spriteSrc);
    if (!img) continue; // ainda carregando

    const worldX = npc.tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = npc.tileY * TILE_SIZE + TILE_SIZE / 2;
    // Arredondado por segurança — mesmo a posição do NPC sendo alinhada
    // em tile (inteira), a câmera pode não estar (segue o player, que se
    // move em ponto flutuante), e isso já bastaria pra borrar a borda.
    const drawX = Math.round(worldX - camX - NPC_SIZE / 2);
    const drawY = Math.round(worldY - camY - NPC_SIZE / 2);

    if (drawX + NPC_SIZE < 0 || drawX > screenW || drawY + NPC_SIZE < 0 || drawY > screenH) {
      continue;
    }

    // Nº real de frames vem da LARGURA da imagem carregada (frames lado
    // a lado, não empilhados) — não de um valor fixo assumido, senão
    // frameIndex*frameW podia cair fora da imagem em alguns frames e
    // desenhar "nada" (transparente) ali, o que pisca o NPC entrando e
    // saindo de tela a cada ciclo.
    const frameCount = Math.max(1, Math.round(img.width / NPC_IDLE_SPRITE.frameW));
    const srcX = (frameIndex % frameCount) * NPC_IDLE_SPRITE.frameW;

    const dx = playerPos.x - worldX;
    const dy = playerPos.y - worldY;
    const isNear = dx * dx + dy * dy <= (npc.interactionRadius + LOCK_REVEAL_MARGIN) ** 2;

    const locked = isNear && ROLES_REQUIRING_RANK.includes(npc.role) && !isVerifiedAdventurer;

    ctx.save();
    if (locked) ctx.globalAlpha = 0.5;
    ctx.drawImage(
      img,
      srcX, 0, NPC_IDLE_SPRITE.frameW, NPC_IDLE_SPRITE.frameH,
      drawX, drawY, NPC_SIZE, NPC_SIZE,
    );
    ctx.restore();

    if (locked) {
      const badgeX = drawX + NPC_SIZE - LOCK_BADGE_RADIUS * 0.6;
      const badgeY = drawY + LOCK_BADGE_RADIUS * 0.6;

      ctx.beginPath();
      ctx.arc(badgeX, badgeY, LOCK_BADGE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 15, 20, 0.85)";
      ctx.fill();

      const lockIcon = gameSprites.get("npc_locked");
      const size = LOCK_BADGE_RADIUS * 1.3;
      if (lockIcon) {
        // Desliga o suavizamento só pra esse desenho — o resto do canvas
        // continua suave, mas o ícone (pixel art) sai nítido não importa
        // a resolução do arquivo fonte.
        const prevSmoothing = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(lockIcon, badgeX - size / 2, badgeY - size / 2, size, size);
        ctx.imageSmoothingEnabled = prevSmoothing;
      } else {
        // Ainda carregando o ícone — mantém o desenho vetorial como
        // fallback, pra nunca ficar sem indicação nenhuma de bloqueado.
        drawLockIcon(ctx, badgeX, badgeY, LOCK_BADGE_RADIUS);
      }
    }
  }
}