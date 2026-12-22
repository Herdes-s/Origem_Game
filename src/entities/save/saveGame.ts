import type { ClassMissionState } from "../quests/classChangeMission";
import type { ItemPickup } from "../items/world/itemPickup";
import type { PlayerAttributes } from "../player/playerAttributes";
import type { PlayerProgress } from "../player/playerProgress";
import type { Position } from "../../types/game";
import type { Inventory } from "../items/itemTypes";
import type { WorldEvents } from "../world/worldEvents";
import type { CraftOrder } from "../items/crafting/craftQueue";
import type { QuestBoard } from "../quests/questBoard";
import type { ActiveQuest } from "../quests/questTypes";
import type { DialoguesSeen } from "../dialogue/dialogueState";
import type { PlayerIdentity } from "../player/playerIdentity";
import type { LabirintoProgress } from "../labirinto/labirintoProgress";
import type { EquipmentState } from "../items/equipmentTypes";
import type { DiscoveryState } from "../discoveries/discoveries";
import type { BestiaryState } from "../fauna/bestiary";
import type { InnState } from "../inn/inn";
import type { FarmState } from "../farm/farm";
import type { PlayerSkills } from "../player/playerSkills";
import type { ClassProgress } from "../player/classProgress";
import type { ActiveEffect } from "../effects/effectTypes";
import { migrateSaveSkillIds } from "./migrateSkillIds";
import type { Meters } from "../effects/elementMeter";
import type { ElementAffinity, PrimaryElement } from "../affinity/affinity";
import type { ArrowType } from "../items/bow";
import { migrateSaveAffinity } from "./migrateAffinity";

const SAVE_KEY = "origem-save-v1";

