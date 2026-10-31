// Escala de tempo: 24h de jogo passam em 6h reais — TIME_SCALE é quantas
// "horas de jogo" acontecem por hora real (24/6 = 4). useGameClock.ts
// multiplica o tempo real decorrido por isso antes de somar ao total.
// Mudar só esse número reajusta a duração do dia inteiro, sem mexer em
// mais nada (DAY_MS continua sendo 24h de jogo, sempre).
export const TIME_SCALE = 4;

// Tempo REAL: 1 hora de jogo = 1 hora real (ver useGameClock.ts pra como
// isso é acumulado). Dia 1 começa em totalPlayedMs = 0 — a primeira vez
// que o jogo roda, não a cada carregamento.
export const DAY_MS = 24 * 60 * 60 * 1000;

export type GameTime = {
  day: number;
  hours: number;
  minutes: number;
};

export function computeGameTime(totalPlayedMs: number): GameTime {
  const day = Math.floor(totalPlayedMs / DAY_MS) + 1;
  const msIntoDay = totalPlayedMs % DAY_MS;
  const hours = Math.floor(msIntoDay / (60 * 60 * 1000));
  const minutes = Math.floor((msIntoDay % (60 * 60 * 1000)) / (60 * 1000));

  return { day, hours, minutes };
}

export function formatGameTime(time: GameTime): string {
  const hh = String(time.hours).padStart(2, "0");
  const mm = String(time.minutes).padStart(2, "0");
  return `Dia ${time.day} · ${hh}:${mm}`;
}

// ILUMINAÇÃO (v0.6) — "escuridão ambiente": 0 = sem escurecer nada, até
// ~0.85 = quase breu (só o que estiver dentro do raio de uma fonte de
// luz aparece — tocha, lanterna equipada, pedra luminosa etc., ver
// data/maps/types.ts → LightSourceConfig e render/renderLighting.ts).
//
// Ambiente FECHADO (MapDefinition.indoor: true) é SEMPRE escuro, não
// importa a hora — caverna/masmorra não recebe sol. Ambiente ABERTO
// segue o ciclo dia/noite: claro entre DAWN_END e DUSK_START, escuro
// entre DUSK_END e DAWN_START, com transição linear nos dois períodos
// de meio-termo (amanhecer/entardecer).
export const INDOOR_DARKNESS = 0.85;
export const NIGHT_DARKNESS = 0.8;

const DAWN_START = 5;
const DAWN_END = 7;
const DUSK_START = 18;
const DUSK_END = 20;

export function computeAmbientDarkness(
  time: GameTime,
  indoor: boolean,
): number {
  if (indoor) return INDOOR_DARKNESS;

  const clock = time.hours + time.minutes / 60;

  if (clock >= DAWN_END && clock < DUSK_START) return 0; // dia cheio
  if (clock >= DUSK_END || clock < DAWN_START) return NIGHT_DARKNESS; // noite cheia

  if (clock < DAWN_END) {
    // amanhecendo (DAWN_START..DAWN_END): noite -> dia
    const t = (clock - DAWN_START) / (DAWN_END - DAWN_START);
    return NIGHT_DARKNESS * (1 - t);
  }

  // anoitecendo (DUSK_START..DUSK_END): dia -> noite
  const t = (clock - DUSK_START) / (DUSK_END - DUSK_START);
  return NIGHT_DARKNESS * t;
}

// Converte MINUTOS REAIS (relógio de parede) em ms de TEMPO DE JOGO — que é
// o que `regrowGameMs` dos nós de recurso e o resto do relógio do mundo
// usam. O jogo passa TIME_SCALE vezes mais rápido que o real (ver topo do
// arquivo), então 30 min reais = 30 × 60000 × TIME_SCALE ms de jogo.
export function realMinutesToGameMs(realMinutes: number): number {
  return realMinutes * 60 * 1000 * TIME_SCALE;
}
