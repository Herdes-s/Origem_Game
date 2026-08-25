import type { QuestDefinition } from "./questTypes";

// Pool de TODAS as missões possíveis — o quadro (questBoard.ts) sorteia
// até 10 dessas por dia. Hoje só existem essas 2 (derrote 10 goblins /
// derrote 10 slimes), então o quadro sempre mostra as 2, sem repetir —
// crescer esse array é o único trabalho pra adicionar missão nova, sem
// mexer em mais nada.
export const QUEST_POOL: QuestDefinition[] = [
  {
    id: "derrote_10_goblins",
    title: "Praga de Goblins",
    description: "Derrote 10 goblins.",
    targetRace: "goblin",
    targetCount: 10,
    difficulty: "facil",
    reward: 30,
    issuerNpcId: "recepcionista_guilda",
    issuerNpcName: "Recepcionista da Guilda",
  },
  {
    id: "derrote_10_slimes",
    title: "Enxame de Slimes",
    description: "Derrote 10 slimes.",
    targetRace: "slime",
    targetCount: 10,
    difficulty: "facil",
    reward: 25,
    issuerNpcId: "recepcionista_guilda",
    issuerNpcName: "Recepcionista da Guilda",
  },
];