export type SaveData = {
  attributes: PlayerAttributes;
  progress: PlayerProgress;
  position: Position;
  hp: number;
  mana?: number; // v0.6 — opcional: save antigo sem mana começa com a barra cheia
  score: number;
  // Moeda do jogo — opcional: saves antigos sem isso viram 0.
  moedas?: number;
  mapId: string;
  // Opcional: saves de antes do inventário existir não têm esse campo —
  // GamePage já trata isso com `savedGame?.inventory ?? createEmptyInventory()`.
  inventory?: Inventory;
  // Opcional: saves de antes do sistema de equipamento (v0.5) existir
  // viram createEmptyEquipment() — nada equipado, sem quebrar corte de
  // árvore/mineração antiga que dependia só de posse (ver resourceNode.ts).
  equipment?: EquipmentState;
  // Quais raças já concederam o bônus permanente de atributo de núcleo
  // (v0.5) — ver entities/items/nucleo.ts. Opcional: saves antigos sem
  // isso viram {} (nenhuma raça já bonificou ainda).
  nucleoBonusGranted?: Record<string, boolean>;
  // Livro de conquistas (v0.5, ver entities/discoveries/discoveries.ts) —
  // opcional: saves antigos sem isso viram "sem livro ainda, nada
  // descoberto" (mesmo estado de quem nunca chegou no rank F).
  discoveries?: DiscoveryState;
  // Bestiário da fauna (v0.7) — opcional: saves antigos viram "nada descoberto".
  bestiary?: BestiaryState;
  // Hospedaria (v0.7): acesso pago e último sono — saves antigos viram "sem acesso".
  inn?: InnState;
  // Fazenda (v0.7): canteiros, comida entregue e plantas ensinadas — saves antigos viram "nada plantado".
  farm?: FarmState;
  hasAchievementBook?: boolean;
  // Opcional: saves de antes do tempo de jogo existir viram 0 (Dia 1,
  // 00:00) — ver useGameClock.ts.
  totalPlayedMs?: number;
  // Opcional: saves de antes desse registro existir viram {} (nada
  // aconteceu ainda, tudo disponível) — ver entities/world/worldEvents.ts.
  worldEvents?: WorldEvents;
  // Opcional: pedidos de craft pendentes/prontos ainda não coletados —
  // sobrevivem a fechar o jogo, mas só ANDAM enquanto totalPlayedMs anda
  // (ver entities/items/crafting/craftQueue.ts). Sem isso, vira fila
  // vazia (nenhum pedido em andamento).
  craftQueue?: CraftOrder[];
  // Opcional: quadro de missões do dia (sorteado, ver questBoard.ts) e a
  // missão ativa do jogador (null/ausente = nenhuma aceita). Sem isso,
  // GamePage sorteia um quadro novo na hora.
  questBoard?: QuestBoard;
  activeQuest?: ActiveQuest | null;
  // Opcional: saves de antes do sistema de diálogo existir viram {}
  // (nenhum NPC visto ainda — mostra o primeiro encontro de todos de
  // novo). Ver entities/dialogue/dialogueState.ts.
  dialoguesSeen?: DialoguesSeen;
  // Opcional: saves de antes da ficha existir viram undefined → GamePage
  // cai no DEFAULT_IDENTITY (nome vazio, mostra "Aventureiro" no HUD).
  identity?: PlayerIdentity;
  // Opcional: ausente = save de antes do tutorial existir → GamePage
  // trata como "já jogou, pula o tutorial" (ver `savedGame ? (savedGame.tutorialDone ?? true) : false`).
  tutorialDone?: boolean;
  // Opcional: ausente = save de antes do labirinto existir → GamePage
  // cai no DEFAULT_LABIRINTO_PROGRESS (nenhuma sala concluída ainda).
  labirintoProgress?: LabirintoProgress;
  // Baús (v0.5) — cada baú (identificado por chestKey, ver
  // entities/items/world/chest.ts) guarda seu PRÓPRIO Inventory, sem
  // ligação nenhuma com os outros baús nem com o inventário do player.
  // Opcional: saves antigos sem isso viram {} (nenhum baú tem conteúdo
  // ainda — todos nascem vazios na primeira vez que forem abertos).
  chests?: Record<string, Inventory>;
  // Qual versão do LOOT de cada baú (ChestConfig.loot/lootVersion) já foi
  // entregue, por chestKey. Opcional: save antigo vira {} (nenhum loot
  // entregue ainda — os baús recebem o que o mapa define na próxima vez
  // que forem abertos, sem apagar o que já tinham guardado).
  chestLootVersions?: Record<string, number>;
  // Missão de troca de classe em andamento (v0.6) — null/ausente = nenhuma.
  // Ver entities/quests/classChangeMission.ts.
  classMission?: ClassMissionState | null;
  // Itens largados no chão de TODOS os mapas (v0.6) — cada um com o mapa onde
  // está e o tempo que falta pra sumir (30 min de jogo). Ver
  // entities/items/world/itemPickup.ts. Ausente = nenhum (save antigo).
  pickups?: ItemPickup[];
  // Classes pelas quais o player JÁ recebeu a habilidade de recompensa da
  // missão de troca (v0.6) — a recompensa é só na primeira vez que vira cada
  // classe, pra não dar pra farmar habilidades trocando de classe de ida e
  // volta. Ausente = nenhuma (save antigo).
  classRewardsClaimed?: string[];
  // Slots de habilidade equipada (v0.6, parte 5 — ver
  // entities/player/playerSkills.ts). Opcional: saves antigos sem isso
  // viram DEFAULT_PLAYER_SKILLS (todos os slots vazios).
  skills?: PlayerSkills;
  // Progresso da classe atual (v0.6, parte 10 — ver
  // entities/player/classProgress.ts). Opcional: save antigo (sem
  // classe de verdade) vira DEFAULT_CLASS_PROGRESS.
  classProgress?: ClassProgress;
  // Efeitos de status ativos (v0.6, parte 7). Opcional: save antigo vira
  // array vazio (sem efeito nenhum ativo).
  effects?: ActiveEffect[];
  // Medidores de elemento (v0.6, parte 5 — ver effects/elementMeter.ts).
  // Opcional: save antigo não tem (começa tudo zerado).
  elementMeters?: Meters;
  // Afinidade SORTEADA com os 4 elementos primários (v0.6, parte 13 — ver
  // entities/affinity/affinity.ts). Sorteia UMA vez, na primeira troca para uma
  // classe de verdade, e nunca muda. Ausente = ainda não sorteou (Aventureiro).
  affinity?: ElementAffinity;
  // Elemento que o jogador escolheu no seletor (parte 14). Ausente = nunca
  // escolheu (vale o padrão: elemento principal, ou Água no Aventureiro).
  selectedElement?: PrimaryElement;
  // Luz do eixo Luz/Trevas (0 a 100; Trevas = 100 − Luz), parte 17. Ausente =
  // 50/50 (o padrão de todo jogador). Ver entities/affinity/lightAxis.ts.
  lightAxis?: number;
  // Tipo de flecha do arco em uso (parte 19). Ausente = física (o padrão).
  arrowType?: ArrowType;
};

// localStorage pode falhar (modo privado, quota cheia, navegador exótico)
// — em qualquer erro, salvar/carregar falha silenciosamente e o jogo
// continua funcionando normalmente, só sem persistência.
export function saveGame(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignora — perder o save é melhor que quebrar o jogo
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);

    // validação mínima de forma — um save corrompido ou de uma versão
    // incompatível vira "sem save" em vez de quebrar o jogo
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.attributes?.primary ||
      !parsed.progress ||
      !parsed.position
    ) {
      return null;
    }

    // ids de habilidade antigos (de teste) viram os atuais — ver migrateSkillIds.ts
    // afinidade: valida e sorteia pra save antigo que já está numa classe —
    // ver migrateAffinity.ts
    return migrateSaveAffinity(migrateSaveSkillIds(parsed as SaveData));
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignora
  }
}
