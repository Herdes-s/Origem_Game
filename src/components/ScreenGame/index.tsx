import { renderPlayerEffects } from "./render/renderPlayerEffects";
import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { renderSkillZones } from "./render/renderSkillZones";
import { getVisionMultiplier } from "../../entities/effects/activeEffects";
import type { SkillZone } from "../../entities/skills/skillZone";
import { useRef, useEffect } from "react";
import type {
  GameKeys,
  Position,
  HudState,
  AttackState,
  GameState,
  DamageNumber,
} from "../../types/game";
import styles from "./ScreenGame.module.scss";
import { TILE_SIZE } from "../../data/map";
import { getCurrentMap } from "../../data/maps";
import type { Enemy } from "../../entities/enemies/enemyTypes";
import type { ItemPickup } from "../../entities/items/world/itemPickup";
import {
  isPrimaryAvailable,
  type ResourceNodeState,
} from "../../entities/items/world/resourceNode";
import type { HarvestChannel } from "../../entities/items/world/harvestChannel";
import type { CraftOrder } from "../../entities/items/crafting/craftQueue";
import { getEquippedArmorLayers } from "../../entities/items/armor";
import type { EquipmentState } from "../../entities/items/equipmentTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";

import { useScreenSize } from "./hooks/useScreenSize";
import { useLightCanvas } from "./hooks/useLightCanvas";
import { useGameSprites } from "./hooks/useGameSprites";
import { useFlashCanvas } from "./hooks/useFlashCanvas";
import { useTileTextures } from "./hooks/useTileTextures";
import { useBuildingSprites } from "./hooks/useBuildingSprites";
import { useResourceNodeSprites } from "./hooks/useResourceNodeSprites";
import { useNpcSprites } from "./hooks/useNpcSprites";
import { useItemIcons } from "./hooks/useItemIcons";
import { usePlayerAnimation } from "./animation/usePlayerAnimation";
import { useNpcAnimation } from "./animation/useNpcAnimation";

import { renderMap } from "./render/renderMap";
import {
  renderBuildings,
  renderSingleBuilding,
} from "./render/renderBuildings";
import { renderResourceNodes } from "./render/renderResourceNodes";
import { renderChests } from "./render/renderChests";
import { renderHarvestBar } from "./render/renderHarvestBar";
import { renderCraftReadyBadges } from "./render/renderCraftReadyBadges";
import { renderNpcs } from "./render/renderNpcs";
import { renderLockedPortals } from "./render/renderLockedPortals";
import { isRoomLocked } from "../../data/maps/labirinto";
import { renderPortalSprites } from "./render/renderPortalSprites";
import { renderSingleEnemy } from "./render/renderEnemies";
import { renderPickups } from "./render/renderPickups";
import { renderPlayer } from "./render/renderPlayer";
import { renderDamageNumbers } from "./render/renderDamageNumbers";
import { renderHud } from "./render/renderHud";
import {
  renderDeathScreen,
  getRespawnButtonRect,
} from "./render/renderDeathScreen";
import { renderDebugHitbox } from "./render/renderDebugHitbox";
import { renderProjectiles } from "./render/renderProjectiles";
import { renderSkillEffects } from "./render/renderSkillEffects";
import type { SkillEffectInstance } from "../../entities/skills/skillEffects";
import { renderEnemySkillTelegraph } from "./render/renderEnemySkillTelegraph";
import { renderSkillCast } from "./render/renderSkillCast";
import type { SkillCast } from "../../entities/skills/skillCast";
import type { Projectile } from "../../entities/skills/projectile";
import { renderLighting, type LightPoint } from "./render/renderLighting";
import { DEBUG_HITBOX } from "./utils/hitbox";
import { computeDeltaScale } from "../../entities/combat/deltaTime";
import {
  computeGameTime,
  formatGameTime,
  computeAmbientDarkness,
} from "../../entities/time/gameTime";

