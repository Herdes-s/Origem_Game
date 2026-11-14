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
import {
  advanceClassMissionDeliveries,
  advanceClassMissionKills,
  getMissionHint,
  getMissionTarget,
  getClassChangeMission,
  grantClassRewardSkill,
  hasClaimedClassReward,
  isClassMissionComplete,
  startClassMission,
  type ClassMissionState,
} from "../../entities/quests/classChangeMission";
import { getKillWeapon, type KillWeapon } from "../../entities/items/staff";
import { grantPassiveXp } from "../../entities/skills/passiveXp";
import { computeBaseStats } from "../../entities/player/totalStats";
import type { PassiveXpTrigger } from "../../entities/skills/skillTypes";
import { areActiveSkillsLocked } from "../../entities/effects/activeEffects";
import EffectDetailPanel from "../../components/EffectDetailPanel";
import EffectScreenOverlay from "../../components/EffectScreenOverlay";
import type {
  AttackState,
  DamageNumber,
  Direction,
  GameKeys,
  GameState,
  HudState,
  Position,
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
import {
  DEFAULT_PLAYER_SKILLS,
  countUnlockedActiveSlots,
  equipSkill,
  unequipSkill,
  isSkillLearned,
  isSkillDiscovered,
  discoverSkill,
  canLevelUpSkill,
  learnSkill,
  levelUpSkill,
  gainSkillXp,
  SKILL_XP_PER_USE,
  type PlayerSkills,
  type SkillSlotType,
} from "../../entities/player/playerSkills";
import {
  getSkillDefinition,
  SKILLS,
} from "../../entities/skills/skillRegistry";
import { bookIdForSkill } from "../../entities/items/definitions/livros";
import {
  activateSkill,
  checkSkillUsable,
  pushSkillsLockedMessage,
  resolveEquippedWeaponCategory,
} from "../../entities/skills/activateSkill";
import {
  getPlayerTelegraphMs,
  startSkillCast,
  type SkillCast,
} from "../../entities/skills/skillCast";
import { SKILL_RARITY_COST } from "../../entities/skills/skillRarity";
import { canLearnSkillWithClass } from "../../entities/skills/getSkillPowerMultiplier";
import type { Projectile } from "../../entities/skills/projectile";
import type { SkillEffectInstance } from "../../entities/skills/skillEffects";
import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import { nextDamageNumberId } from "../../entities/combat/damageNumberId";
import {
  applyDeathPenalty,
  DEFAULT_PROGRESS,
  gainXp,
  type PlayerProgress,
} from "../../entities/player/playerProgress";
import {
  DEFAULT_CLASS_PROGRESS,
  gainClassXp,
  type ClassProgress,
} from "../../entities/player/classProgress";
import ClassChoicePanel from "../../components/ClassChoicePanel";
import {
  spawnEnemies,
  spawnDensFromMap,
  getMapStartPixel,
} from "../../entities/enemies/enemySpawner";
import { TILE_SIZE } from "../../data/map";
import { PLAYER_CONFIG } from "../../entities/player/player";
import {
  DEFAULT_MAP_ID,
  setCurrentMapId,
  getCurrentMapId,
  resolveSavedPosition,
  MAPS,
  type Portal,
} from "../../data/maps";
import { clearSave, loadGame, saveGame } from "../../entities/save/saveGame";
import { playLevelUp } from "../../entities/audio/soundEngine";
import GameMenu from "../../components/GameMenu";
import InventoryPanel from "../../components/InventoryPanel";
import EquipmentHud from "../../components/EquipmentHud";
import AchievementBookPanel from "../../components/AchievementBookPanel";
import CraftPanel from "../../components/CraftPanel";
import SellPanel from "../../components/SellPanel";
import QuestBoardPanel from "../../components/QuestBoardPanel";
import type { Inventory } from "../../entities/items/itemTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import {
  addItem,
  computeInventoryWeight,
  countItem,
  createEmptyInventory,
  moveItem,
  removeItem,
  transferItem,
} from "../../entities/items/inventory";
import type {
  EquipmentSlotKey,
  EquipmentState,
} from "../../entities/items/equipmentTypes";
import { createEmptyEquipment } from "../../entities/items/equipmentTypes";
import {
  computeEquipmentWeight,
  consumeEquipped,
  equipToSlot,
  unequipSlot,
} from "../../entities/items/equipment";
import {
  createCombatState,
  type CombatState,
} from "../../entities/combat/combatState";
import { getDominantAttributes } from "../../entities/items/nucleo";
import {
  createEmptyDiscoveryState,
  registerItemDiscovery,
  registerMonsterDiscovery,
  type DiscoveryState,
} from "../../entities/discoveries/discoveries";
import { computeCarryCapacity } from "../../entities/items/weight";
import {
  createItemPickup,
  restorePickups,
  type ItemPickup,
} from "../../entities/items/world/itemPickup";
import {
  getActiveYield,
  rollHarvestDrop,
  depletedEventId,
  secondaryEventId,
  type ResourceNodeState,
} from "../../entities/items/world/resourceNode";
import {
  startHarvestChannel,
  type HarvestChannel,
} from "../../entities/items/world/harvestChannel";
import {
  createEmptyChestInventory,
  chestKey,
  applyChestLoot,
  CHEST_SIZE,
} from "../../entities/items/world/chest";
import ChestPanel from "../../components/ChestPanel";
import type { NpcConfig, NpcRole } from "../../data/maps";
import type { ChestConfig } from "../../data/maps/types";
import { ROLES_REQUIRING_RANK } from "../../data/maps";
import type { EnemyRace } from "../../data/maps/types";
import { listAllResourceNodes } from "../../data/maps";
import {
  createEmptyWorldEvents,
  getEventTime,
  recordEvent,
  type WorldEvents,
} from "../../entities/world/worldEvents";
import { RECIPES } from "../../entities/items/crafting/recipes";
import { spendIngredients } from "../../entities/items/crafting/craftItem";
import {
  GUILD_SELL_LIST,
  sellAllOfItem,
} from "../../entities/items/trading/sell";
import {
  generateQuestBoard,
  needsNewBoard,
  type QuestBoard,
} from "../../entities/quests/questBoard";
import type {
  ActiveQuest,
  TrackedQuestView,
} from "../../entities/quests/questTypes";
import { QUEST_POOL } from "../../entities/quests/questPool";
import { computeGameTime } from "../../entities/time/gameTime";
import {
  enqueueCraftOrder,
  isOrderReady,
  removeOrderFromQueue,
  type CraftOrder,
} from "../../entities/items/crafting/craftQueue";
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
  MAIN_QUEST_2_TARGET_ANDAR,
  QUESTS_REQUIRED_FOR_RANK_F,
  type PlayerIdentity,
} from "../../entities/player/playerIdentity";
import { getClassDefinition } from "../../entities/classes/classRegistry";
import DialoguePanel from "../../components/DialoguePanel";
import { getDialogueScript, getIdleDialogue } from "../../data/dialogues";
import {
  getFloorByCorridorMapId,
  getFloorByRoomMapId,
  getNextFloorCorridorMapId,
  getRoomByMapId,
  isFloorComplete,
  isRoomLocked,
  LABIRINTO_FLOORS,
} from "../../data/maps/labirinto";
import {
  DEFAULT_LABIRINTO_PROGRESS,
  markRoomCompleted,
  type LabirintoProgress,
} from "../../entities/labirinto/labirintoProgress";
import { npcLine } from "../../entities/dialogue/dialogueTypes";
import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import {
  createEmptyDialoguesSeen,
  hasSeenDialogue,
  markDialogueSeen,
  type DialoguesSeen,
} from "../../entities/dialogue/dialogueState";

import { useKeyboardControls } from "./hooks/useKeyboardControls";
import { useLandscapeLock } from "./hooks/useLandscapeLock";
import { useRotatePause } from "./hooks/useRotatePause";
import { useFullscreen } from "./hooks/useFullscreen";
import { useGameLoop } from "./hooks/useGameLoop";
import { useGameClock } from "./hooks/useGameClock";
import styles from "./GamePage.module.scss";

const AUTOSAVE_INTERVAL_MS = 5000;

// Rótulo do botão de interação DEPOIS do primeiro diálogo (ou pra NPCs
// sem diálogo nenhum, como o mural) — "Falar" deixa de fazer sentido
// nesse ponto, já que o player já conhece o NPC.
const ROLE_ACTION_LABEL: Record<NpcRole, string> = {
  pocoes: "Poções",
  forja: "Forjar",
  guilda: "Vender",
  mural: "Missões",
  guarda: "",
};

