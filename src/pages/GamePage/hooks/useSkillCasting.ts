// Lançar habilidades do player: projéteis, efeitos visuais, cooldowns, preparação
// (telegraph), mira de longo alcance, fireSkill/beginSkill, atalhos 1..6 e a
// tecla de debug dos livros. Os refs (projéteis, cooldowns, cast) são lidos
// pelo game loop e pelo canvas a 60fps.
import { getStaffAttack } from "../../../entities/items/staff";
import type { SkillZone } from "../../../entities/skills/skillZone";
import { useCallback, useEffect, useRef, useState, type RefObject, type Dispatch, type SetStateAction } from "react";
import { getKillWeapon, type KillWeapon } from "../../../entities/items/staff";
import { computeBaseStats } from "../../../entities/player/totalStats";
import { getWeaponStats } from "../../../entities/items/weaponStats";
import type { PassiveXpTrigger } from "../../../entities/skills/skillTypes";
import type { PlayerElement } from "../../../entities/affinity/affinity";
import { getEquipmentConflict } from "../../../entities/combat/elementCycle";
import type { AxisElement } from "../../../entities/affinity/lightAxis";
import { getBowAttack, skipBowReload, type BowCycle } from "../../../entities/items/bow";
import { applyElementUse, applyExhaustionUse, type Meters } from "../../../entities/effects/elementMeter";
import type { AttackState, DamageNumber, Direction, GameKeys, HudState, Position } from "../../../types/game";
import type { Enemy } from "../../../entities/enemies/enemyTypes";
import { type PlayerAttributes } from "../../../entities/player/playerAttributes";
import { countUnlockedActiveSlots, isSkillDiscovered, gainSkillXp, SKILL_XP_PER_USE, type PlayerSkills } from "../../../entities/player/playerSkills";
import { getSkillDefinition, SKILLS } from "../../../entities/skills/skillRegistry";
import { bookIdForSkill } from "../../../entities/items/definitions/livros";
import { activateSkill, checkSkillUsable, resolveEquippedWeaponCategory } from "../../../entities/skills/activateSkill";
import { getPlayerTelegraphMs, startSkillCast, type SkillCast } from "../../../entities/skills/skillCast";
import type { Projectile } from "../../../entities/skills/projectile";
import type { SkillEffectInstance } from "../../../entities/skills/skillEffects";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import { type ClassProgress } from "../../../entities/player/classProgress";
import { TILE_SIZE } from "../../../data/map";
import { PLAYER_CONFIG } from "../../../entities/player/player";
import type { Inventory } from "../../../entities/items/itemTypes";
import { getItemDefinition } from "../../../entities/items/itemRegistry";
import { addItem, computeInventoryWeight, countItem } from "../../../entities/items/inventory";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import { computeEquipmentWeight } from "../../../entities/items/equipment";
import { computeCarryCapacity } from "../../../entities/items/weight";
import { type ItemPickup } from "../../../entities/items/world/itemPickup";
import type { NpcRole } from "../../../data/maps";
import type { EnemyRace } from "../../../data/maps/types";
import { type PlayerIdentity } from "../../../entities/player/playerIdentity";
import type { DialogueScript } from "../../../entities/dialogue/dialogueTypes";
import { useRotatePause } from "./useRotatePause";
import type { ActivePanel } from "../types";