// PROPS
type Props = {
  posRef: React.RefObject<Position>;
  keysRef: React.RefObject<GameKeys>;
  hudRef: React.RefObject<HudState>;
  enemiesRef: React.RefObject<Enemy[]>;
  pickupsRef: React.RefObject<ItemPickup[]>;
  attackRef: React.RefObject<AttackState>;
  directionRef: React.RefObject<string>;
  gameStateRef: React.RefObject<GameState>;
  damageNumbersRef: React.RefObject<DamageNumber[]>;
  totalPlayedMsRef: React.RefObject<number>;
  resourceNodesRef: React.RefObject<ResourceNodeState[]>;
  harvestChannelRef: React.RefObject<HarvestChannel | null>;
  // Preparação de habilidade do player (ver entities/skills/skillCast.ts)
  // — só pra desenhar o aviso.
  skillCastRef: React.RefObject<SkillCast | null>;
  equippedToolIdRef: React.RefObject<string | null>;
  craftQueueRef: React.RefObject<CraftOrder[]>;
  equipmentRef: React.RefObject<EquipmentState>;
  // Projéteis de habilidade de longo alcance ativos (v0.6, parte 8) —
  // mutados a 60fps pelo game loop (useGameLoop.ts → updateProjectiles),
  // só desenhados aqui.
  projectilesRef: React.RefObject<Projectile[]>;
  // Zonas no chão abertas por habilidade (v0.6, parte 8) — mutadas pelo game
  // loop (skillZone.ts), só desenhadas aqui.
  skillZonesRef: React.RefObject<SkillZone[]>;
  // Efeitos ativos: só pra ler a VISÃO (Clareza amplia, Cegueira encolhe o
  // raio de luz que o player carrega em mapa escuro).
  effectsRef: React.RefObject<ActiveEffect[]>;
  // Ids dos efeitos ATIVOS agora (status do player + os do núcleo, sem os
  // pausados) pra desenhar os sprites por cima do personagem (parte 10).
  overlayEffectIdsRef: React.RefObject<string[]>;
  // Efeitos visuais de habilidade corpo a corpo tocando agora (v0.6, ver
  // skillEffects.ts) — mutados pelo game loop, só desenhados aqui.
  skillEffectsRef: React.RefObject<SkillEffectInstance[]>;
  // Converte um toque na TELA (clientX/clientY) pra coordenada de MUNDO
  // e entrega pro GamePage decidir o que fazer (mira de longo alcance —
  // ver activateSkill.ts). Undefined = sem nada esperando toque no
  // cenário; ainda assim SEMPRE chamado, quem decide se faz algo é quem
  // recebe.
  onCanvasTap: (worldX: number, worldY: number) => void;
  isVerifiedAdventurerRef: React.RefObject<boolean>;
  completedRoomsRef: React.RefObject<string[]>;
  onRespawn: () => void;
};

