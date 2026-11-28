// Habilidades equipadas/aprendidas, progresso da CLASSE atual (level, XP e pontos
// de habilidade), efeitos de status ativos e o núcleo ligado em combate.
// Tudo que mexia nesses estados vivia solto no GamePage; os refs-espelho
// continuam existindo porque o game loop e o fireSkill leem a 60fps.
import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { grantPassiveXp } from "../../../entities/skills/passiveXp";
import type { PassiveXpTrigger } from "../../../entities/skills/skillTypes";
import { DEFAULT_PLAYER_SKILLS, countUnlockedActiveSlots, equipSkill, unequipSkill, isSkillLearned, canLevelUpSkill, gainSkillXp, SKILL_XP_PER_USE, learnSkill, levelUpSkill, type PlayerSkills, type SkillSlotType } from "../../../entities/player/playerSkills";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";
import { SKILL_RARITY_COST } from "../../../entities/skills/skillRarity";
import { canLearnSkillWithClass } from "../../../entities/skills/getSkillPowerMultiplier";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import type { Meters } from "../../../entities/effects/elementMeter";
import { DEFAULT_CLASS_PROGRESS, type ClassProgress } from "../../../entities/player/classProgress";
import { type PlayerIdentity } from "../../../entities/player/playerIdentity";
import {
  DEFAULT_LIGHT_AXIS,
  sanitizeLightAxis,
  shiftAxis,
  type AxisElement,
} from "../../../entities/affinity/lightAxis";
import {
  computeElementPower,
  getEffectiveAffinity,
  nextUsableElement,
  resolveActiveElement,
  resolveDrawnAffinity,
  sanitizeSelectedElement,
  type ElementAffinity,
  type PlayerElement,
  type PrimaryElement,
} from "../../../entities/affinity/affinity";
import type { SaveData } from "../../../entities/save/saveGame";

