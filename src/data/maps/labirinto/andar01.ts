import type { MapDefinition } from "../types";

export const TORRE: MapDefinition = {
  id: "torre",
  name: "Torre",
  startTx: 2,
  startTy: 1,
  
  tiles: [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
  ],
  
  wanderSpawns: [],
  patrolSpawns: [],
  buildings: [],
  npcs: [],
  resourceNodes: [],
  portals: [
    {tx: 2, ty: 1, targetMapId: "floresta", targetTx: 11, targetTy: 5}
  ],
};