// ScreenGame é o orquestrador do game loop. Toda a lógica de desenho vive
// em render/*, os efeitos colaterais (sprites, tamanho de tela, canvas de
// flash) vivem em hooks/, e a animação do player vive em animation/.
// Isso deixa esse arquivo curto: ele só chama as peças, na ordem certa.
function ScreenGame({
  posRef,
  keysRef,
  hudRef,
  enemiesRef,
  pickupsRef,
  attackRef,
  directionRef,
  gameStateRef,
  damageNumbersRef,
  totalPlayedMsRef,
  resourceNodesRef,
  harvestChannelRef,
  skillCastRef,
  equippedToolIdRef,
  craftQueueRef,
  equipmentRef,
  projectilesRef,
  skillZonesRef,
  effectsRef,
  overlayEffectIdsRef,
  skillEffectsRef,
  onCanvasTap,
  isVerifiedAdventurerRef,
  completedRoomsRef,
  onRespawn,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);

  const { screenW, screenH, screenWRef, screenHRef, zoomRef } =
    useScreenSize(canvasRef);
  const spritesRef = useGameSprites();
  const { flashCanvasRef, flashCtxRef } = useFlashCanvas();
  const { lightCanvasRef, lightCtxRef } = useLightCanvas();

  // Última câmera calculada (v0.6, parte 8) — só pra converter toque de
  // TELA em coordenada de MUNDO no handler de clique abaixo, sem
  // precisar recalcular a fórmula de câmera fora do loop de desenho.
  const camRef = useRef({ x: 0, y: 0, zoom: 1 });

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { x, y, zoom } = camRef.current;
    onCanvasTap(
      x + (e.clientX - rect.left) / zoom,
      y + (e.clientY - rect.top) / zoom,
    );
  };
  const tileTexturesRef = useTileTextures();
  const buildingSpritesRef = useBuildingSprites();
  const resourceNodeSpritesRef = useResourceNodeSprites();
  const npcSpritesRef = useNpcSprites();
  const itemIconsRef = useItemIcons();
  const {
    frameIndexRef,
    idleFrameIndexRef,
    attackFrameIndexRef,
    harvestFrameIndexRef,
    update: updatePlayerAnimation,
  } = usePlayerAnimation();
  const { frameIndexRef: npcFrameIndexRef, update: updateNpcAnimation } =
    useNpcAnimation();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loop = (timestamp: number) => {
      const dt = computeDeltaScale(timestamp, lastTimeRef);

      const SCREEN_W = screenWRef.current;
      const SCREEN_H = screenHRef.current;
      const ZOOM = zoomRef.current;

      // Suavizado LIGADO por preferência (personagens ficam com um
      // borrão leve em vez de blocado/pixelado nítido) — reaplicado todo
      // frame porque mudar width/height do canvas (screenW/screenH, ao
      // redimensionar a janela) reseta o contexto 2D pro padrão sozinho.
      ctx.imageSmoothingEnabled = true;

      const pos = posRef.current;
      const keys = keysRef.current;
      const hud = hudRef.current;
      const enemies = enemiesRef.current;
      const attack = attackRef.current;
      const gameState = gameStateRef.current;

      // MAPA ATUAL — lido de novo a cada frame, porque pode mudar no meio
      // do jogo (portal). getCurrentMap() é uma leitura barata (só um
      // Record lookup), sem problema chamar isso todo frame.
      const activeMap = getCurrentMap();
      const mapW = activeMap.tiles[0].length * TILE_SIZE;
      const mapH = activeMap.tiles.length * TILE_SIZE;

      // Ferramenta equipada agora (mão direita) e se há um canal de
      // colheita ativo — usados tanto pra animação (linha abaixo) quanto
      // pro sprite escolhido em renderPlayer mais adiante.
      const equippedToolId = equippedToolIdRef.current;
      const harvestToolId = harvestChannelRef.current?.yieldConfig.requiredTool;
      const isHarvesting = !!harvestChannelRef.current;

      // ANIMAÇÃO DO PLAYER — atualiza direção e avança frames de walk/idle/punch/colheita
      const isMoving = updatePlayerAnimation(
        keys,
        attack,
        gameState,
        directionRef,
        dt,
        isHarvesting,
      );
      const direction = directionRef.current;

      // ANIMAÇÃO DOS NPCS — um frameIndex só, compartilhado por todos
      updateNpcAnimation(dt);

      // CÂMERA — segue o player, sem sair dos limites do mapa
      const viewW = SCREEN_W / ZOOM;
      const viewH = SCREEN_H / ZOOM;

      let camX = pos.x - viewW / 2;
      let camY = pos.y - viewH / 2;

      camX = Math.max(0, Math.min(mapW - viewW, camX));
      camY = Math.max(0, Math.min(mapH - viewH, camY));

      // LIMPA O FRAME
      ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);

      ctx.save();
      ctx.scale(ZOOM, ZOOM);

      // 1 MAPA
      renderMap(
        ctx,
        activeMap.tiles,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        tileTexturesRef.current,
      );

      // 1.2 PRÉDIOS — sprite único desenhado por cima do mosaico de tile
      // (a colisão real já vem do grid, isso é só visual)
      renderBuildings(
        ctx,
        activeMap.buildings,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        buildingSpritesRef.current,
      );

      // 1.25 SPRITE DO PORTAL (aberto/fechado, ver data/maps/types.ts →
      // PortalVisual) — mesmo princípio de renderBuildings acima: só
      // visual, a colisão/gatilho de teleporte continua no tile mesmo.
      renderPortalSprites(
        ctx,
        activeMap.portals,
        completedRoomsRef.current,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        spritesRef.current,
      );

      // 1.3 NÓS DE RECURSO (pedra, macieira...) — lista global (sobrevive
      // a trocar de mapa), filtra pelo mapId aqui dentro
      renderResourceNodes(
        ctx,
        resourceNodesRef.current,
        activeMap.id,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        totalPlayedMsRef.current,
        resourceNodeSpritesRef.current,
        itemIconsRef.current,
      );

      // 1.4 BAÚS — objeto de mundo estático, próprio do mapa (não é uma
      // lista global como resourceNodes/pickups, já que não precisa
      // sobreviver a troca de mapa: o CONTEÚDO é que persiste, no save,
      // não a posição do baú desenhado).
      renderChests(
        ctx,
        activeMap.chests,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        spritesRef.current.get("chest"),
      );

      // 1.5 ITENS NO CHÃO — desenhados sobre o mapa, mas sob os inimigos/player
      renderPickups(
        ctx,
        pickupsRef.current,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        itemIconsRef.current,
        activeMap.id,
        performance.now(),
      );

      // 1.7 NPCs — parados, sem combate/animação
      renderNpcs(
        ctx,
        activeMap.npcs,
        camX,
        camY,
        SCREEN_W,
        SCREEN_H,
        npcSpritesRef.current,
        npcFrameIndexRef.current,
        isVerifiedAdventurerRef.current,
        pos,
        spritesRef.current,
      );

      // Bolinha com nº de pedidos de craft prontos (não coletados) acima
      // de cada NPC que tiver algum
      renderCraftReadyBadges(
        ctx,
        activeMap.npcs,
        craftQueueRef.current,
        totalPlayedMsRef.current,
        camX,
        camY,
      );

      // Cadeado sobre porta de sala do labirinto ainda trancada (ver
      // isRoomLocked em data/maps/labirinto/index.ts) — mesmo princípio
      // visual do cadeado de NPC acima, só que na posição do portal.
      renderLockedPortals(
        ctx,
        activeMap.portals,
        completedRoomsRef.current,
        pos,
        camX,
        camY,
        spritesRef.current,
      );

      // 2/3 INIMIGOS + PLAYER + prédios com occludesEntities (Y-SORT) —
      // por padrão prédios desenham sempre atrás (renderBuildings acima
      // já pulou os que têm occludesEntities:true), então essa lista só
      // tem algo além de inimigos/player quando o mapa atual tiver um
      // prédio assim (ex: muralha em ruínas que dá pra andar por cima).
      // Ordena por Y crescente (menor Y = mais "pra trás" = desenha
      // primeiro) e desenha nessa ordem — é isso que faz o prédio
      // esconder quem estiver atrás da base dele (tileY+tilesH) e ficar
      // atrás de quem já passou. Sem prédio occludesEntities no mapa,
      // isso vira só "desenha todo inimigo, depois o player", igual já
      // era antes.
      type YSortable = { sortY: number; draw: () => void };
      const ySortables: YSortable[] = [];

      for (const building of activeMap.buildings) {
        if (!building.occludesEntities) continue;
        const anchorTileY =
          building.occludesAnchorTileY ?? building.tileY + building.tilesH;
        ySortables.push({
          sortY: anchorTileY * TILE_SIZE,
          draw: () =>
            renderSingleBuilding(
              ctx,
              building,
              camX,
              camY,
              SCREEN_W,
              SCREEN_H,
              buildingSpritesRef.current,
            ),
        });
      }

      for (const enemy of enemies) {
        ySortables.push({
          sortY: enemy.y,
          draw: () =>
            renderSingleEnemy(
              ctx,
              enemy,
              camX,
              camY,
              SCREEN_W,
              SCREEN_H,
              spritesRef.current,
              flashCanvasRef.current,
              flashCtxRef.current,
            ),
        });
      }

      ySortables.push({
        sortY: pos.y,
        draw: () =>
          renderPlayer(
            ctx,
            pos,
            camX,
            camY,
            direction,
            attack,
            isMoving,
            frameIndexRef.current,
            idleFrameIndexRef.current,
            attackFrameIndexRef.current,
            harvestFrameIndexRef.current,
            equippedToolId,
            harvestToolId,
            spritesRef.current,
            flashCanvasRef.current,
            flashCtxRef.current,
            getEquippedArmorLayers(equipmentRef.current),
          ),
      });
      // Efeitos de status por cima do personagem (queimadura, sangramento...),
      // mesma profundidade do player.
      ySortables.push({
        sortY: pos.y + 0.01,
        draw: () =>
          renderPlayerEffects(
            ctx,
            pos,
            camX,
            camY,
            overlayEffectIdsRef.current,
            spritesRef.current,
          ),
      });

      ySortables.sort((a, b) => a.sortY - b.sortY);
      for (const s of ySortables) s.draw();

      // Barra de progresso da coleta (se tiver um canal ativo) — acima
      // da cabeça do player
      renderHarvestBar(ctx, harvestChannelRef.current, pos, camX, camY);

      // NÚMEROS DE DANO FLUTUANTES
      renderSkillEffects(
        ctx,
        skillEffectsRef.current,
        spritesRef.current,
        camX,
        camY,
        viewW,
        viewH,
      );
      renderDamageNumbers(
        ctx,
        damageNumbersRef.current,
        camX,
        camY,
        viewW,
        viewH,
      );
      renderSkillZones(
        ctx,
        skillZonesRef.current,
        camX,
        camY,
        viewW,
        viewH,
        spritesRef.current,
      );
      renderProjectiles(
        ctx,
        projectilesRef.current,
        spritesRef.current,
        camX,
        camY,
        viewW,
        viewH,
      );
      renderEnemySkillTelegraph(
        ctx,
        enemiesRef.current,
        camX,
        camY,
        viewW,
        viewH,
      );
      renderSkillCast(ctx, skillCastRef.current, pos, camX, camY);
      camRef.current = { x: camX, y: camY, zoom: ZOOM };

      if (DEBUG_HITBOX && attack.active) {
        renderDebugHitbox(ctx, pos, attack, camX, camY);
      }

      ctx.restore(); // remove zoom — daqui pra baixo é pixel de tela real

      // ILUMINAÇÃO (v0.6) — escuridão ambiente (indoor sempre escuro,
      // outdoor segue dia/noite) com furos de luz nas fontes do mapa
      // (pedra luminosa, tocha...) + na lanterna equipada, se tiver uma.
      // Trabalha em pixel de TELA (por isso vem depois do ctx.restore()
      // acima), então cada luz é convertida de mundo pra tela lá dentro
      // (camX/camY/ZOOM). Sem custo nenhum quando darkness é 0 (dia
      // cheio ao ar livre) — renderLighting sai de cara nesse caso.
      const gameTime = computeGameTime(totalPlayedMsRef.current);
      const ambientDarkness = computeAmbientDarkness(
        gameTime,
        activeMap.indoor ?? false,
      );

      if (ambientDarkness > 0) {
        const lights: LightPoint[] = [];

        for (const src of activeMap.lightSources ?? []) {
          // "fogo" pisca um pouco (tocha/fogueira) — variação de fase
          // por posição só pra várias tochas não piscarem em sincronia.
          const flicker =
            src.kind === "fogo"
              ? 1 +
                Math.sin(
                  totalPlayedMsRef.current / 220 + src.tx * 13 + src.ty * 7,
                ) *
                  0.08
              : 1;
          lights.push({
            x: src.tx * TILE_SIZE + TILE_SIZE / 2,
            y: src.ty * TILE_SIZE + TILE_SIZE / 2,
            radius: src.radius * TILE_SIZE * flicker,
          });
        }

        // Nós de recurso que brilham (pedra luminosa no chão): só enquanto
        // dá pra colher o primário — colheu, a luz some até recarregar.
        for (const node of resourceNodesRef.current) {
          if (node.mapId !== activeMap.id || !node.lightRadius) continue;
          if (!isPrimaryAvailable(node, totalPlayedMsRef.current)) continue;
          lights.push({
            x: node.tileX * TILE_SIZE + TILE_SIZE / 2,
            y: node.tileY * TILE_SIZE + TILE_SIZE / 2,
            radius: node.lightRadius * TILE_SIZE,
          });
        }

        const handLeftItemId = equipmentRef.current.handLeft?.itemId;
        const handLeftDef = handLeftItemId
          ? getItemDefinition(handLeftItemId)
          : undefined;
        // Visão do player (parte 8): Clareza amplia o raio da luz que ele
        // carrega, Cegueira encolhe. Sem lanterna, a Clareza dá um brilho
        // mínimo ao redor dele (3 tiles). Só muda algo em mapa escuro.
        const vision = getVisionMultiplier(effectsRef.current);
        if (handLeftDef?.lightSource) {
          lights.push({
            x: pos.x,
            y: pos.y,
            radius: handLeftDef.lightSource.radius * TILE_SIZE * vision,
          });
        } else if (vision > 1) {
          lights.push({ x: pos.x, y: pos.y, radius: 3 * TILE_SIZE });
        }

        // Portal aberto ILUMINA com a cor da própria sprite (v0.6) — verde
        // pra "mob", vermelho pra "chefe" — 100% automático a partir do
        // estado que renderPortalSprites.ts já calcula (mesma condição de
        // isLocked), sem precisar cadastrar nada em `lightSources` do mapa.
        // Trancado (preto) não emite luz nenhuma.
        for (const portal of activeMap.portals) {
          if (!portal.visual) continue;
          const isLocked =
            portal.disabled ||
            isRoomLocked(portal.targetMapId, completedRoomsRef.current);
          if (isLocked) continue;

          const { kind, tileX, tileY, size } = portal.visual;
          lights.push({
            x: tileX * TILE_SIZE + (size * TILE_SIZE) / 2,
            y: tileY * TILE_SIZE + (size * TILE_SIZE) / 2,
            radius: (size + 2) * TILE_SIZE,
            color: kind === "chefe" ? "239, 68, 68" : "34, 197, 94",
          });
        }

        renderLighting(
          ctx,
          lightCanvasRef.current,
          lightCtxRef.current,
          SCREEN_W,
          SCREEN_H,
          camX,
          camY,
          ZOOM,
          ambientDarkness,
          lights,
        );
      }

      // 4 HUD
      renderHud(
        ctx,
        hud.hp,
        hud.hpMax,
        hud.score,
        hud.moedas,
        SCREEN_W,
        formatGameTime(gameTime),
        spritesRef.current.get("hud_coin") ?? null,
      );

      // TELA DE MORTE
      if (gameState === "dead") {
        renderDeathScreen(ctx, SCREEN_W, SCREEN_H, hud.score);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (gameStateRef.current !== "dead") return;

      const SCREEN_W = screenWRef.current;
      const SCREEN_H = screenHRef.current;

      const rect = canvasRef.current!.getBoundingClientRect();
      // Escala o clique para coordenadas do canvas (pode estar escalado por CSS)
      const scaleX = SCREEN_W / rect.width;
      const scaleY = SCREEN_H / rect.height;
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;

      const btn = getRespawnButtonRect(SCREEN_W, SCREEN_H);

      if (
        cx >= btn.x &&
        cx <= btn.x + btn.w &&
        cy >= btn.y &&
        cy <= btn.y + btn.h
      ) {
        onRespawn();
      }
    };

    canvas.addEventListener("click", handleCanvasClick);
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("click", handleCanvasClick);
    };
  }, [
    posRef,
    keysRef,
    hudRef,
    enemiesRef,
    pickupsRef,
    attackRef,
    directionRef,
    gameStateRef,
    damageNumbersRef,
    totalPlayedMsRef,
    onRespawn,
    screenWRef,
    screenHRef,
    zoomRef,
    spritesRef,
    flashCanvasRef,
    flashCtxRef,
    tileTexturesRef,
    buildingSpritesRef,
    resourceNodeSpritesRef,
    resourceNodesRef,
    harvestChannelRef,
    skillCastRef,
    equippedToolIdRef,
    craftQueueRef,
    equipmentRef,
    projectilesRef,
    skillZonesRef,
    effectsRef,
    overlayEffectIdsRef,
    skillEffectsRef,
    onCanvasTap,
    lightCanvasRef,
    lightCtxRef,
    isVerifiedAdventurerRef,
    completedRoomsRef,
    npcSpritesRef,
    itemIconsRef,
    frameIndexRef,
    idleFrameIndexRef,
    attackFrameIndexRef,
    harvestFrameIndexRef,
    updatePlayerAnimation,
    npcFrameIndexRef,
    updateNpcAnimation,
  ]);

  return (
    <section className={styles.screen_game}>
      <div className={styles.screen_base}>
        <canvas
          ref={canvasRef}
          width={screenW}
          height={screenH}
          className={styles.canvas}
          onPointerDown={handlePointerDown}
        />
      </div>
    </section>
  );
}

export default ScreenGame;