// Craft/venda ficam bloqueados na cidade inteira até o player virar
// aventureiro VERIFICADO (rank F) — ver playerIdentity.ts. O mural
// nunca é bloqueado: é justamente cumprindo as missões de lá que o
// player consegue o rank.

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

  // Slots de habilidade equipada (v0.6, parte 5) + aprendizado/evolução
  // (parte 6 — ver entities/player/playerSkills.ts). Só React state por
  // enquanto — ainda não precisa de ref-espelho pro game loop, isso
  // chega junto da mira/uso em tempo real (parte 8). Merge com
  // DEFAULT_PLAYER_SKILLS (não só `?? DEFAULT`) porque save da parte 5
  // não tinha `learned` — sem o merge ficaria `undefined`.
  const [skills, setSkills] = useState<PlayerSkills>({
    ...DEFAULT_PLAYER_SKILLS,
    ...savedGame?.skills,
  });
  const skillsRef = useRef<PlayerSkills>(skills);
  useEffect(() => {
    skillsRef.current = skills;
  }, [skills]);

  // Progresso da CLASSE atual (v0.6, parte 10 — ver
  // entities/player/classProgress.ts) — level/XP/pontos de habilidade
  // PRÓPRIOS da classe, zeram ao trocar (ver applyClassChange). Mesmo
  // padrão ref-espelho dos outros: fireSkill (evento, não o loop) lê
  // classProgressRef.current pra não precisar recriar a cada XP ganho.
  const [classProgress, setClassProgress] = useState<ClassProgress>({
    ...DEFAULT_CLASS_PROGRESS,
    ...savedGame?.classProgress,
  });
  const classProgressRef = useRef<ClassProgress>(classProgress);
  useEffect(() => {
    classProgressRef.current = classProgress;
  }, [classProgress]);

  // Troca de classe (v0.6, parte 10) — perde a classe atual, zera
  // level/XP/pontos de habilidade DA CLASSE (não do personagem).
  // Habilidades já aprendidas continuam, só o quanto rendem muda (ver
  // getSkillPowerMultiplier.ts).
  const applyClassChange = (classId: string) => {
    setIdentity((prev) => ({ ...prev, classe: classId }));
    setClassProgress(DEFAULT_CLASS_PROGRESS);
    classProgressRef.current = DEFAULT_CLASS_PROGRESS;
  };

  // Efeitos de status ativos no player (v0.6, parte 7 — ver
  // entities/effects/). Mesmo padrão ref-espelho do núcleo: o loop muta
  // effectsRef DIRETO a 60fps (dano contínuo, expiração), e só chama
  // onEffectsSync quando algo muda de verdade pra atualizar o anel.
  const [effects, setEffects] = useState<ActiveEffect[]>(
    savedGame?.effects ?? [],
  );
  const effectsRef = useRef<ActiveEffect[]>(effects);
  useEffect(() => {
    effectsRef.current = effects;
  }, [effects]);
  const handleEffectsSync = useCallback(
    (next: ActiveEffect[]) => {
      setEffects(next);
    },
    [setEffects],
  );

  // Núcleo equipado como fonte de efeito POSITIVO no anel (ver
  // entities/effects/nucleoEffect.ts): `nucleoActive` = ligado em combate
  // (o loop só avisa quando muda); fora de combate o efeito aparece pausado.
  // Montado aqui na hora — nunca entra em effectsRef nem no save.
  // Passivas ganham XP por EVENTO (crítico acertado, abate, dano recebido) —
  // cada uma declara o gatilho dela; ver entities/skills/passiveXp.ts.
  const handlePassiveTrigger = useCallback(
    (trigger: PassiveXpTrigger, count: number) => {
      setSkills((prev) => grantPassiveXp(prev, trigger, count));
    },
    [],
  );

  const [nucleoActive, setNucleoActive] = useState(false);
  const handleNucleoActiveSync = useCallback((active: boolean) => {
    setNucleoActive(active);
  }, []);

  const handleEquipSkill = (
    skillId: string,
    slotType: SkillSlotType,
    slotIndex: number,
  ) => {
    if (!isSkillLearned(skills, skillId)) return; // não aprendida ainda — ignora
    if (
      slotType === "active" &&
      slotIndex >= countUnlockedActiveSlots(classProgress.level)
    )
      return; // slot travado — ignora
    setSkills((prev) => equipSkill(prev, skillId, slotType, slotIndex));
  };

  const handleUnequipSkill = (slotType: SkillSlotType, slotIndex: number) => {
    setSkills((prev) => unequipSkill(prev, slotType, slotIndex));
  };

  // Aprende uma habilidade nova gastando 1 ponto de habilidade — exige
  // nível mínimo da própria habilidade (ver SkillDefinition.requiredLevel)
  // e não deixa aprender 2x a mesma.
  const handleLearnSkill = (skillId: string) => {
    const def = getSkillDefinition(skillId);
    if (!def) return;
    const cost = SKILL_RARITY_COST[def.rarity];
    if (classProgress.skillPoints < cost) return;
    if (classProgress.level < def.requiredLevel) return;
    if (isSkillLearned(skills, skillId)) return;
    if (!canLearnSkillWithClass(identity.classe, def)) return; // classe errada (ou Aventureiro + não-comum)

    setSkills((prev) => learnSkill(prev, skillId));
    setClassProgress((prev) => ({
      ...prev,
      skillPoints: prev.skillPoints - cost,
    }));
  };

  // Evolui 1 nível de uma habilidade já aprendida — só funciona quando a
  // XP dela já está cheia (ver canLevelUpSkill), e também gasta 1 ponto
  // de habilidade (evolução é deliberada, não automática).
  const handleLevelUpSkill = (skillId: string) => {
    const def = getSkillDefinition(skillId);
    if (!def) return;
    const cost = SKILL_RARITY_COST[def.rarity];
    if (classProgress.skillPoints < cost) return;
    if (!canLevelUpSkill(skills, skillId)) return; // XP ainda não encheu

    setSkills((prev) => levelUpSkill(prev, skillId));
    setClassProgress((prev) => ({
      ...prev,
      skillPoints: prev.skillPoints - cost,
    }));
  };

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

  // Livro de conquistas (v0.5) — ver entities/discoveries/discoveries.ts.
  // hasAchievementBook fica false até a Hya entregar (ver
  // onCompleteEffect "grant_rank_f" mais abaixo, mesmo momento do rank
  // F). Precisa de ref porque os pontos de registro (addItem, morte de
  // inimigo) rodam dentro de closures/loops que não quero re-criar a
  // cada render só por causa de discoveries mudar.
  const [hasAchievementBook, setHasAchievementBook] = useState(
    savedGame?.hasAchievementBook ?? false,
  );
  const [discoveries, setDiscoveries] = useState<DiscoveryState>(
    savedGame?.discoveries ?? createEmptyDiscoveryState(),
  );
  const discoveriesRef = useRef(discoveries);

  useEffect(() => {
    discoveriesRef.current = discoveries;
  }, [discoveries]);

  // Chamar depois de QUALQUER addItem() bem-sucedido — registra a
  // descoberta se for a 1ª vez que esse item entra no inventário. Não-op
  // (sem re-render) se já tinha sido descoberto antes, ver
  // registerItemDiscovery.
  const handleItemObtained = (itemId: string) => {
    setDiscoveries((prev) => registerItemDiscovery(prev, itemId));
  };

  // Um TIER de monstro morreu (ver useGameLoop.ts/playerMovement.ts,
  // killedTiers) — registra a descoberta na 1ª morte daquele tier
  // específico (slime/slimeHeroi/bossSlime contam separado).
  const handleTierKilled = (tier: string) => {
    setDiscoveries((prev) => registerMonsterDiscovery(prev, tier));
  };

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

  // hp/hpMax vivem só em hudRef (atualizados a 60fps dentro do game
  // loop, sem passar por React state — ver useGameLoop) porque o canvas
  // lia direto do ref. O PlayerHud (DOM, canto sup. esquerdo) precisa de
  // state pra re-renderizar, mas não em 60fps — um polling leve (mesmo
  // espírito do useGameClock) já deixa a barra visualmente responsiva
  // sem re-renderizar a árvore inteira a cada frame do jogo.
  const [hpDisplay, setHpDisplay] = useState({
    hp: savedGame?.hp ?? startingHpMax,
    hpMax: startingHpMax,
    mana: savedGame?.mana ?? startingManaMax,
    manaMax: startingManaMax,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setHpDisplay((prev) => {
        const { hp, hpMax, mana, manaMax } = hudRef.current;
        // mana arredondada: regenera em fração a cada frame, a barra não precisa re-renderizar por isso
        const manaShown = Math.floor(mana);
        if (
          prev.hp === hp &&
          prev.hpMax === hpMax &&
          prev.mana === manaShown &&
          prev.manaMax === manaMax
        )
          return prev;
        return { hp, hpMax, mana: manaShown, manaMax };
      });
    }, 150);
    return () => clearInterval(interval);
  }, []);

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

  // Progresso do Labirinto da Origem — quais salas já foram concluídas
  // (ver entities/labirinto/labirintoProgress.ts). O `markRoomCompleted`
  // que grava isso só entra em cena quando a 1ª sala de verdade existir
  // e tiver um objetivo pra chamar — até lá, não tem nada que dispare
  // isso, então não faz sentido ter uma função no ar sem quem a chame
  // (o linter reclama, com razão: código morto).
  const [labirintoProgress, setLabirintoProgress] = useState<LabirintoProgress>(
    savedGame?.labirintoProgress ?? DEFAULT_LABIRINTO_PROGRESS,
  );

  // Ref sincronizada com `labirintoProgress.completedRooms` — mesmo
  // motivo de isVerifiedAdventurerRef acima, usada pra desenhar o
  // cadeado nas portas de sala trancadas (ver renderLockedPortals.ts)
  // sem reiniciar o loop de desenho a cada sala concluída.
  const completedRoomsRef = useRef(labirintoProgress.completedRooms);
  useEffect(() => {
    completedRoomsRef.current = labirintoProgress.completedRooms;
  }, [labirintoProgress]);

  // Nome da sala pra mostrar no RoomCompleteToast (null = nada pra
  // mostrar). Ver useEffect de auto-dismiss logo abaixo.
  const [roomCompleteToast, setRoomCompleteToast] = useState<string | null>(
    null,
  );

  // Detecta quando o objetivo de uma sala do labirinto foi cumprido —
  // "cumprido" = ter o item objectiveItemId daquela sala no inventário
  // (ver data/maps/labirinto/index.ts). Ajuste de state durante o render
  // (não useEffect, mesmo padrão do IdentityPanel/tutorial): só reage
  // quando `inventory` de fato muda de referência (pickup/craft/venda),
  // lê o mapa atual imperativamente (getCurrentMapId() não é React
  // state) no momento da mudança.
  const [prevInventoryForLabirinto, setPrevInventoryForLabirinto] =
    useState(inventory);
  if (inventory !== prevInventoryForLabirinto) {
    setPrevInventoryForLabirinto(inventory);
    const room = getRoomByMapId(getCurrentMapId());
    if (room && !labirintoProgress.completedRooms.includes(room.mapId)) {
      const hasObjective = inventory.some(
        (slot) => slot?.itemId === room.objectiveItemId,
      );
      if (hasObjective) {
        setLabirintoProgress((prev) => markRoomCompleted(prev, room.mapId));
        setRoomCompleteToast(MAPS[room.mapId]?.name ?? "Sala do labirinto");

        // Missão principal 2 (ver data/dialogues/hya.ts): quando a
        // ÚLTIMA sala do andar alvo fecha, vira "ready_to_report" — não
        // "completed" direto, porque a Hya pede um relatório (a
        // entrega de verdade só acontece no diálogo dela, que ainda
        // não foi escrito — ver getDialogueScript em data/dialogues/
        // index.ts). completedRooms usa o valor JÁ COM essa sala nova,
        // já que labirintoProgress (fora do setState acima) ainda
        // reflete o estado ANTES dela.
        if (identity.mainQuest2Status === "active") {
          const floor = getFloorByRoomMapId(room.mapId);
          const completedWithThisRoom = [
            ...labirintoProgress.completedRooms,
            room.mapId,
          ];
          if (
            floor &&
            floor.andar === MAIN_QUEST_2_TARGET_ANDAR &&
            isFloorComplete(floor, completedWithThisRoom)
          ) {
            setIdentity((prev) => ({
              ...prev,
              mainQuest2Status: "ready_to_report",
            }));
          }
        }
      }
    }
  }

  // Some sozinho depois de um tempo — combina com a duração da animação
  // no CSS (RoomCompleteToast.module.scss → fade_in_out, 3.5s).
  useEffect(() => {
    if (!roomCompleteToast) return;
    const timeout = setTimeout(() => setRoomCompleteToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [roomCompleteToast]);

  // Mini tutorial — só toca em jogo NOVO. `savedGame` existindo já basta
  // pra pular (mesmo save de antes do tutorial existir, sem o campo
  // `tutorialDone`, também pula — não faz sentido forçar quem já jogava).
  const [tutorialDone, setTutorialDone] = useState<boolean>(() =>
    savedGame ? (savedGame.tutorialDone ?? true) : false,
  );
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  // Fica true assim que a ação pedida pelo passo atual (mover/atacar) é
  // detectada via polling de keysRef (ver useEffect logo abaixo). Reseta
  // a cada avanço de passo.
  const [tutorialActionDetected, setTutorialActionDetected] = useState(false);
  // Quantos itens o inventário tinha quando o passo "collect" começou —
  // comparado contra inventoryRef.current a cada poll pra saber se o
  // player coletou algo novo.
  const tutorialCollectBaselineRef = useRef<number | null>(null);

  const tutorialCurrentStep = tutorialDone
    ? null
    : (TUTORIAL_STEPS[tutorialStepIndex] ?? null);

  useEffect(() => {
    if (tutorialDone || tutorialActionDetected) return;
    const check = tutorialCurrentStep?.check;
    if (check !== "move" && check !== "attack" && check !== "collect") return;

    if (check === "collect" && tutorialCollectBaselineRef.current === null) {
      tutorialCollectBaselineRef.current = inventoryRef.current.filter(
        (s) => s !== null,
      ).length;
    }

    const interval = setInterval(() => {
      if (check === "move") {
        const keys = keysRef.current;
        const moved =
          keys.ArrowUp ||
          keys.ArrowDown ||
          keys.ArrowLeft ||
          keys.ArrowRight ||
          keys.w ||
          keys.a ||
          keys.s ||
          keys.d;
        if (moved) setTutorialActionDetected(true);
      } else if (check === "attack") {
        if (keysRef.current[" "]) setTutorialActionDetected(true);
      } else if (check === "collect") {
        const count = inventoryRef.current.filter((s) => s !== null).length;
        if (
          tutorialCollectBaselineRef.current !== null &&
          count > tutorialCollectBaselineRef.current
        ) {
          setTutorialActionDetected(true);
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [
    tutorialDone,
    tutorialActionDetected,
    tutorialCurrentStep,
    keysRef,
    inventoryRef,
  ]);

  const handleTutorialAdvance = () => {
    const isLast = tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
    if (isLast) {
      setTutorialDone(true);
      return;
    }
    setTutorialStepIndex((i) => i + 1);
    setTutorialActionDetected(false);
    tutorialCollectBaselineRef.current = null;
  };

  const handleTutorialSkip = () => {
    setTutorialDone(true);
  };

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
  const enemiesRef = useRef<Enemy[]>(
    spawnEnemies(initialWorldEvents, savedGame?.totalPlayedMs ?? 0),
  );
  const densRef = useRef<SpawnDen[]>(spawnDensFromMap());
  const damageNumbersRef = useRef<DamageNumber[]>([]);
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

  // Missão de TROCA DE CLASSE em andamento (v0.6, ver
  // entities/quests/classChangeMission.ts) — conta abates conforme a arma
  // na mão. Entra no save. Por enquanto só dá pra iniciar pelas teclas de
  // teste N (mago) e M (guerreiro); o fluxo de verdade na guilda é a
  // próxima parte do plano.
  const [classMission, setClassMission] = useState<ClassMissionState | null>(
    savedGame?.classMission ?? null,
  );
  const classMissionRef = useRef<ClassMissionState | null>(classMission);
  useEffect(() => {
    classMissionRef.current = classMission;
  }, [classMission]);

  // Classes cuja habilidade de recompensa já foi entregue (só vale na
  // PRIMEIRA vez que vira cada classe — anti-farm, ver grantClassRewardSkill).
  const [classRewardsClaimed, setClassRewardsClaimed] = useState<string[]>(
    savedGame?.classRewardsClaimed ?? [],
  );
  const classRewardsClaimedRef = useRef<string[]>(classRewardsClaimed);
  useEffect(() => {
    classRewardsClaimedRef.current = classRewardsClaimed;
  }, [classRewardsClaimed]);

  // Fluxo da troca de classe por missão (v0.6, parte 3 do plano):
  //  - aceitar: começa a missão da classe escolhida (uma por vez); a classe
  //    ATUAL continua valendo
  //  - abandonar: some a missão e o progresso, sem custo, continua na classe
  //  - entregar (com a recepcionista, missão completa): AÍ a classe troca e
  //    o nível da classe reinicia
  const handleAcceptClassMission = (classId: string) => {
    if (classMission) return;
    const def = getClassChangeMission(classId);
    if (def) setClassMission(startClassMission(def));
  };

  const handleAbandonClassMission = () => {
    setClassMission(null);
  };

  const handleCompleteClassMission = () => {
    if (!classMission || !isClassMissionComplete(classMission)) return;
    const classId = classMission.targetClassId;
    const missionDef = getClassChangeMission(classId);
    const targetClass = getClassDefinition(classId);
    applyClassChange(classId);
    setClassMission(null);

    const pushText = (
      text: string,
      color: string,
      yOffset: number,
      timer: number,
    ) => {
      damageNumbersRef.current.push({
        id: nextDamageNumberId(),
        x: posRef.current.x,
        y: posRef.current.y - yOffset,
        value: 0,
        timer,
        maxTimer: timer,
        isCrit: false,
        taken: true,
        text,
        color,
      });
    };
    pushText(
      targetClass
        ? `Agora você é ${targetClass.name}`
        : "Missão de classe concluída",
      "#facc15",
      30,
      120,
    );

    // Habilidade de recompensa — só na PRIMEIRA vez que vira essa classe.
    if (
      missionDef?.rewardSkillId &&
      !hasClaimedClassReward(classRewardsClaimedRef.current, classId)
    ) {
      // A classe acabou de reiniciar: os slots destravados são os do nível inicial.
      const reward = grantClassRewardSkill(
        skillsRef.current,
        missionDef.rewardSkillId,
        countUnlockedActiveSlots(DEFAULT_CLASS_PROGRESS.level),
      );
      setSkills(reward.skills);
      skillsRef.current = reward.skills;
      const next = [...classRewardsClaimedRef.current, classId];
      classRewardsClaimedRef.current = next;
      setClassRewardsClaimed(next);
      const skillName =
        getSkillDefinition(missionDef.rewardSkillId)?.name ?? "habilidade";
      pushText(
        reward.alreadyKnew
          ? `Você já conhecia ${skillName}`
          : `Habilidade aprendida: ${skillName}`,
        "#4ade80",
        52,
        150,
      );
    }
  };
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
  const [activePanel, setActivePanel] = useState<
    | "inventory"
    | "status"
    | "identity"
    | "questDetail"
    | "achievements"
    | "chest"
    | "skills"
    | "effects"
    | "classChoice"
    | null
  >(null);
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

  // Baú mais próximo agora (ou null) — mesmo padrão de nearbyNpc/
  // nearbyNode (ver entities/items/world/chest.ts). Guarda o CONFIG do
  // mapa (tx/ty/name/size), não o conteúdo — o conteúdo vem de `chests`
  // abaixo, indexado por chestKey.
  const [nearbyChest, setNearbyChest] = useState<ChestConfig | null>(null);
  const handleNearChestChange = useCallback((chest: ChestConfig | null) => {
    setNearbyChest(chest);
  }, []);

  // Conteúdo de TODOS os baús já abertos ao menos uma vez, indexado por
  // chestKey(mapId, tx, ty) — cada chave é um Inventory PRÓPRIO, nunca
  // compartilhado entre baús (ver entities/items/world/chest.ts). Baú
  // que nunca foi aberto simplesmente não tem entrada aqui ainda (nasce
  // vazio na hora, não precisa inicializar todo baú do jogo de antemão).
  const [chests, setChests] = useState<Record<string, Inventory>>(
    savedGame?.chests ?? {},
  );
  const chestsRef = useRef<Record<string, Inventory>>(chests);
  useEffect(() => {
    chestsRef.current = chests;
  }, [chests]);

  // Qual versão do LOOT de cada baú já foi entregue (ver applyChestLoot e
  // ChestConfig.loot) — por chestKey. Ref-espelho pro save ler sem closure
  // velha, mesmo padrão de `chests` acima.
  const [chestLootVersions, setChestLootVersions] = useState<
    Record<string, number>
  >(savedGame?.chestLootVersions ?? {});
  const chestLootVersionsRef =
    useRef<Record<string, number>>(chestLootVersions);
  useEffect(() => {
    chestLootVersionsRef.current = chestLootVersions;
  }, [chestLootVersions]);

  // Qual baú está com o ChestPanel aberto agora (ou null) — guarda a
  // chave/nome/tamanho JÁ resolvidos no momento de abrir (não fica
  // reagindo a nearbyChest depois de aberto, então não fecha sozinho se
  // o player se afastar um pouco enquanto olha o conteúdo).
  const [openChest, setOpenChest] = useState<{
    key: string;
    name: string;
    size: number;
  } | null>(null);
  const currentChestInventory = openChest
    ? (chests[openChest.key] ?? createEmptyChestInventory(openChest.size))
    : createEmptyChestInventory();

  // Quais NPCs já tiveram o primeiro diálogo visto — sobrevive ao save
  // (ver entities/dialogue/dialogueState.ts). Ref-espelho só pra
  // buildSnapshot ler sem closure velha, mesmo padrão de craftQueue.
  const [dialoguesSeen, setDialoguesSeen] = useState<DialoguesSeen>(
    savedGame?.dialoguesSeen ?? createEmptyDialoguesSeen(),
  );
  const dialoguesSeenRef = useRef<DialoguesSeen>(dialoguesSeen);

  useEffect(() => {
    dialoguesSeenRef.current = dialoguesSeen;
  }, [dialoguesSeen]);

  // Roteiro tocando agora (ou null) — enquanto não for null, nenhum
  // outro painel de NPC pode abrir (ver botão de interação mais abaixo,
  // que só aparece com craftShop === null && activeDialogue === null).
  const [activeDialogue, setActiveDialogue] = useState<DialogueScript | null>(
    null,
  );

  // Entrega um item ao player (v0.6): vai pro inventário; o que não couber
  // (slots cheios ou peso estourado) cai no chão aos pés dele, nunca se
  // perde. Mostra "Recebeu: <item>" na tela. Só refs e setState estáveis,
  // então pode ser chamado de qualquer callback.
  const giveItemToPlayer = useCallback((itemId: string, quantity: number) => {
    const itemDef = getItemDefinition(itemId);
    if (!itemDef) return;
    const weightNow =
      computeInventoryWeight(inventoryRef.current) +
      computeEquipmentWeight(equipmentRef.current);
    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const result = addItem(
      inventoryRef.current,
      itemId,
      quantity,
      weightNow,
      capacity,
    );
    if (result.added > 0) {
      inventoryRef.current = result.inventory;
      setInventory(result.inventory);
      setAttributes((prev) => ({
        ...prev,
        secondary: {
          ...prev.secondary,
          peso:
            computeInventoryWeight(inventoryRef.current) +
            computeEquipmentWeight(equipmentRef.current),
        },
      }));
    }
    const leftover = quantity - result.added;
    if (leftover > 0)
      pickupsRef.current.push(
        createItemPickup(itemId, leftover, posRef.current),
      );
    damageNumbersRef.current.push({
      id: nextDamageNumberId(),
      x: posRef.current.x,
      y: posRef.current.y - 30,
      value: 0,
      timer: 120,
      maxTimer: 120,
      isCrit: false,
      taken: true,
      text: `Recebeu: ${itemDef.name}`,
      color: "#4ade80",
    });
  }, []);

  // O rank F só é concedido UMA vez por save, mas o callback abaixo roda
  // dentro de um setState (que o React pode executar 2x em desenvolvimento);
  // a ref evita entregar o livro em dobro.
  const rankFBookGivenRef = useRef(false);

  const handleDialogueFinish = useCallback(() => {
    setActiveDialogue((current) => {
      if (current) {
        setDialoguesSeen((prev) => markDialogueSeen(prev, current.npcId));
        if (current.onCompleteEffect === "grant_rank_f") {
          setIdentity((prev) => ({ ...prev, rank: "F" }));
          setHasAchievementBook(true); // livro entregue pela Hya no mesmo momento (ver conversa)
          // Livro de treinamento do rank F: a passiva Crítico (v0.6).
          if (!rankFBookGivenRef.current) {
            rankFBookGivenRef.current = true;
            giveItemToPlayer(bookIdForSkill("critico"), 1);
          }
        }
        if (current.onCompleteEffect === "mark_pos_rank_f_seen") {
          setDialoguesSeen((prev) =>
            markDialogueSeen(prev, `${current.npcId}_pos_rank_f`),
          );
        }
        if (current.onCompleteEffect === "start_missao_principal_2") {
          // Edge case: o player já pode ter concluído o andar alvo
          // ANTES de ouvir essa missão da Hya (rank F não trava o
          // acesso ao labirinto sozinho) — nesse caso já nasce
          // "ready_to_report" em vez de "active".
          const floor1 = LABIRINTO_FLOORS.find(
            (f) => f.andar === MAIN_QUEST_2_TARGET_ANDAR,
          );
          const alreadyDone = floor1
            ? isFloorComplete(floor1, labirintoProgress.completedRooms)
            : false;
          setIdentity((prev) => ({
            ...prev,
            mainQuest2Status: alreadyDone ? "ready_to_report" : "active",
          }));
        }
        if (current.onCompleteEffect === "complete_missao_principal_2") {
          setIdentity((prev) => ({ ...prev, mainQuest2Status: "completed" }));
        }
      }
      return null;
    });
  }, [labirintoProgress, giveItemToPlayer]);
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
  const { totalPlayedMs, totalPlayedMsRef } = useGameClock(
    savedGame?.totalPlayedMs ?? 0,
  );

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
  const handleXpGained = useCallback((amount: number) => {
    setProgress((prev) => {
      const next = gainXp(prev, amount);
      if (next.level > prev.level) playLevelUp();
      return next;
    });
    // XP de classe (v0.6, parte 10) — mesma fonte do XP de personagem,
    // contador PRÓPRIO (ver entities/player/classProgress.ts).
    setClassProgress((prev) => gainClassXp(prev, amount));
  }, []);

  // Monta o snapshot pra salvar, sempre lendo os refs mais recentes (não
  // captura valor "velho" de closure, mesmo chamado de dentro de um
  // interval configurado uma vez só no mount). useCallback com deps
  // vazias é seguro aqui porque só lê `.current` de refs — nunca captura
  // state direto, então a identidade nunca precisa mudar.
  const buildSnapshot = useCallback(
    () => ({
      attributes: attributesRef.current,
      progress: progressRef.current,
      position: posRef.current,
      hp: hudRef.current.hp,
      mana: hudRef.current.mana,
      score: hudRef.current.score,
      moedas: hudRef.current.moedas,
      mapId: getCurrentMapId(),
      inventory: inventoryRef.current,
      equipment: equipmentRef.current,
      skills: skillsRef.current,
      classProgress: classProgressRef.current,
      effects: effectsRef.current,
      nucleoBonusGranted: nucleoBonusGrantedRef.current,
      discoveries: discoveriesRef.current,
      hasAchievementBook,
      totalPlayedMs: totalPlayedMsRef.current,
      worldEvents: worldEventsRef.current,
      craftQueue: craftQueueRef.current,
      questBoard: questBoardRef.current,
      activeQuest: activeQuestRef.current,
      dialoguesSeen: dialoguesSeenRef.current,
      identity,
      tutorialDone,
      labirintoProgress,
      chests: chestsRef.current,
      chestLootVersions: chestLootVersionsRef.current,
      classMission: classMissionRef.current,
      classRewardsClaimed: classRewardsClaimedRef.current,
      pickups: pickupsRef.current,
    }),
    [
      totalPlayedMsRef,
      questBoardRef,
      activeQuestRef,
      dialoguesSeenRef,
      identity,
      tutorialDone,
      labirintoProgress,
      hasAchievementBook,
    ],
  );

  // Player pisou num portal — troca de mapa, reposiciona, e gera os
  // inimigos/covis do mapa novo. Atributos/progresso não mudam (mesmo
  // princípio do respawn: level e atributos são do PLAYER, não do mapa).
  const handlePortalEnter = useCallback(
    (portal: Portal) => {
      // Entrada do labirinto (torre) é guardada por dois guardas — mesmo
      // andando por cima do portal sem falar com eles, o player não passa
      // sem ser aventureiro verificado (rank F). O diálogo dos guardas em
      // si (data/dialogues/guardas.ts, via getDialogueScript) já reflete
      // esse status; aqui é só a barreira física do portal.
      if (portal.targetMapId === "torre" && !isVerifiedAdventurer(identity)) {
        setActiveDialogue({
          npcId: "guarda_labirinto_1",
          npcDisplayName: "Guarda do Labirinto",
          lines: [
            npcLine(
              "Parado. Sem ficha de aventureiro, ninguém entra no labirinto.",
            ),
          ],
        });
        return;
      }

      // Se esse portal É a escada pro próximo andar do labirinto (ver
      // data/maps/labirinto/index.ts), só deixa passar quando todas as
      // salas cadastradas do andar atual já foram concluídas.
      const currentFloor = getFloorByCorridorMapId(getCurrentMapId());
      if (currentFloor) {
        const nextCorridorMapId = getNextFloorCorridorMapId(currentFloor.andar);
        if (
          nextCorridorMapId &&
          portal.targetMapId === nextCorridorMapId &&
          !isFloorComplete(currentFloor, labirintoProgress.completedRooms)
        ) {
          setActiveDialogue({
            npcId: "labirinto",
            npcDisplayName: "Labirinto",
            lines: [
              npcLine(
                "Ainda falta completar as salas deste andar antes de subir.",
              ),
            ],
          });
          return;
        }
      }

      // Sala do labirinto fora de ordem (ver isRoomLocked em data/maps/
      // labirinto/index.ts) — só pode entrar na sala N+1 depois de já ter
      // concluído a sala N. A 1ª sala do andar nunca tranca por essa
      // regra (isRoomLocked já cobre isso).
      if (isRoomLocked(portal.targetMapId, labirintoProgress.completedRooms)) {
        setActiveDialogue({
          npcId: "labirinto",
          npcDisplayName: "Labirinto",
          lines: [
            npcLine(
              "Essa passagem ainda está selada — conclua a sala anterior primeiro.",
            ),
          ],
        });
        return;
      }

      setCurrentMapId(portal.targetMapId);
      // Craft não abre mais sozinho ao entrar na sala — quem abre agora é
      // ficar perto da NPC (handleNearNpcChange). Trocar de mapa sempre
      // fecha (contexto de loja não faz sentido fora dela), e limpa
      // proximidade de pickup/NPC do mapa anterior (não existem mais aqui).
      setCraftShop(null);
      setNearbyNpc(null);
      setNearbyPickupId(null);
      setNearbyNode(null); // só limpa o state de proximidade — resourceNodesRef.current continua intacto (é global, ver comentário na declaração)
      setNearbyNodeLabel(null);
      posRef.current = {
        x: portal.targetTx * TILE_SIZE + TILE_SIZE / 2,
        y: portal.targetTy * TILE_SIZE + TILE_SIZE / 2,
      };
      enemiesRef.current = spawnEnemies(
        worldEventsRef.current,
        totalPlayedMsRef.current,
      );
      densRef.current = spawnDensFromMap();
      // Os drops do chão NÃO são limpos ao trocar de mapa: ficam na lista
      // global e voltam a aparecer quando o player voltar (até acabar o tempo).
      saveGame(buildSnapshot());
    },
    [buildSnapshot, totalPlayedMsRef, labirintoProgress, identity],
  );

  const handlePlayerDeath = useCallback(() => {
    const result = applyDeathPenalty(
      progressRef.current,
      attributesRef.current,
    );
    setProgress(result.progress);
    setAttributes(result.attributes);
  }, []);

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
    [handlePassiveTrigger],
  );

  // Projéteis de habilidade de longo alcance (v0.6, parte 8) — só ref: o
  // game loop muta a 60fps (movimento/colisão), a UI (renderProjectiles)
  // só lê, não precisa de state/re-render nenhum pra isso.
  const projectilesRef = useRef<Projectile[]>([]);

  // Efeitos visuais de habilidade corpo a corpo (v0.6, ver
  // entities/skills/skillEffects.ts) — mesma ideia dos projéteis: só ref.
  const skillEffectsRef = useRef<SkillEffectInstance[]>([]);

  // Cooldown por habilidade — id → timestamp do último uso (mesma escala
  // de tempo do `performance.now()`/timestamp do loop). Vive numa ref
  // pura (não state) porque é escrito e lido em resposta a EVENTO
  // discreto (toque), não precisa de re-render.
  const skillCooldownsRef = useRef<Record<string, number>>({});

  // Preparação (telegraph) de habilidade do player em andamento, se
  // houver (ver entities/skills/skillCast.ts) — lida pelo game loop
  // (avança/cancela/completa) e pelo canvas (desenha o aviso). Ref pura,
  // sem state: a UI não precisa re-renderizar por causa dela.
  const skillCastRef = useRef<SkillCast | null>(null);

  // Pausa enquanto o aviso "gire o aparelho" está na tela. Ao voltar,
  // empurra os cooldowns de habilidade (relógio real) pelo tempo parado,
  // senão eles "venciam" durante a pausa.
  const pausedRef = useRotatePause(keysRef, (pausedMs) => {
    for (const skillId of Object.keys(skillCooldownsRef.current)) {
      skillCooldownsRef.current[skillId] += pausedMs;
    }
  });

  // Habilidade "armada" esperando o toque de mira no cenário (só
  // habilidade de longo alcance passa por isso — curto alcance dispara
  // na hora, ver handleActivateSkill). Estado (pro destaque visual no
  // SkillBarHud) + ref (pro handler de toque no canvas ler sem precisar
  // depender de closure de state).
  const [aimingSkillId, setAimingSkillId] = useState<string | null>(null);
  const aimingSkillIdRef = useRef<string | null>(null);

  // Ativa de fato uma habilidade equipada — chamado tanto por um toque
  // de curto alcance quanto pela confirmação de mira de longo alcance.
  // Só usa REFs (não state) internamente, então é seguro deixar
  // [] nas deps do useCallback: sempre lê o valor mais recente de cada
  // .current na hora que roda. Também processa drop/score/missão de
  // caça de uma morte de curto alcance (bugfix da parte 8 — antes só
  // dava XP, sem chamar resolveEnemyKill nem essas duas callbacks).
  const fireSkill = useCallback(
    (skillId: string, aimAt: Position | null) => {
      // Punho vazio conta como "impacto" (soco) — ver resolveEquippedWeaponCategory.
      const equippedWeaponCategory = resolveEquippedWeaponCategory(
        equipmentRef.current.handRight,
      );

      // Stats do player JÁ com as passivas (a Crítico entra aqui): INT escala o dano
      // de magia e a chance/dano de crítico valem pras habilidades também.
      const castStats = computeBaseStats(
        attributesRef.current,
        skillsRef.current,
      );

      const result = activateSkill(
        skillId,
        aimAt,
        posRef.current,
        directionRef.current,
        skillsRef.current,
        identity.classe,
        classProgressRef.current.level,
        equippedWeaponCategory,
        effectsRef.current,
        castStats.magicDamageMultiplier,
        skillCooldownsRef.current,
        performance.now(),
        enemiesRef.current,
        damageNumbersRef.current,
        projectilesRef.current,
        hudRef.current,
        pickupsRef.current,
        skillEffectsRef.current,
        {
          chance: castStats.critChance,
          multiplier: castStats.critDamageMultiplier,
        },
        castStats.effectMultiplier,
      );
      if (!result.fired) return;
      if (result.critHits > 0) handlePassiveTrigger("crit", result.critHits);

      // Animação de ataque da ferramenta equipada (ou o soco) ao usar a
      // habilidade — só visual (não liga a hitbox do ataque normal). O player
      // olha pra onde a habilidade foi: pro ponto mirado (longo alcance) ou
      // pro inimigo mais perto no alcance (curto), senão fica como estava.
      attackRef.current.skillAnimFrames = PLAYER_CONFIG.attackDuration;
      const skillDef = getSkillDefinition(skillId);
      const from = posRef.current;
      let faceTarget: Position | null = aimAt;
      if (!faceTarget && skillDef) {
        const rangePx = skillDef.rangeDistance * TILE_SIZE;
        let nearestDistSq = rangePx * rangePx;
        for (const enemy of enemiesRef.current) {
          if (enemy.hp <= 0) continue;
          const d = (enemy.x - from.x) ** 2 + (enemy.y - from.y) ** 2;
          if (d <= nearestDistSq) {
            nearestDistSq = d;
            faceTarget = { x: enemy.x, y: enemy.y };
          }
        }
      }
      if (faceTarget) {
        const dx = faceTarget.x - from.x;
        const dy = faceTarget.y - from.y;
        directionRef.current =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? "right"
              : "left"
            : dy > 0
              ? "down"
              : "up";
      }

      if (result.xpGained > 0) handleXpGained(result.xpGained);
      if (result.skillXpGained)
        setSkills((prev) => gainSkillXp(prev, skillId, SKILL_XP_PER_USE));
      if (result.newEffects) {
        const added = result.newEffects.find(
          (e) => !effectsRef.current.includes(e),
        );
        effectsRef.current = result.newEffects;
        setEffects(result.newEffects);
        if (added) {
          const def = getEffectDefinition(added.effectId);
          if (def) {
            damageNumbersRef.current.push({
              id: nextDamageNumberId(),
              x: posRef.current.x,
              y: posRef.current.y - 30,
              value: 0,
              timer: 60,
              maxTimer: 60,
              isCrit: false,
              taken: true,
              text: `${def.name} ${added.level}!`,
              color: "#fb923c",
            });
          }
        }
      }
      for (const race in result.killedRaces) {
        const count = result.killedRaces[race as EnemyRace];
        if (count)
          handleEnemyKilled(
            race as EnemyRace,
            count,
            getKillWeapon(equipmentRef.current.handRight?.itemId),
          );
      }
      for (const tier in result.killedTiers) {
        const count = result.killedTiers[tier];
        if (count) handleTierKilled(tier);
      }
    },
    [handleXpGained, handleEnemyKilled, handlePassiveTrigger, identity.classe],
  );

  // Começa a usar uma habilidade já "decidida" (curto alcance: toque no
  // slot; longo alcance: toque de mira no cenário). Sem `telegraphMs` na
  // definição sai na hora (fireSkill). Com `telegraphMs`, abre uma
  // PREPARAÇÃO (ver skillCast.ts): o aviso aparece no canvas e a
  // habilidade só sai quando completar — mas antes confere se ela poderia
  // sair (aprendida, cooldown, mana, arma...) e, no curto alcance, se tem
  // alvo no alcance, pra ninguém ficar carregando à toa. Nada é gasto
  // até a habilidade realmente sair.
  const beginSkill = useCallback(
    (skillId: string, aimAt: Position | null) => {
      const def = getSkillDefinition(skillId);
      if (!def) return;

      const totalMs = getPlayerTelegraphMs(def);
      if (totalMs <= 0) {
        fireSkill(skillId, aimAt);
        return;
      }

      const usable = checkSkillUsable(
        skillId,
        posRef.current,
        skillsRef.current,
        identity.classe,
        classProgressRef.current.level,
        resolveEquippedWeaponCategory(equipmentRef.current.handRight),
        effectsRef.current,
        skillCooldownsRef.current,
        performance.now(),
        hudRef.current,
        damageNumbersRef.current,
      );
      if (!usable) return;

      if (def.range === "curto") {
        const rangePx = def.rangeDistance * TILE_SIZE;
        const hasTarget = enemiesRef.current.some(
          (e) =>
            e.hp > 0 &&
            Math.hypot(e.x - posRef.current.x, e.y - posRef.current.y) <=
              rangePx,
        );
        if (!hasTarget) return;
      }

      skillCastRef.current = startSkillCast(
        skillId,
        aimAt,
        posRef.current,
        totalMs,
      );
    },
    [fireSkill, identity.classe],
  );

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

  // Fim da preparação (chamado pelo game loop) — só agora a habilidade sai
  // de verdade; fireSkill revalida tudo (cooldown, mana, alvo...) e gasta.
  const handleSkillCastComplete = useCallback(
    (cast: SkillCast) => {
      fireSkill(cast.skillId, cast.aimAt);
    },
    [fireSkill],
  );

  // Toque num slot ATIVO do SkillBarHud. Curto alcance dispara na hora,
  // na direção que o player está olhando; longo alcance só arma a mira
  // (espera o próximo toque no cenário, ver handleCanvasTap). Tocar de
  // novo na mesma habilidade já armada cancela, sem gastar nada.
  const handleActivateSkill = (skillId: string) => {
    // Preparando uma habilidade: tocar de novo na MESMA cancela (sem gastar
    // nada); qualquer outra fica bloqueada até terminar ou cancelar.
    if (skillCastRef.current) {
      if (skillCastRef.current.skillId === skillId) skillCastRef.current = null;
      return;
    }

    if (aimingSkillIdRef.current === skillId) {
      aimingSkillIdRef.current = null;
      setAimingSkillId(null);
      return;
    }

    const def = getSkillDefinition(skillId);
    if (!def) return;

    // Efeito negativo no máximo: nem arma a mira nem começa nada (ver
    // areActiveSkillsLocked). Só avisa.
    if (areActiveSkillsLocked(effectsRef.current)) {
      pushSkillsLockedMessage(posRef.current, damageNumbersRef.current);
      return;
    }

    if (def.range === "longo") {
      aimingSkillIdRef.current = skillId;
      setAimingSkillId(skillId);
      return;
    }

    beginSkill(skillId, null);
  };

  // Atalho de DEBUG (v0.6, livros de habilidade) — tecla "k" coloca no
  // inventário 1 livro de cada habilidade que ainda não foi descoberta
  // nem está na mochila, até onde couber (peso e slots). Enquanto não
  // existe uma fonte "de verdade" dos livros (loja, drop, baú...), é o
  // jeito de testar a leitura. Mesmo padrão do "j" (queimadura).
  useEffect(() => {
    const handleBookDebug = (e: KeyboardEvent) => {
      if (e.repeat || e.key.toLowerCase() !== "k") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      )
        return;

      let nextInventory = inventoryRef.current;
      let weight = attributesRef.current.secondary.peso;
      const capacity = computeCarryCapacity(attributesRef.current.primary.for);
      let gaveAny = false;
      for (const skillId of Object.keys(SKILLS)) {
        const bookId = bookIdForSkill(skillId);
        if (
          isSkillDiscovered(skillsRef.current, skillId) ||
          countItem(nextInventory, bookId) > 0
        )
          continue;
        const result = addItem(nextInventory, bookId, 1, weight, capacity);
        if (result.added <= 0) continue;
        nextInventory = result.inventory;
        weight += getItemDefinition(bookId)?.weight ?? 0;
        gaveAny = true;
      }
      if (!gaveAny) return;
      setInventory(nextInventory);
      setAttributes((prev) => ({
        ...prev,
        secondary: {
          ...prev.secondary,
          peso:
            computeInventoryWeight(nextInventory) +
            computeEquipmentWeight(equipmentRef.current),
        },
      }));
    };
    window.addEventListener("keydown", handleBookDebug);
    return () => window.removeEventListener("keydown", handleBookDebug);
  }, []);

  // Atalho de teclado 1..6 (v0.6) — mesmo caminho do toque no slot ativo
  // do SkillBarHud (handleActivateSkill: curto alcance sai na hora, longo
  // arma a mira). Ref pro handler mais recente + ref de bloqueio, assim o
  // listener é registrado uma vez só e nunca lê closure velha. Não dispara
  // com painel/diálogo/loja aberto nem enquanto o foco está num campo de
  // texto (ficha de identidade tem Nome/Idade editáveis). Slot vazio ou
  // travado não faz nada.
  const handleActivateSkillRef = useRef(handleActivateSkill);
  const skillHotkeyBlockedRef = useRef(false);
  useEffect(() => {
    handleActivateSkillRef.current = handleActivateSkill;
    skillHotkeyBlockedRef.current =
      activePanel !== null || activeDialogue !== null || craftShop !== null;
  });
  useEffect(() => {
    const handleSkillHotkey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!/^[1-6]$/.test(e.key)) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      )
        return;
      if (skillHotkeyBlockedRef.current) return;
      const slotIndex = Number(e.key) - 1;
      if (slotIndex >= countUnlockedActiveSlots(classProgressRef.current.level))
        return;
      const skillId = skillsRef.current.active[slotIndex];
      if (!skillId) return;
      handleActivateSkillRef.current(skillId);
    };
    window.addEventListener("keydown", handleSkillHotkey);
    return () => window.removeEventListener("keydown", handleSkillHotkey);
  }, []);

  // Toque no CENÁRIO (canvas do jogo) — só faz algo se tinha uma
  // habilidade de longo alcance armada esperando mira; do contrário é
  // um toque qualquer no mundo e não devia acontecer nada (ScreenGame
  // sempre chama isso, quem decide é aqui).
  const handleCanvasTap = useCallback(
    (worldX: number, worldY: number) => {
      const skillId = aimingSkillIdRef.current;
      if (!skillId) return;
      aimingSkillIdRef.current = null;
      setAimingSkillId(null);
      beginSkill(skillId, { x: worldX, y: worldY });
    },
    [beginSkill],
  );

  // Chamado pelo game loop quando um canal de coleta termina SEM ser
  // cancelado (ver useGameLoop.ts) — é aqui que o item realmente entra no
  // inventário. Mesma lógica que já existia quando a coleta era
  // instantânea, só que disparada pelo fim do canal em vez do clique.
  // Precisa estar declarado ANTES do useGameLoop (é passado pra ele).
  // As deps abaixo são todas refs — identidade estável entre renders,
  // então isso nunca recria a função de verdade; só está aqui pra
  // silenciar o aviso do exhaustive-deps.
  const handleHarvestComplete = useCallback(
    (channel: HarvestChannel) => {
      const node = resourceNodesRef.current.find(
        (n) => n.id === channel.nodeId,
      );
      if (!node) return;

      const drop = rollHarvestDrop(channel.yieldConfig);
      const capacity = computeCarryCapacity(attributesRef.current.primary.for);
      const currentWeight = attributesRef.current.secondary.peso;
      const result = addItem(
        inventoryRef.current,
        drop.itemId,
        drop.quantity,
        currentWeight,
        capacity,
      );

      if (result.added <= 0) return; // inventário sem espaço — nó continua disponível
      handleItemObtained(drop.itemId);

      setInventory(result.inventory);
      setAttributes((prev) => ({
        ...prev,
        secondary: {
          ...prev.secondary,
          peso: computeTotalWeight(result.inventory),
        },
      }));

      if (channel.isSecondary) {
        node.secondaryHarvestedAtGameMs = totalPlayedMsRef.current;
        recordEvent(
          worldEventsRef.current,
          secondaryEventId(node.id),
          totalPlayedMsRef.current,
        );
      } else {
        node.depletedAtGameMs = totalPlayedMsRef.current;
        recordEvent(
          worldEventsRef.current,
          depletedEventId(node.id),
          totalPlayedMsRef.current,
        );
      }
      setNearbyNode(null);
      setNearbyNodeLabel(null);
    },
    [
      resourceNodesRef,
      attributesRef,
      inventoryRef,
      totalPlayedMsRef,
      worldEventsRef,
    ],
  );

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
    onEffectsSync: handleEffectsSync,
    onNucleoChargeSync: handleNucleoChargeSync,
    onNucleoActiveSync: handleNucleoActiveSync,
    onPassiveTrigger: handlePassiveTrigger,
    onLightBurned: handleLightBurned,
    onNucleoBreak: handleNucleoBreak,
    onXpGained: handleXpGained,
    onEnemyKilled: handleEnemyKilled,
    onTierKilled: handleTierKilled,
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

  // Salva na hora quando atributos ou progresso mudam (level up, ponto
  // alocado), inventário muda, moedas mudam (vendeu algo), a fila de
  // craft muda (mandar craftar, coletar), ou missão muda (aceitar,
  // progredir, entregar) — essas mudanças são raras, então salvar na
  // hora não pesa.
  useEffect(() => {
    saveGame(buildSnapshot());
  }, [
    attributes,
    progress,
    inventory,
    craftQueue,
    moedas,
    questBoard,
    activeQuest,
    buildSnapshot,
  ]);

  // Posição/HP/score mudam a cada frame dentro de refs (não disparam
  // re-render), então autosave periódico + um último save ao fechar/trocar
  // de aba é o jeito de não perder esse progresso.
  //
  // isResettingRef existe só por causa do "Resetar jogo" (GameMenu): sem
  // ele, o beforeunload dispara bem na hora do window.location.reload()
  // e REGRAVA o save que acabou de ser apagado (clearSave), fazendo o
  // reset parecer que não fez nada — o autosave e o reset brigando pelo
  // mesmo localStorage. Setar essa ref antes do reload silencia os dois
  // autosaves só naquele instante.
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isResettingRef.current) saveGame(buildSnapshot());
    }, AUTOSAVE_INTERVAL_MS);

    const handleBeforeUnload = () => {
      if (!isResettingRef.current) saveGame(buildSnapshot());
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [buildSnapshot]);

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

  // Player confirmou coletar o pickup mais próximo (botão "Coletar" na
  // tela, só aparece quando nearbyPickupId != null). addItem() já
  // respeita capacidade de carga — se não couber tudo, o que sobrar
  // simplesmente continua largado no mundo com a quantidade restante.
  const handleCollectPickup = () => {
    const pickup = pickupsRef.current.find((p) => p.id === nearbyPickupId);
    if (!pickup) return;

    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const currentWeight = attributesRef.current.secondary.peso;
    const result = addItem(
      inventoryRef.current,
      pickup.itemId,
      pickup.quantity,
      currentWeight,
      capacity,
    );

    if (result.added <= 0) return; // nada coube, não faz nada (nem remove o pickup)
    handleItemObtained(pickup.itemId);

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));

    if (result.added >= pickup.quantity) {
      // coletou tudo — remove o pickup do mundo
      pickupsRef.current = pickupsRef.current.filter((p) => p.id !== pickup.id);
      setNearbyPickupId(null);
    } else {
      // coube só uma parte — o resto continua largado ali
      pickup.quantity -= result.added;
    }
  };

  // Clique no botão "Coletar" — NÃO entrega o item na hora: só COMEÇA o
  // canal (ver entities/items/world/harvestChannel.ts). A entrega
  // acontece em handleHarvestComplete (acima, antes do useGameLoop),
  // chamado pelo game loop quando o canal termina sem ser cancelado.
  const handleStartHarvest = () => {
    if (harvestChannelRef.current) return; // já colhendo algo — ignora clique duplo
    const node = resourceNodesRef.current.find((n) => n.id === nearbyNode?.id);
    if (!node) return;

    const active = getActiveYield(
      node,
      totalPlayedMsRef.current,
      equippedToolIdRef.current,
    );
    if (!active) return; // sem nada colhível agora (recarregando, ou falta ferramenta)

    harvestChannelRef.current = startHarvestChannel(
      node.id,
      active.isSecondary,
      active.yieldConfig,
      posRef.current,
      hudRef.current.hp,
    );
    setIsHarvesting(true);
  };

  // Reorganizar slots dentro do inventário (arrastar) — nunca muda o peso
  // total (mesmos itens, só de posição), então não precisa resincronizar
  // attributes.secondary.peso aqui.
  const handleMoveItem = (from: number, to: number) => {
    setInventory((prev) => moveItem(prev, from, to));
  };

  // Abre o ChestPanel do baú mais próximo agora — resolve a chave/nome/
  // tamanho NA HORA de abrir (ver comentário de `openChest` acima).
  const handleOpenChest = () => {
    if (!nearbyChest) return;
    const key = chestKey(getCurrentMapId(), nearbyChest.tx, nearbyChest.ty);
    const size = nearbyChest.size ?? CHEST_SIZE;

    // Loot escrito no mapa (ChestConfig.loot): só ADICIONA o que ainda não
    // foi entregue, nos slots livres — nunca mexe no que o player guardou.
    const delivery = applyChestLoot(
      chestsRef.current[key] ?? createEmptyChestInventory(size),
      nearbyChest,
      chestLootVersionsRef.current[key] ?? 0,
    );
    if (delivery.changed) {
      chestsRef.current = { ...chestsRef.current, [key]: delivery.inventory };
      chestLootVersionsRef.current = {
        ...chestLootVersionsRef.current,
        [key]: delivery.version,
      };
      setChests(chestsRef.current);
      setChestLootVersions(chestLootVersionsRef.current);
    }

    setOpenChest({
      key,
      name: nearbyChest.name ?? "Baú",
      size,
    });
    setActivePanel("chest");
  };

  const handleCloseChest = () => {
    setActivePanel(null);
    setOpenChest(null);
  };

  // Reorganizar slots DENTRO do baú aberto agora (arrastar) — mesmo
  // princípio de handleMoveItem, só que no Inventory do baú em vez do
  // do player.
  const handleMoveWithinChest = (from: number, to: number) => {
    if (!openChest) return;
    const key = openChest.key;
    setChests((prev) => ({
      ...prev,
      [key]: moveItem(
        prev[key] ?? createEmptyChestInventory(openChest.size),
        from,
        to,
      ),
    }));
  };

  // Player → baú: baú não tem peso/capacidade, então não precisa checar
  // nada além de ter item na origem (transferItem já cuida disso).
  const handleTransferToChest = (
    fromPlayerIndex: number,
    toChestIndex: number,
  ) => {
    if (!openChest) return;
    const key = openChest.key;
    const chestInv = chests[key] ?? createEmptyChestInventory(openChest.size);
    const result = transferItem(
      inventory,
      chestInv,
      fromPlayerIndex,
      toChestIndex,
    );
    setInventory(result.from);
    setChests((prev) => ({ ...prev, [key]: result.to }));
  };

  // Baú → player: aqui SIM precisa checar a capacidade de carga do
  // player antes — baú não pesa nada guardado, mas o item pesa assim
  // que volta pro inventário (mesma checagem de addItem, só que pra
  // transferência de slot fixo em vez de empilhamento livre). Bloqueia
  // a transferência inteira se não couber (sem transferência parcial).
  const handleTransferToPlayer = (
    fromChestIndex: number,
    toPlayerIndex: number,
  ) => {
    if (!openChest) return;
    const key = openChest.key;
    const chestInv = chests[key] ?? createEmptyChestInventory(openChest.size);
    const movingSlot = chestInv[fromChestIndex];
    if (!movingSlot) return;

    const def = getItemDefinition(movingSlot.itemId);
    if (def) {
      const currentWeight = attributes.secondary.peso;
      const capacity = computeCarryCapacity(attributes.primary.for);
      const addedWeight = def.weight * movingSlot.quantity;
      if (currentWeight + addedWeight > capacity) return; // não cabe no peso do player
    }

    const result = transferItem(
      chestInv,
      inventory,
      fromChestIndex,
      toPlayerIndex,
    );
    setChests((prev) => ({ ...prev, [key]: result.from }));
    setInventory(result.to);
  };

  // Mandar craftar uma receita — gasta o ingrediente NA HORA (senão o
  // material fica "reservado" sem sentido enquanto o pedido espera) e
  // agenda a entrega pra quando craftMs passar em tempo de jogo (ver
  // craftQueue.ts). Não entrega nada agora — o item só aparece quando o
  // jogador volta na loja e coleta (handleCollectCraftOrder, abaixo).
  const handleCraft = (recipeId: string) => {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const afterSpend = spendIngredients(inventoryRef.current, recipe);
    if (!afterSpend) return; // faltou ingrediente — botão já devia estar desabilitado, mas confere de novo

    setInventory(afterSpend);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(afterSpend) },
    }));

    setCraftQueue((prev) => {
      const next = [...prev];
      enqueueCraftOrder(next, recipe, totalPlayedMsRef.current);
      return next;
    });
  };

  // Clique em "Coletar" num pedido PRONTO do CraftPanel — tira da fila só
  // se o resultado couber no inventário; se não couber, o pedido continua
  // lá (nada se perde, o jogador tenta de novo depois de abrir espaço).
  const handleCollectCraftOrder = (orderId: string) => {
    const order = craftQueueRef.current.find((o) => o.id === orderId);
    if (!order || !isOrderReady(order, totalPlayedMsRef.current)) return;

    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const currentWeight = attributesRef.current.secondary.peso;
    const result = addItem(
      inventoryRef.current,
      order.resultItemId,
      order.resultQuantity,
      currentWeight,
      capacity,
    );

    if (result.added < order.resultQuantity) return; // não coube tudo — nada é gasto, pedido continua na fila
    handleItemObtained(order.resultItemId);

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));
    setCraftQueue((prev) => removeOrderFromQueue(prev, orderId));
  };

  // Clique em "Vender tudo" num item do SellPanel (só a Guilda compra por
  // enquanto — ver entities/items/trading/sell.ts). Instantâneo, sem
  // fila: vende TODAS as unidades desse item que o jogador tiver.
  const handleSellItem = (itemId: string) => {
    const sellable = GUILD_SELL_LIST.find((s) => s.itemId === itemId);
    if (!sellable) return;

    const result = sellAllOfItem(inventoryRef.current, sellable);
    if (!result) return; // não tinha nenhum desse item

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));
    setMoedas((prev) => prev + result.earned);
  };

  // Clique em "Aceitar" numa missão do mural — só pega se não tiver
  // nenhuma ativa ainda (1 por vez). QUEST_POOL é onde vive a definição
  // completa; ActiveQuest guarda uma CÓPIA dos dados relevantes (mesmo
  // princípio de CraftOrder), então mudar o pool depois não afeta missão
  // já aceita.
  const handleAcceptQuest = (questId: string) => {
    if (activeQuestRef.current) return; // já tem uma ativa

    const quest = QUEST_POOL.find((q) => q.id === questId);
    if (!quest) return;

    setActiveQuest({
      questId: quest.id,
      title: quest.title,
      description: quest.description,
      difficulty: quest.difficulty,
      targetRace: quest.targetRace,
      targetCount: quest.targetCount,
      progress: 0,
      reward: quest.reward,
      issuerNpcId: quest.issuerNpcId,
      issuerNpcName: quest.issuerNpcName,
    });
  };

  // Clique em "Entregar missão" — só entrega de verdade se já bateu a
  // meta. Diferente de antes, isso NÃO é mais chamado por um botão do
  // mural/QuestDetailPanel: só dispara de dentro de
  // handleInteractionButtonClick, quando o player fala com o NPC que
  // EMITIU a missão (quest.issuerNpcId) — ver ROLE_ACTION_LABEL e o
  // handler logo abaixo.
  const handleTurnInQuest = () => {
    const quest = activeQuestRef.current;
    if (!quest || quest.progress < quest.targetCount) return;

    setMoedas((prev) => prev + quest.reward);
    setActiveQuest(null);
    setIdentity((prev) =>
      prev.rank === null
        ? {
            ...prev,
            questsCompletedTowardRank: prev.questsCompletedTowardRank + 1,
          }
        : prev,
    );
    // Missão de troca de classe do tipo "entregar missões do mural" (voltar
    // a aventureiro): cada entrega conta 1.
    setClassMission((prev) =>
      prev ? advanceClassMissionDeliveries(prev, 1) : prev,
    );
  };

  // Aplica o efeito de um item consumido — separado do handler que mexe
  // no inventário/equipamento em si, porque agora tem DUAS origens
  // possíveis (botão "Usar" no grid, e tocar num slot de bolso/mão
  // esquerda), e as duas precisam do mesmo efeito. "heal" (HP) e "mana"
  // existem (ver ItemEffect em itemTypes.ts).
  const applyItemEffect = (
    effect: NonNullable<ReturnType<typeof getItemDefinition>>["effect"],
  ) => {
    if (effect?.type === "heal") {
      const hpMax = computeDerivedStats(attributesRef.current).hpMax;
      hudRef.current.hp = Math.min(hpMax, hudRef.current.hp + effect.amount);
    } else if (effect?.type === "mana") {
      const manaMax = computeDerivedStats(attributesRef.current).manaMax;
      hudRef.current.mana = Math.min(
        manaMax,
        hudRef.current.mana + effect.amount,
      );
    }
  };

  // Consumir um item com efeito (botão "Usar" no InventoryPanel) — some
  // 1 unidade do slot ao usar.
  const handleUseItem = (slotIndex: number) => {
    const slot = inventoryRef.current[slotIndex];
    if (!slot) return;

    const def = getItemDefinition(slot.itemId);
    if (!def) return;

    if (def.teachesSkillId) {
      // Livro de habilidade (v0.6): ler DESCOBRE a habilidade (passa a
      // aparecer no Livro de Habilidades pra aprender) e consome o livro.
      // Quem já conhece a habilidade não gasta o livro à toa — só avisa.
      const skillDef = getSkillDefinition(def.teachesSkillId);
      if (!skillDef) return;
      const alreadyKnown = isSkillDiscovered(skillsRef.current, skillDef.id);
      damageNumbersRef.current.push({
        id: nextDamageNumberId(),
        x: posRef.current.x,
        y: posRef.current.y - 30,
        value: 0,
        timer: 90,
        maxTimer: 90,
        isCrit: false,
        taken: true,
        text: alreadyKnown
          ? "Você já conhece essa habilidade"
          : `Habilidade descoberta: ${skillDef.name}`,
        color: alreadyKnown ? "#60a5fa" : "#4ade80",
      });
      if (alreadyKnown) return;
      setSkills((prev) => discoverSkill(prev, skillDef.id));
    } else if (def.effect) {
      applyItemEffect(def.effect);
    } else {
      return;
    }

    const nextInventory = removeItem(inventoryRef.current, slotIndex, 1);
    setInventory(nextInventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(nextInventory) },
    }));
  };

  // Equipar (arrastar OU tocar item + tocar slot, no InventoryPanel) —
  // move a pilha inteira do slot do grid pro slot de equipamento
  // (trocando com o que já estava lá, se tinha algo). Não faz nada se o
  // item não servir naquele slot (ver canEquipInSlot).
  const handleEquipItem = (fromIndex: number, slotKey: EquipmentSlotKey) => {
    const result = equipToSlot(
      inventoryRef.current,
      equipmentRef.current,
      fromIndex,
      slotKey,
    );
    setInventory(result.inventory);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      // Usa result.equipment (o valor NOVO) direto, não computeTotalWeight
      // — esse helper lê equipmentRef.current, que só fica igual a
      // result.equipment depois do próximo render (useEffect de sync),
      // então nesse exato instante ainda estaria com o equipamento
      // ANTIGO e o peso sairia errado por um cálculo (item contado zero
      // vezes, ou duas, dependendo da direção da troca).
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(result.inventory) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Desequipar — devolve pro primeiro slot vazio do inventário. Não faz
  // nada se o inventário estiver cheio (mantém equipado em vez de
  // arriscar perder o item).
  const handleUnequipItem = (slotKey: EquipmentSlotKey) => {
    const result = unequipSlot(
      inventoryRef.current,
      equipmentRef.current,
      slotKey,
    );
    setInventory(result.inventory);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(result.inventory) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Tocar num slot de bolso/mão esquerda (fora do inventário, direto no
  // HUD) — consome 1 sem precisar abrir o InventoryPanel. Mão direita e
  // slots de armadura ignoram (ver CONSUMABLE_SLOT_KEYS).
  const handleConsumeEquipped = (slotKey: EquipmentSlotKey) => {
    const result = consumeEquipped(equipmentRef.current, slotKey);
    if (!result) return;

    applyItemEffect(result.effect);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(inventoryRef.current) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Player confirmou descartar a pilha inteira de um slot (lixeira do
  // InventoryPanel, com confirmação) — o item não é destruído de
  // verdade, volta pro mundo como um ItemPickup na posição atual do
  // player, pra poder ser recolhido depois se for o caso.
  const handleConfirmDiscard = (slotIndex: number) => {
    const slot = inventoryRef.current[slotIndex];
    if (!slot) return;

    const nextInventory = removeItem(
      inventoryRef.current,
      slotIndex,
      slot.quantity,
    );

    setInventory(nextInventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(nextInventory) },
    }));

    pickupsRef.current.push(
      createItemPickup(slot.itemId, slot.quantity, posRef.current),
    );
  };

  const handleRespawn = () => {
    // Atributos e progresso não resetam no respawn — só posição (volta
    // pro início do mapa ATUAL, não necessariamente a caverna), vida,
    // inimigos e ataque
    posRef.current = getMapStartPixel();
    const respawnStats = computeDerivedStats(attributesRef.current);
    hudRef.current.hp = respawnStats.hpMax;
    hudRef.current.mana = respawnStats.manaMax;
    enemiesRef.current = spawnEnemies(
      worldEventsRef.current,
      totalPlayedMsRef.current,
    );
    // Morrer também não apaga os drops do chão (só o tempo apaga).
    attackRef.current = {
      active: false,
      cooldown: 0,
      duration: 0,
      direction: "down",
      hitFlash: 0,
      hitEnemyIds: new Set(),
      knockbackX: 0,
      knockbackY: 0,
    };
    // Efeitos de status (v0.6, parte 7) somem no respawn — renasce "limpo",
    // mesmo espírito de vida/inimigos/pickups resetando acima.
    effectsRef.current = [];
    setEffects([]);
    gameStateRef.current = "playing";
    saveGame(buildSnapshot());
  };

  // Diálogo (se algum) a mostrar ao interagir com o NPC mais próximo
  // agora — primeiro encontro, cena de rank up da Hya, fala de
  // acompanhamento, ou null (nenhum pendente, botão mostra a ação
  // normal do papel do NPC). Ver data/dialogues/index.ts pra regra
  // completa. `seenNearbyNpc` fica separado porque a entrega de missão
  // (logo abaixo) precisa saber se é ou não o primeiro encontro.
  const seenNearbyNpc = nearbyNpc
    ? hasSeenDialogue(dialoguesSeen, nearbyNpc.id)
    : false;
  // Só importa pro Arly/Bely (fala de "depois do rank F", ver
  // data/dialogues/index.ts) — chave sintética separada da de
  // seenFirstMeeting, mesmo DialoguesSeen (é só Record<string, boolean>).
  const seenPosRankF = nearbyNpc
    ? hasSeenDialogue(dialoguesSeen, `${nearbyNpc.id}_pos_rank_f`)
    : false;
  const pendingDialogueScript = nearbyNpc
    ? getDialogueScript(nearbyNpc.id, seenNearbyNpc, identity, seenPosRankF)
    : null;

  // Bate-papo puramente ambiental (ver data/dialogues/index.ts →
  // getIdleDialogue) — só existe pros papéis bloqueados por rank
  // (forja/poções/guilda). É recalculado a cada render (sorteia entre
  // algumas falas fixas), mas só é DE FATO usado quando o player clica
  // no botão "Falar" abaixo — não precisa ser estável entre renders.
  const nearbyNpcIdleDialogue = nearbyNpc
    ? getIdleDialogue(nearbyNpc.id)
    : null;

  // A missão ativa só pode ser ENTREGUE falando com quem a emitiu
  // (activeQuest.issuerNpcId) — nunca no mural, nunca pelo próprio
  // QuestDetailPanel. Isso decide se o NPC ao lado do player agora é
  // esse alguém, com a missão já pronta pra entregar.
  const readyQuestForNearbyNpc =
    nearbyNpc &&
    activeQuest &&
    activeQuest.issuerNpcId === nearbyNpc.id &&
    activeQuest.progress >= activeQuest.targetCount
      ? activeQuest
      : null;

  // Só oferece o botão extra de "Falar" quando NENHUM diálogo
  // obrigatório está pendente (rank up, acompanhamento, missão
  // principal 2 etc. já cobrem a interação sozinhos — ver
  // pendingDialogueScript acima) e não tem missão pronta pra entregar
  // com esse NPC (entrega continua tendo prioridade, como sempre teve).
  // Sem essa opção, o player era jogado direto pro painel funcional
  // assim que virava aventureiro verificado, sem chance de só
  // conversar.
  const canChatCasually =
    nearbyNpcIdleDialogue !== null &&
    !pendingDialogueScript &&
    !(readyQuestForNearbyNpc && seenNearbyNpc);

  const handleTalkCasually = () => {
    if (nearbyNpcIdleDialogue) setActiveDialogue(nearbyNpcIdleDialogue);
  };

  const handleInteractionButtonClick = () => {
    if (!nearbyNpc) return;

    // Entrega da missão ativa — prioridade sobre QUALQUER fala de
    // acompanhamento (ex: a Hya perguntando quantas missões faltam) e
    // sobre a ação normal do papel do NPC (ex: a Recepcionista abriria
    // o SellPanel por padrão). A ÚNICA coisa que ainda vem na frente é
    // o primeiro encontro (!seenNearbyNpc) — ele só acontece uma vez na
    // vida do save, então não faz sentido pular ele por causa de uma
    // missão.
    if (readyQuestForNearbyNpc && seenNearbyNpc) {
      handleTurnInQuest();
      setActiveDialogue({
        npcId: nearbyNpc.id,
        npcDisplayName: nearbyNpc.name,
        lines: [
          npcLine(
            `Missão entregue! Recompensa: ${readyQuestForNearbyNpc.reward} moedas.`,
          ),
        ],
      });
      return;
    }

    if (pendingDialogueScript) {
      setActiveDialogue(pendingDialogueScript);
      return;
    }

    // Craft/venda ficam bloqueados até virar aventureiro verificado
    // (rank F) — ver playerIdentity.ts. Mostra uma fala curta de
    // recusa em vez de abrir o painel.
    if (
      ROLES_REQUIRING_RANK.includes(nearbyNpc.role) &&
      !isVerifiedAdventurer(identity)
    ) {
      setActiveDialogue({
        npcId: nearbyNpc.id,
        npcDisplayName: nearbyNpc.name,
        lines: [
          npcLine(
            "Não posso aceitar seu pedido, vire um aventureiro verificado primeiro.",
          ),
        ],
      });
      return;
    }

    setCraftShop(nearbyNpc.role);
  };

  // Lista de missões pra mostrar no QuestTracker (canto esquerdo): a
  // missão do mural (se tiver uma ativa) + a missão principal da
  // Recepcionista (virar aventureiro verificado, enquanto sem rank) +
  // a missão principal 2 (limpar o andar 1, enquanto ativa/pronta pra
  // entregar). Todas entregam com NPC, nunca sozinhas.
  const trackedQuests: TrackedQuestView[] = [];
  if (activeQuest) {
    trackedQuests.push({
      id: activeQuest.questId,
      title: activeQuest.title,
      description: activeQuest.description,
      difficulty: activeQuest.difficulty,
      progress: activeQuest.progress,
      target: activeQuest.targetCount,
      rewardLabel: `${activeQuest.reward} moedas`,
      turnInHint: `Fale com ${activeQuest.issuerNpcName} pra entregar`,
    });
  }
  // Missão de troca de classe em andamento (v0.6).
  if (classMission) {
    const missionDef = getClassChangeMission(classMission.targetClassId);
    if (missionDef) {
      trackedQuests.push({
        id: missionDef.id,
        title: missionDef.title,
        description: missionDef.description,
        progress: classMission.progress,
        target: getMissionTarget(missionDef),
        rewardLabel: !missionDef.rewardSkillId
          ? "Nova classe"
          : hasClaimedClassReward(classRewardsClaimed, missionDef.targetClassId)
            ? "Nova classe (a habilidade só vale na 1ª vez)"
            : "Nova classe e uma habilidade comum",
        turnInHint: isClassMissionComplete(classMission)
          ? "Missão completa — fale com a Recepcionista da guilda para entregar"
          : getMissionHint(missionDef),
      });
    }
  }
  // Só aparece no tracker DEPOIS que o player fala com a Recepcionista
  // pela primeira vez — antes disso a missão "virar aventureiro
  // verificado" nem existe pra ele, não faz sentido já rastrear.
  if (
    hasSeenDialogue(dialoguesSeen, "recepcionista_guilda") &&
    !isVerifiedAdventurer(identity)
  ) {
    trackedQuests.push({
      id: "aventureiro_verificado",
      title: "Aventureiro Verificado",
      description:
        "Entregue missões do mural com a Recepcionista da Guilda até ganhar a confiança dela.",
      progress: identity.questsCompletedTowardRank,
      target: QUESTS_REQUIRED_FOR_RANK_F,
      rewardLabel: "Libera compra e venda em toda a cidade",
      turnInHint: "Fale com a Recepcionista da Guilda ao completar",
    });
  }
  // Missão principal 2 — aparece assim que a Hya dá a missão (ativa),
  // e continua visível mesmo depois do andar limpo (ready_to_report),
  // já que a entrega de verdade ainda depende de falar com ela (roteiro
  // de relatório ainda não escrito, ver data/dialogues/index.ts).
  if (
    identity.mainQuest2Status === "active" ||
    identity.mainQuest2Status === "ready_to_report"
  ) {
    const targetFloor = LABIRINTO_FLOORS.find(
      (f) => f.andar === MAIN_QUEST_2_TARGET_ANDAR,
    );
    const totalRooms = targetFloor?.rooms.length ?? 0;
    const completedCount = targetFloor
      ? targetFloor.rooms.filter((r) =>
          labirintoProgress.completedRooms.includes(r.mapId),
        ).length
      : 0;
    trackedQuests.push({
      id: "ecos_do_primeiro_andar",
      title: "Ecos do Primeiro Andar",
      description:
        "Conclua todas as salas do primeiro andar da Torre e volte pra dar um relatório à Hya.",
      progress: completedCount,
      target: totalRooms,
      rewardLabel: "Avança a missão principal",
      turnInHint:
        identity.mainQuest2Status === "ready_to_report"
          ? "Andar limpo — fale com a Recepcionista da Guilda pra entregar o relatório"
          : "Fale com a Recepcionista da Guilda ao completar todas as salas",
    });
  }
  const selectedTrackedQuest =
    trackedQuests.find((q) => q.id === selectedQuestId) ?? null;

  // Efeitos do anel/painel: o do núcleo equipado (positivo, aceso em combate
  // / pausado fora) + os efeitos de status normais do player.
  const nucleoEffect = getNucleoEffect(equipment.nucleo, nucleoActive);
  const ringEffects = nucleoEffect ? [nucleoEffect, ...effects] : effects;
  // Passivas equipadas — bolinhas fixas do anel (ver passiveBonuses.ts).
  const equippedPassives = getEquippedPassives(skills);
  // Algum efeito negativo no nível máximo → habilidades ativas travadas.
  const skillsLocked = areActiveSkillsLocked(effects);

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
        effectLocked={skillsLocked}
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
        effectLocked={skillsLocked}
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
      {(() => {
        // Antes: "Coletar/Cortar/Minerar" (perto de pickup/nó) e a ação
        // do NPC (Falar/Craft/Vender/Entregar missão) podiam aparecer
        // JUNTOS, exatamente no mesmo lugar da tela — os dois botões
        // ficavam um em cima do outro. Agora, quando os DOIS são
        // válidos ao mesmo tempo (ex: item caído perto de um NPC), os
        // dois aparecem — só que EMPILHADOS (NPC embaixo, coleta em
        // cima), então nenhuma das duas ações fica escondida/perdida.
        const npcButton =
          nearbyNpc !== null &&
          craftShop === null &&
          activeDialogue === null ? (
            <>
              {canChatCasually && (
                <button
                  className={styles.craft_reopen_button}
                  onClick={handleTalkCasually}
                  type="button"
                >
                  Falar
                </button>
              )}
              {nearbyNpc.role === "guilda" &&
                classMission &&
                isClassMissionComplete(classMission) && (
                  <button
                    className={styles.craft_reopen_button}
                    onClick={handleCompleteClassMission}
                    type="button"
                  >
                    Entregar missão de classe
                  </button>
                )}
              {nearbyNpc.role === "guilda" &&
                isVerifiedAdventurer(identity) && (
                  <button
                    className={styles.craft_reopen_button}
                    onClick={() => setActivePanel("classChoice")}
                    type="button"
                  >
                    Mudar de Classe
                  </button>
                )}
              <button
                className={styles.craft_reopen_button}
                onClick={handleInteractionButtonClick}
                type="button"
              >
                {readyQuestForNearbyNpc && seenNearbyNpc
                  ? "Entregar missão"
                  : pendingDialogueScript
                    ? "Falar"
                    : ROLE_ACTION_LABEL[nearbyNpc.role]}
              </button>
            </>
          ) : null;

        const collectButton = isHarvesting ? null : nearbyPickupId !== null ? (
          <button
            className={styles.collect_button}
            onClick={handleCollectPickup}
            type="button"
          >
            Coletar
          </button>
        ) : nearbyNode !== null && nearbyNodeLabel !== null ? (
          <button
            className={styles.collect_button}
            onClick={handleStartHarvest}
            type="button"
          >
            {nearbyNodeLabel}
          </button>
        ) : null;

        // Baú — mesmo princípio do NPC (não abre por cima de outro
        // painel/diálogo já aberto); entra na MESMA pilha, então um
        // baú perto de um NPC ou de um item no chão mostra os dois
        // botões, não some um pelo outro.
        const chestButton =
          nearbyChest !== null &&
          craftShop === null &&
          activeDialogue === null &&
          activePanel === null ? (
            <button
              className={styles.craft_reopen_button}
              onClick={handleOpenChest}
              type="button"
            >
              Abrir {nearbyChest.name ?? "baú"}
            </button>
          ) : null;

        if (!npcButton && !collectButton && !chestButton) return null;

        return (
          <div className={styles.action_button_stack}>
            {collectButton}
            {chestButton}
            {npcButton}
          </div>
        );
      })()}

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
      />

      <InventoryPanel
        open={activePanel === "inventory"}
        onClose={() => setActivePanel(null)}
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
      />
      <StatusPanel
        open={activePanel === "status"}
        onClose={() => setActivePanel(null)}
        attributes={attributes}
        progress={progress}
        skills={skills}
        handRightItemId={equipment.handRight?.itemId ?? null}
        furia={nucleoActive ? getNucleoFuria(equipment.nucleo) : null}
        effects={effects}
        onAllocate={handleAllocate}
      />
      <SkillBookPanel
        open={activePanel === "skills"}
        onClose={() => setActivePanel(null)}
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
      />
      <LeftHudStack>
        <EffectRingHud
          effects={ringEffects}
          passives={equippedPassives}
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
