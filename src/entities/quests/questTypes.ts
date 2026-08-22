import type { EnemyRace } from "../../data/maps/types";

// Ainda não influencia nada (só tem missões "fácil" por enquanto), mas já
// fica pronta pra quando o pool crescer e o sorteio do quadro passar a
// pesar por dificuldade — ver questPool.ts/questBoard.ts.
export type QuestDifficulty = "facil" | "medio" | "dificil";

// Definição ESTÁTICA de uma missão possível — vive no pool (ver
// questPool.ts), nunca muda em runtime.
export type QuestDefinition = {
  id: string;
  title: string;
  description: string;
  targetRace: EnemyRace;
  targetCount: number;
  difficulty: QuestDifficulty;
  reward: number; // moedas
};

// Missão ACEITA pelo jogador — cópia dos dados relevantes da
// QuestDefinition no momento de aceitar (mesmo princípio de CraftOrder em
// craftQueue.ts: autocontida, não depende de reconsultar o pool depois,
// então mudar uma QuestDefinition no futuro não afeta missão já aceita).
// `progress` avança a cada kill do `targetRace` — ver
// entities/player/playerMovement.ts. `description`/`difficulty` só
// existem aqui pra alimentar o QuestDetailPanel (ver components/) — o
// mural em si (QuestBoardPanel) não precisa deles.
export type ActiveQuest = {
  questId: string;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  targetRace: EnemyRace;
  targetCount: number;
  progress: number;
  reward: number;
};