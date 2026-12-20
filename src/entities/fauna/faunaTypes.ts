// FAUNA (v0.7) — módulo SEPARADO do sistema de inimigos (entities/enemies).
// Cada espécie é definida só por DADOS (faunaSpecies.ts); o comportamento
// vem do campo `behavior`, não de código por animal. Em runtime o animal é
// um objeto `Enemy` com o campo `fauna` preenchido — isso reaproveita todo o
// pipeline de dano do player (ataque, habilidades, projéteis, flechas), mas
// a IA, o spawn, o XP e o bestiário vivem aqui.
import type { SkillElement } from "../skills/skillTypes";

export type FaunaBehavior =
  | "decorativo" // anda pelo cenário, nunca interage
  | "passivo" // foge do player
  | "bando" // hostil, ataca em grupo
  | "investida" // hostil, corre em linha reta (javali — fora da v0.7)
  | "leve" // hostil fraco / à distância curta
  | "neutro"; // só reage a abuso (espírito, golem — fora da v0.7)

// Quando a espécie existe no mapa. "noite" = 20h–5h, "entardecer" = 18h–5h
// (morcegos saem ao entardecer e ficam fora a noite toda).
export type FaunaActiveWindow = "sempre" | "noite" | "entardecer";

export type FaunaWeakness = SkillElement | "som";

export type FaunaDrop = {
  itemId: string;
  chance: number; // 0 a 1
  min: number;
  max: number;
};

// Progresso do bestiário por espécie: ver (nome+silhueta) → caçar (vida e
// drops) → estudar (fraquezas completas).
export type BestiaryStage = "desconhecido" | "visto" | "cacado" | "estudado";

export type FaunaSpecies = {
  id: string;
  label: string;
  behavior: FaunaBehavior;
  // Stats FIXOS por espécie (animal não sobe de level como inimigo).
  hp: number;
  damage: number; // 0 = nunca causa dano
  speed: number; // px por frame de referência, mesma escala de Enemy.speed
  visionRadius: number; // "alcance de percepção"
  contactRadius: number;
  damageCooldown: number;
  sizeScale: number;
  spriteKey: string; // prefixo da sheet (ex: "fauna_coelho" → fauna_coelho_walk)
  color: string; // fallback caso a sheet não tenha carregado
  // XP fixo e muito baixo — animal não é fonte de progressão.
  xpReward: number;
  scoreReward: number;
  drops: FaunaDrop[];
  weaknesses?: FaunaWeakness[];
  window: FaunaActiveWindow;
  // Só bando: foge ferido (fração da vida) e volta depois.
  retreatBelowHpFraction?: number;
  undead?: boolean;
  // Efeito de status aplicado no player quando o animal acerta (aranha: veneno).
  appliesEffect?: string;
  // Texto do bestiário (uma linha por estágio liberado).
  bestiary: {
    sighted: string;
    hunted: string;
    studied: string;
  };
  warning?: string; // sinal de aviso (texto, o som fica em faunaSignals)
  cat?: string; // comentário do gato ao descobrir a entrada
  status: "v0.7" | "planejado";
};

export type FaunaState =
  | "idle"
  | "wander"
  | "flee" // passivo fugindo do player
  | "chase" // hostil perseguindo
  | "retreat" // lobo ferido recuando
  | "returning" // lobo voltando ao bando depois de recuar
  | "leaving"; // bando fugindo pra entrada da caverna ao amanhecer

// Estado de runtime guardado em Enemy.fauna.
// Configuração de spawn de fauna dentro do MapDefinition (data/maps/types.ts).
export type FaunaSpawnConfig = {
  species: string;
  count: number;
  // Retângulo [tx0, ty0, tx1, ty1] em tiles onde nasce/vaga; omitido = mapa todo.
  area?: [number, number, number, number];
  // Tile pra onde espécies de horário (lobo, morcego) vão ao sumir.
  exitTile?: [number, number];
};

export type FaunaRuntime = {
  speciesId: string;
  state: FaunaState;
  stateTimerMs: number;
  homeX: number;
  homeY: number;
  packId?: number; // bando: todos os membros compartilham
  retreatUntilMs?: number;
  vanishing?: boolean; // andando pra sumir quando a janela de horário fecha
  exitX?: number; // pra onde o bando vai ao sumir (entrada da caverna)
  exitY?: number;
  retreated?: boolean; // lobo: só recua ferido uma vez
  wanderDx?: number;
  wanderDy?: number;
  seen?: boolean; // já registrado no bestiário como "visto"
};
