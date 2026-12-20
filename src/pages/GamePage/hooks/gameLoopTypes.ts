// Argumentos do useGameLoop (refs do estado vivo + callbacks pro GamePage).
import type { SkillZone } from "../../../entities/skills/skillZone";
import type { AttackState, DamageNumber, GameKeys, GameState, HudState, Position } from "../../../types/game";
import type { Enemy } from "../../../entities/enemies/enemyTypes";
import type { EnemyRace } from "../../../data/maps/types";
import type { PlayerAttributes } from "../../../entities/player/playerAttributes";
import type { PlayerSkills } from "../../../entities/player/playerSkills";
import type { PassiveXpTrigger } from "../../../entities/skills/skillTypes";
import { type KillWeapon } from "../../../entities/items/staff";
import { type SpawnDen } from "../../../entities/enemies/spawnDen";
import { type Portal } from "../../../data/maps";
import { type ItemPickup } from "../../../entities/items/world/itemPickup";
import type { ChestConfig } from "../../../data/maps/types";
import { type ResourceNodeState } from "../../../entities/items/world/resourceNode";
import { type HarvestChannel } from "../../../entities/items/world/harvestChannel";
import { type SkillCast } from "../../../entities/skills/skillCast";
import { type WorldEvents } from "../../../entities/world/worldEvents";
import type { NpcConfig } from "../../../data/maps";
import { type CombatState } from "../../../entities/combat/combatState";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import type { PlayerProgress } from "../../../entities/player/playerProgress";
import type { Meters } from "../../../entities/effects/elementMeter";
import type { PrimaryElement } from "../../../entities/affinity/affinity";
import type { BowCycle, BowHudState } from "../../../entities/items/bow";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import { type SkillEffectInstance } from "../../../entities/skills/skillEffects";
import type { Projectile } from "../../../entities/skills/projectile";

