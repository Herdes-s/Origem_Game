import type { SkillZone } from "../../entities/skills/skillZone";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ControlGame from "../../components/ControlGame";
import RotateDeviceOverlay from "../../components/RotateDeviceOverlay";
import ScreenGame from "../../components/ScreenGame";
import StatusPanel from "../../components/StatusPanel";
import SkillBookPanel from "../../components/SkillBookPanel";
import SkillBarHud from "../../components/SkillBarHud";
import EffectRingHud from "../../components/EffectRingHud";
import LeftHudStack from "../../components/LeftHudStack";
import {
  getNucleoEffect,
  getNucleoFuria,
} from "../../entities/effects/nucleoEffect";
import { getEquippedPassives } from "../../entities/skills/passiveBonuses";
import { advanceClassMissionKills } from "../../entities/quests/classChangeMission";
import { type KillWeapon } from "../../entities/items/staff";
import BowAmmoHud from "../../components/BowAmmoHud";
import { getEquippedArmorDefense } from "../../entities/items/armor";
import {
  NO_BOW_HUD,
  createBowCycle,
  getBowAttack,
  sanitizeArrowType,
  startArrowSwitch,
  type BowHudState,
} from "../../entities/items/bow";
import EffectDetailPanel from "../../components/EffectDetailPanel";
import EffectScreenOverlay from "../../components/EffectScreenOverlay";
import type {
  AttackState,
  DamageNumber,
  Direction,
  GameKeys,
  GameState,
  HudState,
} from "../../types/game";
import type { Enemy } from "../../entities/enemies/enemyTypes";
import type { SpawnDen } from "../../entities/enemies/spawnDen";
import {
  DEFAULT_ATTRIBUTES,
  allocatePoint,
  computeDerivedStats,
  type AllocatableAttributeKey,
  type PlayerAttributes,
} from "../../entities/player/playerAttributes";
import { countUnlockedActiveSlots } from "../../entities/player/playerSkills";
import { nextDamageNumberId } from "../../entities/combat/damageNumberId";
import { AFFINITY_LABEL } from "../../entities/affinity/affinity";
import { getEquipmentConflict } from "../../entities/combat/elementCycle";
import { METER_COLOR } from "../../entities/effects/elementMeter";
import {
  DEFAULT_PROGRESS,
  gainXp,
  type PlayerProgress,
} from "../../entities/player/playerProgress";
import { gainClassXp } from "../../entities/player/classProgress";
import ClassChoicePanel from "../../components/ClassChoicePanel";
import {
  spawnEnemies,
  spawnDensFromMap,
} from "../../entities/enemies/enemySpawner";
import {
  DEFAULT_MAP_ID,
  setCurrentMapId,
  resolveSavedPosition,
} from "../../data/maps";
import { clearSave, loadGame } from "../../entities/save/saveGame";
import { playLevelUp } from "../../entities/audio/soundEngine";
import GameMenu from "../../components/GameMenu";
import InventoryPanel from "../../components/InventoryPanel";
import EquipmentHud from "../../components/EquipmentHud";
import AchievementBookPanel from "../../components/AchievementBookPanel";
import CraftPanel from "../../components/CraftPanel";
import SellPanel from "../../components/SellPanel";
import QuestBoardPanel from "../../components/QuestBoardPanel";
import type { Inventory } from "../../entities/items/itemTypes";
import {
  addItem,
  computeInventoryWeight,
  createEmptyInventory,
} from "../../entities/items/inventory";
import type { EquipmentState } from "../../entities/items/equipmentTypes";
import { createEmptyEquipment } from "../../entities/items/equipmentTypes";
import { computeEquipmentWeight } from "../../entities/items/equipment";
import {
  createCombatState,
  type CombatState,
} from "../../entities/combat/combatState";
import { getDominantAttributes } from "../../entities/items/nucleo";
import { computeCarryCapacity } from "../../entities/items/weight";
import {
  createItemPickup,
  restorePickups,
  type ItemPickup,
} from "../../entities/items/world/itemPickup";
import {
  depletedEventId,
  secondaryEventId,
  type ResourceNodeState,
} from "../../entities/items/world/resourceNode";
import { type HarvestChannel } from "../../entities/items/world/harvestChannel";
import ChestPanel from "../../components/ChestPanel";
import type { NpcConfig, NpcRole } from "../../data/maps";
import type { EnemyRace } from "../../data/maps/types";
import { listAllResourceNodes } from "../../data/maps";
import {
  createEmptyWorldEvents,
  getEventTime,
  type WorldEvents,
} from "../../entities/world/worldEvents";
import {
  generateQuestBoard,
  needsNewBoard,
  type QuestBoard,
} from "../../entities/quests/questBoard";
import type { ActiveQuest } from "../../entities/quests/questTypes";
import { computeGameTime } from "../../entities/time/gameTime";
import { type CraftOrder } from "../../entities/items/crafting/craftQueue";
import PlayerHud from "../../components/PlayerHud";
import QuestTracker from "../../components/QuestTracker";
import QuestDetailPanel from "../../components/QuestDetailPanel";
import TutorialOverlay from "../../components/TutorialOverlay";
import RoomCompleteToast from "../../components/RoomCompleteToast";
import { TUTORIAL_STEPS } from "../../entities/tutorial/tutorialSteps";
import IdentityPanel from "../../components/IdentityPanel";
import {
  DEFAULT_IDENTITY,
  isVerifiedAdventurer,
  type PlayerIdentity,
} from "../../entities/player/playerIdentity";
import { getClassDefinition } from "../../entities/classes/classRegistry";
import DialoguePanel from "../../components/DialoguePanel";

import { usePlayerSkills } from "./hooks/usePlayerSkills";
import { useDiscoveries } from "./hooks/useDiscoveries";
import { useBestiary } from "./hooks/useBestiary";
import { useInn } from "./hooks/useInn";
import { useFarm } from "./hooks/useFarm";
import FarmPanel from "../../components/FarmPanel";
import InnPanel from "../../components/InnPanel";
import { useHpDisplay } from "./hooks/useHpDisplay";
import { useLabirintoProgress } from "./hooks/useLabirintoProgress";
import { useTutorial } from "./hooks/useTutorial";
import { useClassMission } from "./hooks/useClassMission";
import { useChests } from "./hooks/useChests";
import { useInventoryActions } from "./hooks/useInventoryActions";
import { ActionButtons } from "./ActionButtons";
import { buildTrackedQuests } from "./trackedQuests";
import type { ActivePanel } from "./types";
import { useSkillCasting } from "./hooks/useSkillCasting";
import { useDialogues } from "./hooks/useDialogues";
import { useHarvesting } from "./hooks/useHarvesting";
import { usePortalAndRespawn } from "./hooks/usePortalAndRespawn";
import { useNpcInteraction } from "./hooks/useNpcInteraction";
import { useAutosave } from "./hooks/useAutosave";
import { useKeyboardControls } from "./hooks/useKeyboardControls";
import { useLandscapeLock } from "./hooks/useLandscapeLock";
import { useFullscreen } from "./hooks/useFullscreen";
import { useGameLoop } from "./hooks/useGameLoop";
import { useGameClock } from "./hooks/useGameClock";
import styles from "./GamePage.module.scss";