export function useSkillCasting({
  keysRef,
  identity,
  equipmentRef,
  attributesRef,
  skillsRef,
  classProgressRef,
  effectsRef,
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
  skillZonesRef,
  elementMetersRef,
  setElementMeters,
  activeElementUseRef,
  onCycleElement,
  lightAxisRef,
  onAxisShift,
  onToggleArrow,
  bowCycleRef,
  handleXpGained,
  handlePassiveTrigger,
  handleEnemyKilled,
  handleTierKilled,
  activePanel,
  activeDialogue,
  craftShop,
}: {
  keysRef: RefObject<GameKeys>;
  identity: PlayerIdentity;
  equipmentRef: RefObject<EquipmentState>;
  attributesRef: RefObject<PlayerAttributes>;
  skillsRef: RefObject<PlayerSkills>;
  classProgressRef: RefObject<ClassProgress>;
  effectsRef: RefObject<ActiveEffect[]>;
  skillZonesRef: RefObject<SkillZone[]>; // zonas no chão abertas por habilidade (parte 8)
  elementMetersRef: RefObject<Meters>;
  posRef: RefObject<{ x: number; y: number }>;
  directionRef: RefObject<Direction>;
  attackRef: RefObject<AttackState>;
  enemiesRef: RefObject<Enemy[]>;
  damageNumbersRef: RefObject<DamageNumber[]>;
  hudRef: RefObject<HudState>;
  pickupsRef: RefObject<ItemPickup[]>;
  inventoryRef: RefObject<Inventory>;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  setSkills: Dispatch<SetStateAction<PlayerSkills>>;
  setEffects: Dispatch<SetStateAction<ActiveEffect[]>>;
  setElementMeters: Dispatch<SetStateAction<Meters>>;
  // Elemento que o jogador está usando (seletor, parte 14) e a troca dele (tecla B).
  activeElementUseRef: RefObject<PlayerElement>;
  onCycleElement: () => void;
  // Eixo Luz/Trevas (parte 17): a Luz atual e o deslocamento ao usar uma rara.
  lightAxisRef: RefObject<number>;
  onAxisShift: (used: AxisElement) => number;
  // Troca o tipo de flecha do arco (tecla V, parte 19).
  onToggleArrow: () => void;
  // Ciclo do arco (parte 20): o TIPO de flecha em uso é a build das habilidades do Arqueiro.
  bowCycleRef: RefObject<BowCycle>;
  handleXpGained: (amount: number) => void;
  handlePassiveTrigger: (trigger: PassiveXpTrigger, count: number) => void;
  handleEnemyKilled: (race: EnemyRace, count: number, weapon: KillWeapon) => void;
  handleTierKilled: (tier: string) => void;
  activePanel: ActivePanel | null;
  activeDialogue: DialogueScript | null;
  craftShop: NpcRole | null;
}) {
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
        effectsRef.current, // Exaustão (parte 7) tira FOR: o dano base da habilidade acompanha
      );

      // Elemento em uso AGORA, com o conflito de equipamento (parte 16) olhando o
      // que está equipado neste momento.
      const elementNow = activeElementUseRef.current;
      const playerElement: PlayerElement = {
        ...elementNow,
        conflict:
          getEquipmentConflict(elementNow.element, equipmentRef.current) !== null,
      };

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
        // base MÁGICA: dano mágico (INT × 1,5) + dano do cajado, se for ele na mão
        // (ou do arco: a build mágica do Arqueiro, parte 20, usa o dano do arco)
        castStats.magicDamage +
          (getStaffAttack(equipmentRef.current.handRight?.itemId)?.damage ??
            getBowAttack(equipmentRef.current.handRight?.itemId)?.damage ??
            0),
        // base FÍSICA da fórmula: dano do jogador (FOR) + dano da arma na mão
        castStats.damage +
          getWeaponStats(equipmentRef.current.handRight?.itemId).damage,
        skillCooldownsRef.current,
        performance.now(),
        enemiesRef.current,
        damageNumbersRef.current,
        projectilesRef.current,
        skillZonesRef.current,
        hudRef.current,
        pickupsRef.current,
        skillEffectsRef.current,
        {
          chance: castStats.critChance,
          multiplier: castStats.critDamageMultiplier,
        },
        playerElement,
        lightAxisRef.current,
        bowCycleRef.current.arrowType,
      );
      if (!result.fired) return;

      // Recuo (parte 20b): termina mais cedo a recarga das flechas em andamento.
      if (result.reloadSkipMs) {
        skipBowReload(
          bowCycleRef.current,
          (result.reloadSkipMs / 1000) * 60,
          getBowAttack(equipmentRef.current.handRight?.itemId)?.arrowsPerCycle ?? 5,
        );
      }

      // Eixo Luz/Trevas (parte 17): usar a rara desloca o eixo 5 pontos pro lado
      // dela; o aviso mostra como ficou (já com o novo valor).
      if (result.axisShift) {
        const luz = onAxisShift(result.axisShift);
        damageNumbersRef.current.push({
          id: nextDamageNumberId(),
          x: posRef.current.x,
          y: posRef.current.y - 46,
          value: 0,
          timer: 60,
          maxTimer: 60,
          isCrit: false,
          taken: true,
          text: `Luz ${luz}% · Trevas ${100 - luz}%`,
          color: result.axisShift === "luz" ? "#facc15" : "#a78bfa",
        });
      }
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
      // XP da habilidade só quando ACERTA, por alvo (teto 3): o golpe de
      // curto alcance já sabe agora; o projétil dá o dele no impacto.
      if (result.skillXpTargets > 0)
        setSkills((prev) =>
          gainSkillXp(prev, skillId, SKILL_XP_PER_USE * result.skillXpTargets),
        );
      // Conflito de elementos (parte 16): aviso na tela quando o equipamento de
      // elemento oposto cortou o dano da habilidade elementar (o corte em si
      // acontece no activateSkill).
      if (playerElement.conflict && skillDef?.elementFollowsPlayer) {
        damageNumbersRef.current.push({
          id: nextDamageNumberId(),
          x: posRef.current.x,
          y: posRef.current.y - 62,
          value: 0,
          timer: 70,
          maxTimer: 70,
          isCrit: false,
          taken: true,
          text: "Conflito de elementos! −50% de dano",
          color: "#f59e0b",
        });
      }
      // Elemento (parte 5): usar a habilidade soma ao medidor do elemento e
      // aplica o efeito positivo dele; se o medidor chegou em 100, o efeito
      // negativo entra (applyElementUse faz a conta toda).
      if (result.elementUse) {
        const used = applyElementUse(
          effectsRef.current,
          elementMetersRef.current,
          result.elementUse.element,
          result.elementUse.meterGain,
          result.elementUse.strength,
        );
        effectsRef.current = used.effects;
        elementMetersRef.current = used.meters;
        setEffects(used.effects);
        setElementMeters(used.meters);
        const popup = (text: string, color: string, dy: number) =>
          damageNumbersRef.current.push({
            id: nextDamageNumberId(),
            x: posRef.current.x,
            y: posRef.current.y - dy,
            value: 0,
            timer: 60,
            maxTimer: 60,
            isCrit: false,
            taken: true,
            text,
            color,
          });
        if (used.positiveName) popup(`${used.positiveName}!`, "#4ade80", 30);
        if (used.overloadName) popup(`${used.overloadName}!`, "#f87171", 46);
      }
      // Exaustão (parte 7): habilidade física soma ao medidor de Exaustão; em
      // 100 o corpo cobra (−FOR/−DES até o medidor baixar de 50).
      if (result.exhaustionGain > 0) {
        const tired = applyExhaustionUse(
          effectsRef.current,
          elementMetersRef.current,
          result.exhaustionGain,
        );
        effectsRef.current = tired.effects;
        elementMetersRef.current = tired.meters;
        setEffects(tired.effects);
        setElementMeters(tired.meters);
        if (tired.overloadName)
          damageNumbersRef.current.push({
            id: nextDamageNumberId(),
            x: posRef.current.x,
            y: posRef.current.y - 46,
            value: 0,
            timer: 60,
            maxTimer: 60,
            isCrit: false,
            taken: true,
            text: `${tired.overloadName}!`,
            color: "#f87171",
          });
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
    [handleXpGained, handleEnemyKilled, handlePassiveTrigger, identity.classe, activeElementUseRef, lightAxisRef, onAxisShift, bowCycleRef, classProgressRef, effectsRef, skillZonesRef, elementMetersRef, handleTierKilled, setEffects, setElementMeters, setSkills, skillsRef, attackRef, attributesRef, damageNumbersRef, directionRef, enemiesRef, equipmentRef, hudRef, pickupsRef, posRef],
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
        skillCooldownsRef.current,
        performance.now(),
        hudRef.current,
        damageNumbersRef.current,
        lightAxisRef.current,
        bowCycleRef.current.arrowType,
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
    [fireSkill, identity.classe, classProgressRef, lightAxisRef, bowCycleRef, skillsRef, damageNumbersRef, enemiesRef, equipmentRef, hudRef, posRef],
  );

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
  }, [skillsRef, attributesRef, equipmentRef, inventoryRef, setAttributes, setInventory]);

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
  }, [classProgressRef, skillsRef]);

  // Atalho B (parte 14): troca o elemento (próximo com mais de 10% de
  // afinidade). Mesmas regras do 1..6: não dispara com painel/diálogo/loja aberto
  // nem com o foco num campo de texto.
  const onCycleElementRef = useRef(onCycleElement);
  const onToggleArrowRef = useRef(onToggleArrow);
  useEffect(() => {
    onCycleElementRef.current = onCycleElement;
    onToggleArrowRef.current = onToggleArrow;
  });
  useEffect(() => {
    const handleElementHotkey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const hotkey = e.key.toLowerCase();
      if (hotkey !== "b" && hotkey !== "v") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      )
        return;
      if (skillHotkeyBlockedRef.current) return;
      // B = elemento (parte 14); V = tipo de flecha do arco (parte 19)
      if (hotkey === "b") onCycleElementRef.current();
      else onToggleArrowRef.current();
    };
    window.addEventListener("keydown", handleElementHotkey);
    return () => window.removeEventListener("keydown", handleElementHotkey);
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

  return {
    aimingSkillId,
    projectilesRef,
    skillEffectsRef,
    skillCooldownsRef,
    skillCastRef,
    pausedRef,
    handleSkillCastComplete,
    handleActivateSkill,
    handleCanvasTap,
  };
}