export type GameLoopArgs = {
  posRef: React.RefObject<Position>;
  keysRef: React.RefObject<GameKeys>;
  attackRef: React.RefObject<AttackState>;
  enemiesRef: React.RefObject<Enemy[]>;
  directionRef: React.RefObject<string>;
  hudRef: React.RefObject<HudState>;
  damageNumbersRef: React.RefObject<DamageNumber[]>;
  gameStateRef: React.RefObject<GameState>;
  // true = o aviso "gire o aparelho" está na tela (ver useRotatePause.ts):
  // o loop segue contando o tempo mas NÃO avança nada do jogo.
  pausedRef: React.RefObject<boolean>;
  attributesRef: React.RefObject<PlayerAttributes>;
  // Habilidades equipadas — o loop lê só pra somar o bônus das PASSIVAS
  // nos stats (ver entities/skills/passiveBonuses.ts).
  skillsRef: React.RefObject<PlayerSkills>;
  densRef: React.RefObject<SpawnDen[]>;
  pickupsRef: React.RefObject<ItemPickup[]>;
  resourceNodesRef: React.RefObject<ResourceNodeState[]>;
  harvestChannelRef: React.RefObject<HarvestChannel | null>;
  // Preparação (telegraph) de habilidade do player em andamento — ver
  // entities/skills/skillCast.ts. O loop só avança o relógio e avisa quando
  // chega ao fim (onSkillCastComplete); a barra/anel é desenhada do ref.
  skillCastRef: React.RefObject<SkillCast | null>;
  // Só o itemId da ferramenta EQUIPADA na mão direita (ou null) — desde
  // a v0.5, cortar/minerar depende de estar equipada, não só de possuir
  // no inventário (ver entities/items/equipmentTypes.ts).
  equippedToolIdRef: React.RefObject<string | null>;
  totalPlayedMsRef: React.RefObject<number>;
  worldEventsRef: React.RefObject<WorldEvents>;
  // Sistema de núcleos de chefão (v0.5) — ver entities/items/nucleo.ts.
  // equipmentRef é mutado DIRETO aqui a cada frame (não passa por
  // setEquipment, senão seria um re-render a 60fps) — onNucleoChargeSync
  // sincroniza pro state do React só de vez em quando (throttle), pra UI
  // acompanhar sem virar gargalo. onNucleoBreak dispara só no frame exato
  // em que a carga zera.
  equipmentRef: React.RefObject<EquipmentState>;
  combatRef: React.RefObject<CombatState>;
  progressRef: React.RefObject<PlayerProgress>;
  // Projéteis de habilidade de longo alcance ativos (v0.6, parte 8) —
  // mutados aqui a cada frame (movimento + colisão, ver
  // updateProjectiles.ts). O DISPARO em si (criar um projétil novo)
  // acontece fora do loop, direto no toque (ver activateSkill.ts).
  projectilesRef: React.RefObject<Projectile[]>;
  // Efeitos visuais de habilidade corpo a corpo (v0.6, ver skillEffects.ts):
  // spawnados no disparo (player: activateSkill.ts / monstro:
  // enemySkillAI.ts), aqui só avançam o relógio e somem ao terminar.
  skillEffectsRef: React.RefObject<SkillEffectInstance[]>;
  // Efeitos de status ativos no player (v0.6, parte 7). Mutado direto
  // pelo loop (mesmo padrão do núcleo); a UI (anel) só é avisada via
  // onEffectsSync quando muda (aplicou/expirou) e de vez em quando pra
  // atualizar a duração restante.
  effectsRef: React.RefObject<ActiveEffect[]>;
  skillZonesRef: React.RefObject<SkillZone[]>; // zonas no chão (parte 8): o loop dá os ticks de dano
  onEffectsSync: (effects: ActiveEffect[]) => void;
  // XP de habilidade de longo alcance por acerto (parte 6): id → alvos (teto 3 por impacto, já aplicado).
  onSkillHits: (hits: Record<string, number>) => void;
  // Medidores de elemento (v0.6, parte 5 — ver effects/elementMeter.ts):
  // o loop faz o decaimento a 60fps direto na ref; onMetersSync só avisa a
  // UI (barras) de tempos em tempos e quando algo muda de faixa.
  elementMetersRef: React.RefObject<Meters>;
  // Elemento que o jogador está usando (seletor, parte 14) — o tiro do cajado lê
  // pra trocar o sprite.
  activeElementRef: React.RefObject<PrimaryElement>;
  // ARCO (parte 18): estado do ciclo de flechas (mutável, avança no loop) e o
  // aviso pro HUD — só chama quando o que se vê muda (flechas, passo de 5% da recarga).
  bowCycleRef: React.RefObject<BowCycle>;
  onBowCycleSync: (state: BowHudState) => void;
  onMetersSync: (meters: Meters) => void;
  onNucleoChargeSync: (equipment: EquipmentState) => void;
  // O núcleo "ligou/desligou" (em combate = ativo). Só chamada quando MUDA
  // — o anel de efeitos usa pra mostrar o efeito do núcleo aceso ou
  // pausado (ver entities/effects/nucleoEffect.ts).
  onNucleoActiveSync: (active: boolean) => void;
  // Evento que dá XP às passivas (crítico acertado / dano recebido) — ver
  // entities/skills/passiveXp.ts. O de abate vem por onEnemyKilled.
  onPassiveTrigger: (trigger: PassiveXpTrigger, count: number) => void;
  // Unidades de item de luz (pedra luminosa) que apagaram neste frame e
  // viraram `itemId` (pedra sem brilho) — ver entities/items/lightStone.ts.
  onLightBurned: (itemId: string, count: number) => void;
  onNucleoBreak: (raceId: string) => void;
  onXpGained: (amount: number) => void;
  // `weapon` = o que estava na mão quando morreu (missões de troca de classe).
  onEnemyKilled: (race: EnemyRace, count: number, weapon: KillWeapon) => void;
  // Igual a onEnemyKilled, mas por TIER — só usado pelo livro de
  // conquistas (v0.5) pra registrar a variante certa (ver
  // entities/discoveries/discoveries.ts).
  onTierKilled: (tier: string, count: number) => void;
  onPortalEnter: (portal: Portal) => void;
  onPlayerDeath: () => void;
  onNearbyPickupChange: (pickupId: number | null) => void;
  onNearNpcChange: (npc: NpcConfig | null) => void;
  onNearNodeChange: (
    node: ResourceNodeState | null,
    actionLabel: string | null,
  ) => void;
  onNearChestChange: (chest: ChestConfig | null) => void;
  onHarvestChannelChange: (active: boolean) => void;
  onHarvestComplete: (channel: HarvestChannel) => void;
  onSkillCastComplete: (cast: SkillCast) => void;
  // Fauna (v0.7): ids de espécies avistadas / abatidas neste frame (bestiário).
  onFaunaEvents?: (seen: string[], killed: string[]) => void;
};
