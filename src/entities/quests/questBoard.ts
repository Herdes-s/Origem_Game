import type { QuestDefinition } from "./questTypes";
import { QUEST_POOL } from "./questPool";

const MAX_DAILY_SLOTS = 10;

export type QuestBoard = {
  day: number; // dia de jogo (GameTime.day) em que esse quadro foi sorteado
  slots: QuestDefinition[];
};

// Embaralha e pega até MAX_DAILY_SLOTS missões do pool, SEM REPETIR —
// hoje o pool só tem 2, então o quadro sempre mostra as 2 (não faz
// sentido "sortear 10" de um pool de 2). Conforme o pool crescer,
// naturalmente vai enchendo os 10 slots. `difficulty` ainda não pesa no
// sorteio (sorteio uniforme) — é o gancho pra isso quando o pool tiver
// variedade suficiente pra fazer diferença de verdade.
function pickDailyQuests(): QuestDefinition[] {
  const shuffled = [...QUEST_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, MAX_DAILY_SLOTS);
}

export function generateQuestBoard(day: number): QuestBoard {
  return { day, slots: pickDailyQuests() };
}

// true quando o quadro salvo é de um dia diferente do atual (ou não
// existe ainda) — hora de sortear um novo. Ver uso em GamePage/index.tsx.
export function needsNewBoard(board: QuestBoard | null, currentDay: number): boolean {
  return board === null || board.day !== currentDay;
}