export function usePlayerSkills({
  savedGame,
  identity,
  setIdentity,
}: {
  savedGame: SaveData | null;
  identity: PlayerIdentity;
  setIdentity: Dispatch<SetStateAction<PlayerIdentity>>;
}) {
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

  // Afinidade SORTEADA com os elementos primários (v0.6, parte 13 — ver
  // entities/affinity/affinity.ts). null = ainda não sorteou (Aventureiro). O
  // que VALE agora depende da classe (getEffectiveAffinity), por isso o
  // sorteio fica guardado separado e nunca é sobrescrito.
  const [affinity, setAffinity] = useState<ElementAffinity | null>(
    savedGame?.affinity ?? null,
  );
  const affinityRef = useRef<ElementAffinity | null>(affinity);

  // Elemento escolhido no seletor (parte 14). null = nunca escolheu: vale o
  // padrão (elemento principal, ou Água no Aventureiro). `activeElement` é o que
  // vale DE VERDADE agora (escolha inválida cai no padrão — ver
  // resolveActiveElement) e `activeElementRef` é o espelho lido a 60fps (tiro do
  // cajado, habilidades).
  const [selectedElement, setSelectedElement] = useState<PrimaryElement | null>(
    () => sanitizeSelectedElement(savedGame?.selectedElement),
  );
  const selectedElementRef = useRef<PrimaryElement | null>(selectedElement);
  const activeElement = resolveActiveElement(
    identity.classe,
    affinity,
    selectedElement,
  );
  const activeElementRef = useRef<PrimaryElement>(activeElement);
  useEffect(() => {
    activeElementRef.current = activeElement;
  }, [activeElement]);
  // O elemento em uso + o quanto ele vale (força e afinidade, parte 14b) — o que
  // o disparo das habilidades lê. Muda com a escolha, a classe e o sorteio.
  const elementPower = computeElementPower(identity.classe, affinity, activeElement);
  const activeElementUseRef = useRef<PlayerElement>({
    element: activeElement,
    ...elementPower,
  });
  useEffect(() => {
    activeElementUseRef.current = {
      element: activeElement,
      force: elementPower.force,
      affinityPct: elementPower.affinityPct,
    };
  }, [activeElement, elementPower.force, elementPower.affinityPct]);

  // Eixo Luz/Trevas (parte 17): a Luz (0 a 100, Trevas = 100 − Luz). Começa
  // 50/50; usar a Bola de Luz / Área de Trevas desloca 5 pontos. Sem decaimento.
  const [lightAxis, setLightAxis] = useState<number>(() =>
    sanitizeLightAxis(savedGame?.lightAxis ?? DEFAULT_LIGHT_AXIS),
  );
  const lightAxisRef = useRef<number>(lightAxis);
  // Devolve a Luz nova (pro aviso na tela). O ref é atualizado na hora: o
  // próximo disparo já lê o eixo novo.
  const handleAxisShift = (used: AxisElement): number => {
    const next = shiftAxis(lightAxisRef.current, used);
    lightAxisRef.current = next;
    setLightAxis(next);
    return next;
  };

  // Botão / tecla B do seletor: próximo elemento com mais de 10% de afinidade.
  // Devolve o novo elemento, ou null se não mudou (só um elemento usável).
  const handleCycleElement = (): PrimaryElement | null => {
    const effective = getEffectiveAffinity(identity.classe, affinityRef.current);
    if (!effective) return null;
    const current = resolveActiveElement(
      identity.classe,
      affinityRef.current,
      selectedElementRef.current,
    );
    const next = nextUsableElement(effective, current);
    if (next === current) return null;
    selectedElementRef.current = next;
    activeElementRef.current = next;
    // já no mesmo toque: o próximo disparo lê o elemento novo com a força dele
    activeElementUseRef.current = {
      element: next,
      ...computeElementPower(identity.classe, affinityRef.current, next),
    };
    setSelectedElement(next);
    return next;
  };

  // Troca de classe (v0.6, parte 10) — perde a classe atual, zera
  // level/XP/pontos de habilidade DA CLASSE (não do personagem).
  // Habilidades já aprendidas continuam, só o quanto rendem muda (ver
  // getSkillPowerMultiplier.ts).
  const applyClassChange = (classId: string) => {
    setIdentity((prev) => ({ ...prev, classe: classId }));
    setClassProgress(DEFAULT_CLASS_PROGRESS);
    classProgressRef.current = DEFAULT_CLASS_PROGRESS;

    // Afinidade (parte 13): sorteia UMA vez, na primeira troca pra uma classe
    // de verdade. Já tem sorteio ou virou Aventureiro = não muda nada. Lê o
    // ref (e não um updater do setState) porque o sorteio usa Math.random e
    // um updater pode rodar duas vezes.
    const nextAffinity = resolveDrawnAffinity(classId, affinityRef.current);
    if (nextAffinity !== affinityRef.current) {
      affinityRef.current = nextAffinity;
      setAffinity(nextAffinity);
      // Sorteio novo: a escolha antiga não vale mais, volta pro padrão (o
      // elemento principal sorteado).
      selectedElementRef.current = null;
      setSelectedElement(null);
    }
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

  // Medidores de elemento (v0.6, parte 5 — ver effects/elementMeter.ts): mesmo
  // padrão ref-espelho. O loop muta elementMetersRef a 60fps (decaimento fora
  // de combate) e só chama onMetersSync de tempos em tempos / quando algo muda
  // de faixa, pra a barra do painel acompanhar sem re-renderizar todo frame.
  const [elementMeters, setElementMeters] = useState<Meters>(
    savedGame?.elementMeters ?? {},
  );
  const elementMetersRef = useRef<Meters>(elementMeters);
  useEffect(() => {
    elementMetersRef.current = elementMeters;
  }, [elementMeters]);
  const handleMetersSync = useCallback(
    (next: Meters) => {
      setElementMeters(next);
    },
    [setElementMeters],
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
  // XP de habilidade de longo alcance (parte 6): o projétil avisa quando
  // ACERTA (id → alvos, teto 3 por impacto). gainSkillXp ignora o que não
  // está aprendido (ex: o tiro do cajado).
  const handleSkillHits = useCallback(
    (hits: Record<string, number>) => {
      setSkills((prev) => {
        let next = prev;
        for (const [skillId, targets] of Object.entries(hits)) {
          next = gainSkillXp(next, skillId, SKILL_XP_PER_USE * targets);
        }
        return next;
      });
    },
    [setSkills],
  );

  const handleLevelUpSkill = (skillId: string) => {
    const def = getSkillDefinition(skillId);
    if (!def) return;
    const cost = SKILL_RARITY_COST[def.rarity];
    if (classProgress.skillPoints < cost) return;
    if (!canLevelUpSkill(skills, skillId, identity.classe)) return; // XP ainda não encheu (ou já no nível máximo)

    setSkills((prev) => levelUpSkill(prev, skillId, identity.classe));
    setClassProgress((prev) => ({
      ...prev,
      skillPoints: prev.skillPoints - cost,
    }));
  };

  return {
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
  };
}