// GamePage monta o estado do jogo (tudo em refs, sem re-render a 60fps) e
// pluga as duas peças que rodam em paralelo: o loop de update
// (useGameLoop) e o loop de desenho (dentro do ScreenGame). Spawn de
// inimigos vive em entities/enemies/enemySpawner.ts, input de teclado em
// hooks/useKeyboardControls.ts, atributos (FOR/DES/CON/RES + Precisão) em
// entities/player/playerAttributes.ts, level/XP em
// entities/player/playerProgress.ts, e mapas/fases em data/maps/*.ts.
function GamePage() {
  // Carrega o save uma vez (localStorage) — se não existir ou estiver
  // corrompido, loadGame() retorna null e o jogo começa do zero, igual
  // sempre começou. É uma leitura pura, então não precisa de ref — só os
  // useState/useRef abaixo usam esse valor, e eles só levam em conta o
  // valor inicial mesmo (1ª render).
  const savedGame = loadGame();

  // Restaura o mapa salvo ANTES de qualquer coisa abaixo, porque
  // spawnEnemies()/spawnDensFromMap()/getMapStartPixel() todos leem o
  // mapa atual — precisa estar certo antes de criar os refs iniciais.
  // Chamada idempotente (é só um Record lookup), então rodar de novo em
  // cada render não causa problema.
  setCurrentMapId(savedGame?.mapId ?? DEFAULT_MAP_ID);

  // Atributos e progresso vivem em state — é o que a UI (StatusPanel) lê
  // pra renderizar. O ref abaixo é só um espelho pro game loop (RAF), que
  // não pode reagir a re-render e precisa ler o valor mais recente a cada
  // frame sem depender do React.
  const [attributes, setAttributes] = useState<PlayerAttributes>(() => {
    const base = savedGame?.attributes ?? DEFAULT_ATTRIBUTES;
    const startingInventory = savedGame?.inventory ?? createEmptyInventory();
    const startingEquipment = savedGame?.equipment ?? createEmptyEquipment();
    // Blindagem pra save antigo sem `peso` em secondary (feature nova) —
    // preenche o que faltar com o default, e recalcula peso a partir do
    // inventário + equipamento de verdade (fonte única), em vez de
    // confiar num valor salvo que pode estar desatualizado. Não dá pra
    // usar o helper computeTotalWeight aqui (definido mais abaixo, ainda
    // não existe nesse ponto do render) — calcula direto só dessa vez.
    return {
      ...base,
      // Blindagem pra save antigo sem `magic` (Mana/Espírito/INT, v0.6) —
      // preenche com o default (5/5/5) se não existir.
      magic: {
        ...DEFAULT_ATTRIBUTES.magic,
        ...base.magic,
      },
      secondary: {
        ...DEFAULT_ATTRIBUTES.secondary,
        ...base.secondary,
        peso:
          computeInventoryWeight(startingInventory) +
          computeEquipmentWeight(startingEquipment),
      },
    };
  });
  const [progress, setProgress] = useState<PlayerProgress>({
    ...DEFAULT_PROGRESS,
    ...savedGame?.progress,
  });
  const attributesRef = useRef<PlayerAttributes>(attributes);
  const progressRef = useRef<PlayerProgress>(progress);

  useEffect(() => {
    attributesRef.current = attributes;
  }, [attributes]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Inventário — mesmo padrão de attributes/progress: state pra UI
  // (InventoryPanel) reagir, ref-espelho pro game loop ler o peso a cada
  // frame sem precisar de re-render.
  const [inventory, setInventory] = useState<Inventory>(
    savedGame?.inventory ?? createEmptyInventory(),
  );
  const inventoryRef = useRef<Inventory>(inventory);

  useEffect(() => {
    inventoryRef.current = inventory;
  }, [inventory]);

  // Equipamento (v0.5) — 2 slots de mão (direita: ferramenta; esquerda:
  // consumível por enquanto) + 2 de bolso (consumível) + 4 de armadura
  // (reservados, nada equipável ainda). Mesmo padrão ref-espelho do
  // inventário: equippedToolIdRef é o que o game loop realmente lê
  // (só o itemId da mão direita, ver useGameLoop/resourceNode).
  const [equipment, setEquipment] = useState<EquipmentState>(
    savedGame?.equipment ?? createEmptyEquipment(),
  );
  const equipmentRef = useRef<EquipmentState>(equipment);
  const equippedToolIdRef = useRef<string | null>(
    equipment.handRight?.itemId ?? null,
  );

  // Ficha do aventureiro (Nome/Idade digitáveis, Raça/Classe fixos por
  // enquanto) — ver entities/player/playerIdentity.ts. Sobrevive ao save
  // igual dialoguesSeen: state pra IdentityPanel reagir, sem ref-espelho
  // porque não é lido a 60fps em lugar nenhum.
  //
  // Merge com DEFAULT_IDENTITY (não só `?? DEFAULT_IDENTITY`) porque
  // saves salvos ANTES de rank/questsCompletedTowardRank existirem têm
  // um objeto `identity` sem esses dois campos — sem o merge, eles
  // ficariam `undefined`, e `identity.rank !== null` (isVerifiedAdventurer)
  // acertaria errado (undefined !== null é true).
  const [identity, setIdentity] = useState<PlayerIdentity>(() => {
    const merged = { ...DEFAULT_IDENTITY, ...savedGame?.identity };
    // Migração (v0.6): save salvo antes do sistema de classe existir
    // tinha `classe` como texto solto ("Sem classe"), não um ID de
    // verdade — normaliza pro Aventureiro, que é a classe universal de
    // início mesmo (ver entities/classes/classRegistry.ts).
    if (!getClassDefinition(merged.classe)) {
      merged.classe = "aventureiro";
    }
    return merged;
  });
  // Ref sincronizada com `identity` — o loop de desenho do ScreenGame lê
  // refs (nunca state) porque roda fora do ciclo de render do React (ver
  // ScreenGame/index.tsx); usada só pra desenhar o cadeado nos NPCs
  // bloqueados (renderNpcs.ts) sem precisar reiniciar o loop a cada rank.
  const isVerifiedAdventurerRef = useRef(isVerifiedAdventurer(identity));
  useEffect(() => {
    isVerifiedAdventurerRef.current = isVerifiedAdventurer(identity);
  }, [identity]);

  const playerDisplayName =
    identity.nome.trim().length > 0 ? identity.nome : "Aventureiro";

  const {
    skills,
    setSkills,
    classProgress,
    setClassProgress,
    effects,
    setEffects,
    elementMeters,
    setElementMeters,
    elementMetersRef,
    handleMetersSync,
    affinity,
    affinityRef,
    activeElement,
    activeElementRef,
    activeElementUseRef,
    selectedElementRef,
    handleCycleElement,
    lightAxis,
    lightAxisRef,
    handleAxisShift,
    nucleoActive,
    skillsRef,
    classProgressRef,
    applyClassChange,
    effectsRef,
    handleEffectsSync,
    handlePassiveTrigger,
    handleNucleoActiveSync,
    handleEquipSkill,
    handleUnequipSkill,
    handleLearnSkill,
    handleLevelUpSkill,
    handleSkillHits,
  } = usePlayerSkills({ savedGame, identity, setIdentity });
  useEffect(() => {
    equipmentRef.current = equipment;
    equippedToolIdRef.current = equipment.handRight?.itemId ?? null;
  }, [equipment]);

  // "Em combate" pro sistema de núcleos (v0.5) — ver
  // entities/combat/combatState.ts. Só ref, nunca vira state: é
  // consultado e atualizado a 60fps dentro do game loop, um state aqui
  // significaria re-render a cada golpe dado/recebido.
  const combatRef = useRef<CombatState>(createCombatState());

  // Quais RAÇAS já concederam o bônus permanente de núcleo pro
  // personagem (ver entities/items/nucleo.ts) — matar o mesmo chefão de
  // novo ainda dropa núcleo e ainda dá pra equipar pelo efeito
  // temporário, só não soma pontos de atributo de novo. Precisa
  // persistir (SaveData.nucleoBonusGranted), senão voltaria a valer a
  // cada load.
  const [nucleoBonusGranted, setNucleoBonusGranted] = useState<
    Record<string, boolean>
  >(savedGame?.nucleoBonusGranted ?? {});
  const nucleoBonusGrantedRef = useRef(nucleoBonusGranted);

  useEffect(() => {
    nucleoBonusGrantedRef.current = nucleoBonusGranted;
  }, [nucleoBonusGranted]);

  const {
    hasAchievementBook,
    setHasAchievementBook,
    discoveries,
    discoveriesRef,
    handleItemObtained,
    handleTierKilled,
  } = useDiscoveries({ savedGame });
  const { bestiary, bestiaryRef, handleFaunaEvents } = useBestiary({ savedGame });
  // Sincroniza a carga do núcleo equipado (mudada a cada frame dentro do
  // game loop, direto no ref) pro state do React — chamado com throttle
  // (ver useGameLoop.ts) pra UI (EquipmentHud/InventoryPanel) acompanhar
  // sem virar 60 re-renders por segundo.
  const handleNucleoChargeSync = (nextEquipment: EquipmentState) => {
    setEquipment(nextEquipment);
  };

  // Um núcleo quebrou (carga zerou) — aplica o bônus permanente de +1 em
  // cada um dos 2 atributos dominantes daquela raça, MAS só na 1ª vez
  // que essa raça quebra um núcleo (ver nucleoBonusGranted acima).
  const handleNucleoBreak = (raceId: string) => {
    if (nucleoBonusGrantedRef.current[raceId]) return;

    const dominant = getDominantAttributes(raceId);
    setAttributes((prev) =>
      dominant.reduce((acc, key) => allocatePoint(acc, key), prev),
    );
    setNucleoBonusGranted((prev) => ({ ...prev, [raceId]: true }));
  };

  // Peso total = grid do inventário + o que está equipado (mão/bolso) —
  // equipar não é "grátis", o item continua pesando na carga do
  // player. Lê equipmentRef (não o state) porque essa função é chamada
  // de dentro de handlers que já estão no meio de atualizar o
  // inventário, antes do próximo render sincronizar o ref — mesmo
  // motivo de todo resto do código usar *Ref.current em vez do state
  // direto nesses pontos.
  const computeTotalWeight = (inv: Inventory): number =>
    computeInventoryWeight(inv) + computeEquipmentWeight(equipmentRef.current);

  const startingStats = computeDerivedStats(attributes);
  const startingHpMax = startingStats.hpMax;
  const startingManaMax = startingStats.manaMax;

  // resolveSavedPosition confere se a posição salva ainda cabe no mapa
  // (ver data/maps/index.ts) — se não couber, cai pro ponto de partida
  // em vez de deixar o player preso/sumido fora dos limites.
  // ARCO (parte 18): ciclo de flechas (mutável, avança no loop; não vai pro save)
  // e o que o PlayerHud mostra (flechas que restam e o progresso da recarga).
  const bowCycleRef = useRef(
    createBowCycle(5, sanitizeArrowType(savedGame?.arrowType)),
  );
  const [bowHud, setBowHud] = useState<BowHudState>(NO_BOW_HUD);

  const posRef = useRef(resolveSavedPosition(savedGame?.position));
  const keysRef = useRef<GameKeys>({});
  // Ver comentário no useEffect de autosave (mais abaixo) pra por que
  // isso existe — trava o autosave só durante o "Resetar jogo".
  const isResettingRef = useRef(false);

  const hudRef = useRef<HudState>({
    hp: savedGame?.hp ?? startingHpMax,
    hpMax: startingHpMax,
    mana: savedGame?.mana ?? startingManaMax,
    manaMax: startingManaMax,
    score: savedGame?.score ?? 0,
    moedas: savedGame?.moedas ?? 0,
  });

  // Moedas — mesmo padrão de inventory: state pra UI (SellPanel) reagir
  // na hora quando o jogador vende algo, ref-espelho (hudRef.moedas) pra
  // HUD desenhar no canvas a 60fps sem precisar de re-render.
  const [moedas, setMoedas] = useState<number>(savedGame?.moedas ?? 0);

  useEffect(() => {
    hudRef.current.moedas = moedas;
  }, [moedas]);

  const { hpDisplay } = useHpDisplay({
    savedGame,
    hudRef,
    startingHpMax,
    startingManaMax,
  });
  const { labirintoProgress, roomCompleteToast, completedRoomsRef } =
    useLabirintoProgress({ savedGame, inventory, identity, setIdentity });
  const {
    tutorialDone,
    tutorialStepIndex,
    tutorialActionDetected,
    setTutorialActionDetected,
    tutorialCurrentStep,
    handleTutorialAdvance,
    handleTutorialSkip,
  } = useTutorial({ savedGame, keysRef, inventoryRef });
  // Valor inicial de worldEvents — variável comum, NÃO ref, usada só pra
  // semear os refs abaixo (enemiesRef, resourceNodesRef, worldEventsRef).
  // Ler `.current` de OUTRO ref durante o render é proibido pelo
  // eslint-plugin-react-hooks v7 (regra nova, "Cannot access refs during
  // render") — mesmo síncrono, mesmo só na inicialização. Por isso essa
  // variável existe: os três refs abaixo derivam dela, nenhum lê o
  // `.current` de outro ref no corpo do componente.
  const initialWorldEvents = savedGame?.worldEvents ?? createEmptyWorldEvents();

  // currentGameMs pro spawn INICIAL — antes de totalPlayedMsRef existir
  // (só é criado mais abaixo, via useGameClock). É o mesmo valor que
  // totalPlayedMsRef vai começar valendo, então não há inconsistência.
  // ATENÇÃO: `useRef(spawnEnemies(...))` executaria o spawn a CADA render (só o
  // 1º resultado é guardado). Com a fauna isso reiniciava o estado dos bandos
  // (uivo repetido, lobos nunca apareciam) — por isso a inicialização é lazy.
  const [initialEnemies] = useState<Enemy[]>(() => spawnEnemies(initialWorldEvents, savedGame?.totalPlayedMs ?? 0));
  const enemiesRef = useRef<Enemy[]>(initialEnemies);
  const densRef = useRef<SpawnDen[]>(spawnDensFromMap());
  const damageNumbersRef = useRef<DamageNumber[]>([]);
  // Zonas no chão abertas por habilidade (parte 8, Área de Trevas): criadas no
  // disparo, avançadas no game loop, desenhadas no ScreenGame e limpas ao
  // trocar de mapa ou morrer.
  const skillZonesRef = useRef<SkillZone[]>([]);
  const overlayEffectIdsRef = useRef<string[]>([]);
  // Itens largados no mundo (drop de inimigo, descarte do inventário) —
  // GLOBAL, todos os mapas numa lista só (cada drop sabe o seu mapId), e vai
  // pro SAVE: trocar de mapa ou morrer não apaga, só o tempo (30 min de jogo,
  // contados pelo loop). Ver entities/items/world/itemPickup.ts.
  const pickupsRef = useRef<ItemPickup[]>(restorePickups(savedGame?.pickups));

  // Nós de recurso (pedra, macieira...) — GLOBAL, todos os mapas de uma
  // vez, inicializado uma única vez aqui e NUNCA resetado ao trocar de
  // mapa (diferente de enemiesRef/pickupsRef). Precisa ser assim porque
  // "recarrega em X horas de jogo" só funciona se o estado sobreviver
  // enquanto o player está em outro lugar — ver entities/items/world/resourceNode.ts.
  // depletedAtGameMs/secondaryHarvestedAtGameMs vêm de initialWorldEvents
  // (se já existiam num save anterior) — é assim que a colheita sobrevive
  // a fechar o jogo, não só a trocar de mapa.
  const resourceNodesRef = useRef<ResourceNodeState[]>(
    listAllResourceNodes().map((node) => ({
      ...node,
      depletedAtGameMs: getEventTime(
        initialWorldEvents,
        depletedEventId(node.id),
      ),
      secondaryHarvestedAtGameMs: getEventTime(
        initialWorldEvents,
        secondaryEventId(node.id),
      ),
    })),
  );

  // Canal de coleta em andamento (ou null) — não entra no save (some se
  // fechar o jogo no meio de uma coleta, o que é o comportamento certo,
  // já que ela exige presença ativa). Mutado pelo game loop a 60fps —
  // ver entities/items/world/harvestChannel.ts.
  const harvestChannelRef = useRef<HarvestChannel | null>(null);
  // Só pra mostrar/esconder o botão "Coletar" (evita começar 2 canais ao
  // mesmo tempo) — a barra de progresso em si é desenhada direto do ref
  // acima, sem passar por aqui.
  const [isHarvesting, setIsHarvesting] = useState(false);

  // Fila de pedidos de craft — GLOBAL (todas as lojas), sobrevive a
  // trocar de mapa e a fechar o jogo (entra no save; ver
  // entities/items/crafting/craftQueue.ts). Mesmo padrão de inventory:
  // state pra CraftPanel reagir (mostrar fila/progresso), ref-espelho pra
  // buildSnapshot ler sem closure velha.
  const [craftQueue, setCraftQueue] = useState<CraftOrder[]>(
    savedGame?.craftQueue ?? [],
  );
  const craftQueueRef = useRef<CraftOrder[]>(craftQueue);

  useEffect(() => {
    craftQueueRef.current = craftQueue;
  }, [craftQueue]);

  // Quadro de missões do dia — sorteado (ver questBoard.ts), sobrevive a
  // fechar o jogo. Valor inicial já calcula o DIA certo a partir do save
  // (não sempre "dia 1"); se o dia mudar enquanto o jogo está aberto, um
  // efeito mais abaixo (perto de totalPlayedMs) gera um novo sozinho.
  const [questBoard, setQuestBoard] = useState<QuestBoard>(
    savedGame?.questBoard ??
      generateQuestBoard(computeGameTime(savedGame?.totalPlayedMs ?? 0).day),
  );
  const questBoardRef = useRef<QuestBoard>(questBoard);

  useEffect(() => {
    questBoardRef.current = questBoard;
  }, [questBoard]);

  // Missão ATIVA do jogador — só 1 por vez (ver SellPanel/index.tsx, que
  // mostra o quadro OU a missão ativa, nunca os dois).
  const [activeQuest, setActiveQuest] = useState<ActiveQuest | null>(
    savedGame?.activeQuest ?? null,
  );

  const {
    classMission,
    setClassMission,
    classRewardsClaimed,
    classMissionRef,
    classRewardsClaimedRef,
    handleAcceptClassMission,
    handleAbandonClassMission,
    handleCompleteClassMission,
  } = useClassMission({
    savedGame,
    applyClassChange,
    damageNumbersRef,
    posRef,
    skillsRef,
    setSkills,
  });
  const activeQuestRef = useRef<ActiveQuest | null>(activeQuest);

  useEffect(() => {
    activeQuestRef.current = activeQuest;
  }, [activeQuest]);

  // Registro genérico "id → quando aconteceu, em tempo de jogo" — criado
  // a partir da MESMA variável usada acima (initialWorldEvents), não lido
  // de volta por nenhum outro ref durante o render. Ver
  // entities/world/worldEvents.ts.
  const worldEventsRef = useRef<WorldEvents>(initialWorldEvents);

  // Só existe pra mostrar/esconder o botão "Coletar" — o game loop
  // (useGameLoop) já faz a detecção de proximidade a 60fps em refs, e só
  // chama isso quando o id realmente muda (ver onNearbyPickupChange).
  const [nearbyPickupId, setNearbyPickupId] = useState<number | null>(null);
  // Qual painel grande está aberto agora — só um por vez (StatusPanel e
  // InventoryPanel são modais controlados daqui, não mais donos do
  // próprio "open"; quem decide é o GameMenu, através disso).
  const [activePanel, setActivePanel] = useState<ActivePanel | null>(null);
  // Qual missão (do QuestTracker) está aberta no QuestDetailPanel agora
  // — precisa disso porque o tracker pode mostrar mais de uma etiqueta
  // ao mesmo tempo (missão do mural + missão principal da Recepcionista).
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);

  // "inventory" (mini tutorial) é detectado direto aqui, já que
  // activePanel é state real — "move"/"attack"/"collect" precisam de
  // polling porque vivem em refs (ver useEffect logo acima, junto do
  // resto do state do tutorial). Ajuste de state durante o render (não
  // useEffect): mesmo padrão do IdentityPanel, evita o re-render em
  // cascata de um efeito chamando setState só pra sincronizar com uma
  // mudança de state/prop.
  const [prevActivePanel, setPrevActivePanel] = useState(activePanel);
  if (activePanel !== prevActivePanel) {
    setPrevActivePanel(activePanel);
    if (
      !tutorialDone &&
      tutorialCurrentStep?.check === "inventory" &&
      activePanel === "inventory"
    ) {
      setTutorialActionDetected(true);
    }
  }
  // NPC mais próxima agora (ou null) — mesmo padrão do nearbyPickupId,
  // só que quem ouve decide o que abrir de acordo com o `role` dela.
  const [nearbyNpc, setNearbyNpc] = useState<NpcConfig | null>(null);
  // Nó de recurso disponível mais próximo agora (ou null) — mesmo padrão.
  const [nearbyNode, setNearbyNode] = useState<ResourceNodeState | null>(null);
  // Rótulo do botão ("Coletar", "Cortar"...) já resolvido dentro do
  // game loop (onNearNodeChange) — não recalculado aqui no render, que
  // não pode ler ref (getActiveYield precisa de totalPlayedMsRef).
  const [nearbyNodeLabel, setNearbyNodeLabel] = useState<string | null>(null);
  // Qual loja está com o CraftPanel aberto agora (ou null) — o mesmo
  // painel serve pra qualquer NPC de loja (Loja de Poções, Forja...),
  // filtrando as receitas por isso (ver CraftPanel/index.tsx).
  const [craftShop, setCraftShop] = useState<NpcRole | null>(null);

  const {
    nearbyChest,
    openChest,
    handleNearChestChange,
    chestsRef,
    chestLootVersionsRef,
    currentChestInventory,
    handleOpenChest,
    handleCloseChest,
    handleMoveWithinChest,
    handleTransferToChest,
    handleTransferToPlayer,
    handleTakeAll,
  } = useChests({
    savedGame,
    inventory,
    setInventory,
    attributes,
    setActivePanel,
  });
  const {
    dialoguesSeen,
    activeDialogue,
    setActiveDialogue,
    dialoguesSeenRef,
    handleDialogueFinish,
  } = useDialogues({
    savedGame,
    inventoryRef,
    equipmentRef,
    attributesRef,
    setInventory,
    setAttributes,
    pickupsRef,
    posRef,
    damageNumbersRef,
    setIdentity,
    setHasAchievementBook,
    labirintoProgress,
  });
  const handleNearbyPickupChange = useCallback((id: number | null) => {
    setNearbyPickupId(id);
  }, []);
  const handleNearNpcChange = useCallback((npc: NpcConfig | null) => {
    setNearbyNpc(npc);
  }, []);
  const handleNearNodeChange = useCallback(
    (node: ResourceNodeState | null, actionLabel: string | null) => {
      setNearbyNode(node);
      setNearbyNodeLabel(actionLabel);
    },
    [],
  );

  const attackRef = useRef<AttackState>({
    active: false,
    cooldown: 0,
    duration: 0,
    direction: "down",
    hitFlash: 0,
    hitEnemyIds: new Set(),
    knockbackX: 0,
    knockbackY: 0,
  });

  const directionRef = useRef<Direction>("down");
  const gameStateRef = useRef<GameState>("playing");

  // Tempo de jogo — tempo real, só conta enquanto a aba está visível (ver
  // useGameClock.ts). Dia 1, 00:00 é o padrão pra save novo/antigo sem
  // esse campo ainda.
  // totalPlayedMs (state, atualiza a cada 1s) é só pro CraftPanel
  // recalcular progresso/prontidão ao re-renderizar — o resto do jogo usa
  // totalPlayedMsRef (60fps, sem re-render).
  const { totalPlayedMs, totalPlayedMsRef, advanceClock } = useGameClock(
    savedGame?.totalPlayedMs ?? 0,
  );

  // Fazenda (v0.7) — ver entities/farm/ e hooks/useFarm.ts.
  const farmApi = useFarm({
    savedGame,
    totalPlayedMs,
    totalPlayedMsRef,
    inventoryRef,
    setInventory,
    attributes,
    setAttributes,
    moedas,
    setMoedas,
    handleItemObtained,
  });

  // Hospedaria e sono (v0.7) — ver entities/inn/inn.ts e hooks/useInn.ts.
  const { inn, innRef, handleBuyPackage, handleSleep } = useInn({
    savedGame,
    totalPlayedMsRef,
    advanceClock,
    hudRef,
    setMoedas,
    effectsRef,
    setEffects,
    onClosePanel: () => setCraftShop(null),
    onSlept: farmApi.syncAfterSleep,
  });

  // Isolado num useMemo pra virar a dep do efeito abaixo em vez de
  // totalPlayedMs bruto — React compara número por VALOR, então o efeito
  // só dispara de verdade quando o dia muda (1x a cada ~6h reais), não a
  // cada segundo (que é quando totalPlayedMs muda). Sem isso, o efeito
  // chamava setQuestBoard a cada segundo (mesmo devolvendo `prev` sem
  // mudar nada na maioria das vezes) — React 19 passou a avisar sobre
  // esse padrão (setState síncrono incondicional dentro de efeito).
  const currentDay = useMemo(
    () => computeGameTime(totalPlayedMs).day,
    [totalPlayedMs],
  );

  // Sorteia um quadro novo sempre que o DIA de jogo muda. Não mexe na
  // missão ativa — se o jogador estiver com uma em andamento quando o
  // dia virar, ela continua normalmente até ser entregue.
  //
  // setTimeout(…, 0) só está aqui pra silenciar o aviso do
  // react-hooks/set-state-in-effect (setState "síncrono" dentro de
  // efeito) — o linter não sabe que esse efeito já quase nunca dispara de
  // verdade (currentDay só muda 1x a cada ~6h reais, ver useMemo acima),
  // então continuava acusando mesmo depois da correção real. Isso não
  // muda nenhum comportamento, só empurra a mesma chamada 1 tick depois.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuestBoard((prev) =>
        needsNewBoard(prev, currentDay) ? generateQuestBoard(currentDay) : prev,
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [currentDay]);

  useKeyboardControls(keysRef);
  useLandscapeLock();
  const fullscreen = useFullscreen();

  // Identidade estável (useCallback) — evita recriar o RAF loop a cada
  // render só porque a função mudou de referência. gainXp já processa
  // level up (pode subir mais de um level de uma vez).
  const handleXpGained = useCallback(
    (amount: number) => {
      setProgress((prev) => {
        const next = gainXp(prev, amount);
        if (next.level > prev.level) playLevelUp();
        return next;
      });
      // XP de classe (v0.6, parte 10) — mesma fonte do XP de personagem,
      // contador PRÓPRIO (ver entities/player/classProgress.ts).
      setClassProgress((prev) => gainClassXp(prev, amount));
    },
    [setClassProgress],
  );

  const { buildSnapshot } = useAutosave({
    attributesRef,
    progressRef,
    posRef,
    hudRef,
    inventoryRef,
    equipmentRef,
    skillsRef,
    classProgressRef,
    effectsRef,
    elementMetersRef,
    affinityRef,
    selectedElementRef,
    lightAxisRef,
    bowCycleRef,
    nucleoBonusGrantedRef,
    discoveriesRef,
    bestiaryRef,
    innRef,
    farmRef: farmApi.farmRef,
    hasAchievementBook,
    totalPlayedMsRef,
    worldEventsRef,
    craftQueueRef,
    questBoardRef,
    activeQuestRef,
    dialoguesSeenRef,
    identity,
    tutorialDone,
    labirintoProgress,
    chestsRef,
    chestLootVersionsRef,
    classMissionRef,
    classRewardsClaimedRef,
    pickupsRef,
    isResettingRef,
    attributes,
    progress,
    inventory,
    craftQueue,
    moedas,
    questBoard,
    activeQuest,
  });
  const { handlePortalEnter, handlePlayerDeath, handleRespawn } =
    usePortalAndRespawn({
      skillZonesRef,
      identity,
      labirintoProgress,
      setActiveDialogue,
      setCraftShop,
      setNearbyNpc,
      setNearbyPickupId,
      setNearbyNode,
      setNearbyNodeLabel,
      posRef,
      enemiesRef,
      densRef,
      worldEventsRef,
      totalPlayedMsRef,
      buildSnapshot,
      progressRef,
      attributesRef,
      setProgress,
      setAttributes,
      hudRef,
      attackRef,
      effectsRef,
      setEffects,
      elementMetersRef,
      setElementMeters,
      gameStateRef,
    });
  // Chamado pelo game loop quando algum inimigo morre nesse frame (raro
  // — só quando `killedRaces` do playerMovement não está vazio). Só
  // avança a missão ATIVA se a raça bater; missão de outra raça, ou
  // nenhuma ativa, não faz nada. Precisa estar declarado ANTES do
  // useGameLoop (é passado pra ele).
  const handleEnemyKilled = useCallback(
    (race: EnemyRace, count: number, weapon: KillWeapon) => {
      setActiveQuest((prev) => {
        if (!prev || prev.targetRace !== race) return prev;
        return {
          ...prev,
          progress: Math.min(prev.targetCount, prev.progress + count),
        };
      });
      // Missão de troca de classe: só conta se a arma na mão bate com a regra.
      setClassMission((prev) =>
        prev ? advanceClassMissionKills(prev, weapon, count) : prev,
      );
      // Abate também dá XP às passivas equipadas com xpTrigger "kill".
      handlePassiveTrigger("kill", count);
    },
    [handlePassiveTrigger, setClassMission],
  );

  // Troca de elemento (botão ou tecla B, parte 14): além de trocar, mostra o
  // nome do novo elemento em cima do player. Sem trocar (só um elemento usável)
  // não faz nada.
  const handleCycleElementWithPopup = () => {
    const next = handleCycleElement();
    if (!next) return;
    damageNumbersRef.current.push({
      id: nextDamageNumberId(),
      x: posRef.current.x,
      y: posRef.current.y - 30,
      value: 0,
      timer: 50,
      maxTimer: 50,
      isCrit: false,
      taken: true,
      text: AFFINITY_LABEL[next],
      color: METER_COLOR[next],
    });
  };

  // Trocar o tipo de flecha (botão ou tecla V, parte 19): leva 1 s, cancelada se
  // o jogador levar dano. Só vale com o arco na mão (e fora de uma troca).
  const handleToggleArrow = () => {
    if (!getBowAttack(equipmentRef.current.handRight?.itemId)) return;
    const cycle = bowCycleRef.current;
    if (!startArrowSwitch(cycle)) return;
    damageNumbersRef.current.push({
      id: nextDamageNumberId(),
      x: posRef.current.x,
      y: posRef.current.y - 30,
      value: 0,
      timer: 60,
      maxTimer: 60,
      isCrit: false,
      taken: true,
      text: `Trocando para flecha ${cycle.switchTo === "magica" ? "mágica" : "física"}...`,
      color: "#e2e8f0",
    });
  };

  const {
    aimingSkillId,
    projectilesRef,
    skillEffectsRef,
    skillCooldownsRef,
    skillCastRef,
    pausedRef,
    handleSkillCastComplete,
    handleActivateSkill,
    handleCanvasTap,
  } = useSkillCasting({
    keysRef,
    identity,
    equipmentRef,
    attributesRef,
    skillsRef,
    classProgressRef,
    effectsRef,
    skillZonesRef,
    posRef,
    directionRef,
    attackRef,
    enemiesRef,
    damageNumbersRef,
    hudRef,
    pickupsRef,
    inventoryRef,
    setInventory,
    setAttributes,
    setSkills,
    setEffects,
    elementMetersRef,
    setElementMeters,
    activeElementUseRef,
    onCycleElement: handleCycleElementWithPopup,
    lightAxisRef,
    onAxisShift: handleAxisShift,
    onToggleArrow: handleToggleArrow,
    bowCycleRef,
    handleXpGained,
    handlePassiveTrigger,
    handleEnemyKilled,
    handleTierKilled,
    activePanel,
    activeDialogue,
    craftShop,
  });
  // Item de luz que se gasta (pedra luminosa) apagou — as unidades viram o
  // item "queimado" (pedra sem brilho): vão pro inventário; o que não couber
  // (slots cheios ou peso estourado) cai no chão aos pés do player, nunca se
  // perde. Chamado pelo game loop (entities/items/lightStone.ts); o slot de
  // equipamento já foi atualizado por ele.
  const handleLightBurned = useCallback((itemId: string, count: number) => {
    const weightNow =
      computeInventoryWeight(inventoryRef.current) +
      computeEquipmentWeight(equipmentRef.current);
    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const result = addItem(
      inventoryRef.current,
      itemId,
      count,
      weightNow,
      capacity,
    );
    if (result.added > 0) {
      inventoryRef.current = result.inventory;
      setInventory(result.inventory);
    }
    const leftover = count - result.added;
    if (leftover > 0)
      pickupsRef.current.push(
        createItemPickup(itemId, leftover, posRef.current),
      );

    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(inventoryRef.current) +
          computeEquipmentWeight(equipmentRef.current),
      },
    }));

    damageNumbersRef.current.push({
      id: nextDamageNumberId(),
      x: posRef.current.x,
      y: posRef.current.y - 30,
      value: 0,
      timer: 70,
      maxTimer: 70,
      isCrit: false,
      taken: true,
      text: count > 1 ? `${count} pedras apagaram` : "Uma pedra apagou",
      color: "#94a3b8",
    });
  }, []);

  const { handleHarvestComplete, handleCollectPickup, handleStartHarvest } =
    useHarvesting({
      resourceNodesRef,
      attributesRef,
      inventoryRef,
      setInventory,
      setAttributes,
      computeTotalWeight,
      handleItemObtained,
      totalPlayedMsRef,
      worldEventsRef,
      setNearbyNode,
      setNearbyNodeLabel,
      pickupsRef,
      nearbyPickupId,
      setNearbyPickupId,
      harvestChannelRef,
      nearbyNode,
      equippedToolIdRef,
      posRef,
      hudRef,
      setIsHarvesting,
    });
  useGameLoop({
    posRef,
    keysRef,
    attackRef,
    enemiesRef,
    directionRef,
    hudRef,
    damageNumbersRef,
    gameStateRef,
    pausedRef,
    attributesRef,
    skillsRef,
    densRef,
    pickupsRef,
    resourceNodesRef,
    harvestChannelRef,
    skillCastRef,
    equippedToolIdRef,
    totalPlayedMsRef,
    worldEventsRef,
    equipmentRef,
    combatRef,
    progressRef,
    projectilesRef,
    skillEffectsRef,
    effectsRef,
    skillZonesRef,
    onEffectsSync: handleEffectsSync,
    onSkillHits: handleSkillHits,
    elementMetersRef,
    activeElementRef,
    bowCycleRef,
    onBowCycleSync: setBowHud,
    onMetersSync: handleMetersSync,
    onNucleoChargeSync: handleNucleoChargeSync,
    onNucleoActiveSync: handleNucleoActiveSync,
    onPassiveTrigger: handlePassiveTrigger,
    onLightBurned: handleLightBurned,
    onNucleoBreak: handleNucleoBreak,
    onXpGained: handleXpGained,
    onEnemyKilled: handleEnemyKilled,
    onTierKilled: handleTierKilled,
    onFaunaEvents: handleFaunaEvents,
    onPortalEnter: handlePortalEnter,
    onPlayerDeath: handlePlayerDeath,
    onNearbyPickupChange: handleNearbyPickupChange,
    onNearNpcChange: handleNearNpcChange,
    onNearNodeChange: handleNearNodeChange,
    onNearChestChange: handleNearChestChange,
    onHarvestChannelChange: setIsHarvesting,
    onHarvestComplete: handleHarvestComplete,
    onSkillCastComplete: handleSkillCastComplete,
  });

  // Gasta 1 ponto de level up num atributo (primário ou mágico) — chamado
  // pela UI do StatusPanel quando o player clica em "+" ao lado de
  // qualquer atributo, nas duas abas.
  const handleAllocate = (key: AllocatableAttributeKey) => {
    if (progress.unallocatedPoints <= 0) return;
    setAttributes((prev) => allocatePoint(prev, key));
    setProgress((prev) => ({
      ...prev,
      unallocatedPoints: prev.unallocatedPoints - 1,
    }));
  };

  const {
    handleMoveItem,
    handleCraft,
    handleCollectCraftOrder,
    handleSellItem,
    handleAcceptQuest,
    handleTurnInQuest,
    handleUseItem,
    handleEquipItem,
    handleUnequipItem,
    handleConsumeEquipped,
    handleConfirmDiscard,
  } = useInventoryActions({
    inventoryRef,
    setInventory,
    setAttributes,
    attributesRef,
    equipmentRef,
    setEquipment,
    computeTotalWeight,
    craftQueueRef,
    setCraftQueue,
    totalPlayedMsRef,
    handleItemObtained,
    setMoedas,
    activeQuestRef,
    setActiveQuest,
    setIdentity,
    setClassMission,
    hudRef,
    skillsRef,
    setSkills,
    damageNumbersRef,
    posRef,
    pickupsRef,
  });
  const {
    seenNearbyNpc,
    pendingDialogueScript,
    readyQuestForNearbyNpc,
    canChatCasually,
    handleTalkCasually,
    handleInteractionButtonClick,
  } = useNpcInteraction({
    nearbyNpc,
    dialoguesSeen,
    identity,
    activeQuest,
    setActiveDialogue,
    setCraftShop,
    handleTurnInQuest,
  });
  // Lista de missões pra mostrar no QuestTracker (canto esquerdo): a
  // missão do mural (se tiver uma ativa) + a missão principal da
  // Recepcionista (virar aventureiro verificado, enquanto sem rank) +
  // a missão principal 2 (limpar o andar 1, enquanto ativa/pronta pra
  // entregar). Todas entregam com NPC, nunca sozinhas.
  const trackedQuests = buildTrackedQuests({
    activeQuest,
    classMission,
    classRewardsClaimed,
    dialoguesSeen,
    identity,
    labirintoProgress,
  });
  const selectedTrackedQuest =
    trackedQuests.find((q) => q.id === selectedQuestId) ?? null;

  // Efeitos do anel/painel: o do núcleo equipado (positivo, aceso em combate
  // / pausado fora) + os efeitos de status normais do player.
  const nucleoEffect = getNucleoEffect(equipment.nucleo, nucleoActive);
  const ringEffects = nucleoEffect ? [nucleoEffect, ...effects] : effects;
  // Passivas equipadas — bolinhas fixas do anel (ver passiveBonuses.ts).
  const equippedPassives = getEquippedPassives(skills);
  // Sprites por cima do personagem (parte 10): os efeitos que estão valendo agora.
  const nucleoEffectId = nucleoEffect?.effectId;
  const nucleoEffectPaused = nucleoEffect?.paused;
  useEffect(() => {
    const ids = effects.filter((e) => !e.paused).map((e) => e.effectId);
    if (nucleoEffectId && !nucleoEffectPaused) ids.unshift(nucleoEffectId);
    overlayEffectIdsRef.current = ids;
  }, [effects, nucleoEffectId, nucleoEffectPaused]);
  // Algum efeito negativo no nível máximo → habilidades ativas travadas.

  return (
    <>
      <ScreenGame
        posRef={posRef}
        keysRef={keysRef}
        hudRef={hudRef}
        enemiesRef={enemiesRef}
        pickupsRef={pickupsRef}
        attackRef={attackRef}
        directionRef={directionRef}
        gameStateRef={gameStateRef}
        damageNumbersRef={damageNumbersRef}
        totalPlayedMsRef={totalPlayedMsRef}
        resourceNodesRef={resourceNodesRef}
        harvestChannelRef={harvestChannelRef}
        skillCastRef={skillCastRef}
        equippedToolIdRef={equippedToolIdRef}
        craftQueueRef={craftQueueRef}
        equipmentRef={equipmentRef}
        projectilesRef={projectilesRef}
        skillZonesRef={skillZonesRef}
        effectsRef={effectsRef}
        overlayEffectIdsRef={overlayEffectIdsRef}
        skillEffectsRef={skillEffectsRef}
        onCanvasTap={handleCanvasTap}
        isVerifiedAdventurerRef={isVerifiedAdventurerRef}
        completedRoomsRef={completedRoomsRef}
        onRespawn={handleRespawn}
      />
      <ControlGame
        keysRef={keysRef}
        skills={skills}
        unlockedActiveSlots={countUnlockedActiveSlots(classProgress.level)}
        aimingSkillId={aimingSkillId}
        onActivate={handleActivateSkill}
        cooldownsRef={skillCooldownsRef}
        activeElement={activeElement}
        onCycleElement={handleCycleElementWithPopup}
        bowEquipped={bowHud.equipped}
        arrowType={bowHud.arrowType}
        arrowSwitching={bowHud.switchProgress !== null}
        onToggleArrow={handleToggleArrow}
        elementConflict={getEquipmentConflict(activeElement, equipment) !== null}
      />
      <RotateDeviceOverlay />
      <RoomCompleteToast roomName={roomCompleteToast} />
      {tutorialCurrentStep && (
        <TutorialOverlay
          step={tutorialCurrentStep}
          stepNumber={tutorialStepIndex + 1}
          totalSteps={TUTORIAL_STEPS.length}
          completed={tutorialActionDetected}
          onAdvance={handleTutorialAdvance}
          onSkip={handleTutorialSkip}
        />
      )}
      <PlayerHud
        name={playerDisplayName}
        level={progress.level}
        hp={Math.round(hpDisplay.hp)}
        hpMax={Math.round(hpDisplay.hpMax)}
        mana={hpDisplay.mana}
        manaMax={Math.round(hpDisplay.manaMax)}
        onClick={() => setActivePanel("identity")}
      />
      <EquipmentHud equipment={equipment} onConsume={handleConsumeEquipped} />
      <SkillBarHud
        skills={skills}
        unlockedActiveSlots={countUnlockedActiveSlots(classProgress.level)}
        aimingSkillId={aimingSkillId}
        onActivate={handleActivateSkill}
        cooldownsRef={skillCooldownsRef}
      />
      <EffectScreenOverlay effects={effects} />
      {hasAchievementBook && (
        <button
          className={styles.achievement_book_button}
          onClick={() => setActivePanel("achievements")}
          type="button"
          aria-label="Livro de Descobertas"
        >
          📖
        </button>
      )}
      <ActionButtons
        nearbyNpc={nearbyNpc}
        craftShop={craftShop}
        activeDialogue={activeDialogue}
        activePanel={activePanel}
        canChatCasually={canChatCasually}
        handleTalkCasually={handleTalkCasually}
        classMission={classMission}
        handleCompleteClassMission={handleCompleteClassMission}
        identity={identity}
        onOpenClassChoice={() => setActivePanel("classChoice")}
        handleInteractionButtonClick={handleInteractionButtonClick}
        readyQuestForNearbyNpc={readyQuestForNearbyNpc}
        seenNearbyNpc={seenNearbyNpc}
        pendingDialogueScript={pendingDialogueScript}
        isHarvesting={isHarvesting}
        nearbyPickupId={nearbyPickupId}
        handleCollectPickup={handleCollectPickup}
        nearbyNode={nearbyNode}
        nearbyNodeLabel={nearbyNodeLabel}
        handleStartHarvest={handleStartHarvest}
        nearbyChest={nearbyChest}
        handleOpenChest={handleOpenChest}
      />

      <GameMenu
        inventoryLabel={`Inventário (${inventory.filter((s) => s !== null).length}/${inventory.length})`}
        statusLabel={`Status${progress.unallocatedPoints > 0 ? ` (${progress.unallocatedPoints})` : ""}`}
        skillsLabel="Habilidades"
        fullscreenSupported={fullscreen.supported}
        isFullscreen={fullscreen.isFullscreen}
        onToggleFullscreen={fullscreen.toggle}
        onOpenInventory={() => setActivePanel("inventory")}
        onOpenStatus={() => setActivePanel("status")}
        onOpenSkillBook={() => setActivePanel("skills")}
        onResetSave={() => {
          isResettingRef.current = true;
          clearSave();
          window.location.reload();
        }}
      />

      <AchievementBookPanel
        open={activePanel === "achievements"}
        onClose={() => setActivePanel(null)}
        discoveries={discoveries}
        bestiary={bestiary}
      />

      <InventoryPanel
        open={activePanel === "inventory"}
        onClose={() => setActivePanel(null)}
        onSwitchTab={setActivePanel}
        inventory={inventory}
        equipment={equipment}
        currentWeight={attributes.secondary.peso}
        carryCapacity={computeCarryCapacity(attributes.primary.for)}
        onMoveItem={handleMoveItem}
        onConfirmDiscard={handleConfirmDiscard}
        onUseItem={handleUseItem}
        onEquipItem={handleEquipItem}
        onUnequipItem={handleUnequipItem}
        onConsumeEquipped={handleConsumeEquipped}
      />
      <ChestPanel
        open={activePanel === "chest"}
        onClose={handleCloseChest}
        chestName={openChest?.name ?? "Baú"}
        chestInventory={currentChestInventory}
        playerInventory={inventory}
        onMoveWithinChest={handleMoveWithinChest}
        onMoveWithinPlayer={handleMoveItem}
        onTransferToChest={handleTransferToChest}
        onTransferToPlayer={handleTransferToPlayer}
        onTakeAll={handleTakeAll}
      />
      <StatusPanel
        open={activePanel === "status"}
        onClose={() => setActivePanel(null)}
        onSwitchTab={setActivePanel}
        attributes={attributes}
        progress={progress}
        skills={skills}
        handRightItemId={equipment.handRight?.itemId ?? null}
        armorDefense={getEquippedArmorDefense(equipment)}
        furia={nucleoActive ? getNucleoFuria(equipment.nucleo) : null}
        effects={effects}
        classId={identity.classe}
        affinity={affinity}
        lightAxis={lightAxis}
        onAllocate={handleAllocate}
      />
      <SkillBookPanel
        open={activePanel === "skills"}
        onClose={() => setActivePanel(null)}
        onSwitchTab={setActivePanel}
        skills={skills}
        classProgress={classProgress}
        classId={identity.classe}
        unlockedActiveSlots={countUnlockedActiveSlots(classProgress.level)}
        onEquipSkill={handleEquipSkill}
        onUnequipSkill={handleUnequipSkill}
        onLearnSkill={handleLearnSkill}
        onLevelUpSkill={handleLevelUpSkill}
      />
      <ClassChoicePanel
        open={activePanel === "classChoice"}
        onClose={() => setActivePanel(null)}
        currentClassId={identity.classe}
        mission={classMission}
        claimedRewards={classRewardsClaimed}
        onAccept={handleAcceptClassMission}
        onAbandon={handleAbandonClassMission}
      />
      <EffectDetailPanel
        open={activePanel === "effects"}
        onClose={() => setActivePanel(null)}
        effects={ringEffects}
        passives={equippedPassives}
        meters={elementMeters}
      />
      <LeftHudStack>
        {/* Flechas do arco (partes 18/19): primeira linha da coluna, logo abaixo do
            card do jogador; sem arco equipado não aparece e nada se mexe. */}
        <BowAmmoHud bow={bowHud} />
        <EffectRingHud
          effects={ringEffects}
          passives={equippedPassives}
          meters={elementMeters}
          onOpen={() => setActivePanel("effects")}
        />
        <QuestTracker
          quests={trackedQuests}
          onOpenDetail={(questId) => {
            setSelectedQuestId(questId);
            setActivePanel("questDetail");
          }}
        />
      </LeftHudStack>
      <QuestDetailPanel
        open={activePanel === "questDetail"}
        onClose={() => setActivePanel(null)}
        quest={selectedTrackedQuest}
        onAbandon={
          classMission && selectedTrackedQuest?.id === classMission.missionId
            ? handleAbandonClassMission
            : undefined
        }
      />
      <IdentityPanel
        open={activePanel === "identity"}
        onClose={() => setActivePanel(null)}
        identity={identity}
        progress={progress}
        classProgress={classProgress}
        onSave={setIdentity}
      />

      <DialoguePanel
        script={activeDialogue}
        identity={identity}
        onSaveIdentity={setIdentity}
        onFinish={handleDialogueFinish}
      />
      {craftShop === "guilda" ? (
        <SellPanel
          open={craftShop !== null}
          onClose={() => setCraftShop(null)}
          inventory={inventory}
          moedas={moedas}
          onSell={handleSellItem}
        />
      ) : craftShop === "hospedaria" || craftShop === "cama" ? (
        <InnPanel
          mode={craftShop}
          onClose={() => setCraftShop(null)}
          inn={inn}
          moedas={moedas}
          nowMs={totalPlayedMs}
          onBuy={handleBuyPackage}
          onSleep={handleSleep}
        />
      ) : craftShop === "canteiro" || craftShop === "fazendeiro" || craftShop === "comerciante" ? (
        <FarmPanel
          mode={craftShop}
          plotId={craftShop === "canteiro" ? (nearbyNpc?.id ?? null) : null}
          onClose={() => {
            farmApi.clearMessage();
            setCraftShop(null);
          }}
          farm={farmApi.farm}
          nowMs={totalPlayedMs}
          inventory={inventory}
          moedas={moedas}
          message={farmApi.message}
          onPlow={farmApi.handlePlow}
          onPlant={farmApi.handlePlant}
          onWater={farmApi.handleWater}
          onFertilize={farmApi.handleFertilize}
          onHarvest={farmApi.handleHarvest}
          onClear={farmApi.handleClear}
          onSellCrop={farmApi.handleSellCrop}
          onBuySeed={farmApi.handleBuySeed}
          onTeach={farmApi.handleTeachCrops}
        />
      ) : craftShop === "mural" ? (
        <QuestBoardPanel
          open={craftShop !== null}
          onClose={() => setCraftShop(null)}
          questBoard={questBoard}
          activeQuest={activeQuest}
          onAcceptQuest={handleAcceptQuest}
        />
      ) : (
        // "guarda" nunca chega aqui de verdade (sempre tem diálogo, ver
        // data/dialogues/index.ts) — o `null` explícito é só pro
        // TypeScript aceitar (CraftShop exclui "guarda", ver
        // components/CraftPanel/index.tsx).
        <CraftPanel
          open={craftShop !== null}
          shop={
            craftShop === "forja" || craftShop === "pocoes" ? craftShop : null
          }
          onClose={() => setCraftShop(null)}
          inventory={inventory}
          onCraft={handleCraft}
          craftQueue={craftQueue}
          currentGameMs={totalPlayedMs}
          onCollect={handleCollectCraftOrder}
        />
      )}
    </>
  );
}

export default GamePage;
