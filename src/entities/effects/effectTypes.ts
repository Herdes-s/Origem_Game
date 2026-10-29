// Efeito de status (v0.6, parte 7) — sistema GENÉRICO e reaproveitável:
// queimadura agora, e no futuro desidratação, cansaço, fraqueza, cegueira,
// cura, fúria etc. entram só como mais uma definição (ver
// effectRegistry.ts), sem inventar mecânica nova cada vez.
export type EffectPolarity = "positive" | "negative";

// Config de UM nível do efeito (queimadura 1, queimadura 2...). A
// quantidade de níveis É o teto do empilhamento — quem decide é a
// config do efeito (ex: queimadura de 1 a 5), como pedido.
export type EffectLevelConfig = {
  durationMs: number;
  // Dano por segundo no player (ignora defesa) — só efeito de dano
  // contínuo usa.
  damagePerSecond?: number;
  // Multiplica a velocidade de movimento (ex: 0.7 = 30% mais lento) —
  // só efeito de lentidão usa (cansaço, fraqueza).
  speedMultiplier?: number;
  // Multiplica o DANO que o player CAUSA (ex: 0.7 = causa 30% menos) —
  // vale pro ataque normal e pras habilidades (fraqueza). Só afeta o dano
  // dele; o dano que ele recebe não muda. Vários efeitos acumulam.
  damageMultiplier?: number;
  // Tingimento de tela PURAMENTE visual (cegueira, trevas) — sem efeito
  // mecânico nenhum, só desenha um overlay colorido translúcido por
  // cima de tudo.
  screenOverlay?: { color: string; alpha: number };
};

export type EffectDefinition = {
  id: string;
  name: string;
  description: string;
  polarity: EffectPolarity;
  color: string; // fundo do círculo enquanto não houver sprite própria
  iconSrc?: string; // imagem dentro do círculo (pixel art própria dele)
  levels: EffectLevelConfig[]; // índice 0 = nível 1
};

// Instância ativa no player. `level` é 1-based.
export type ActiveEffect = {
  effectId: string;
  level: number;
  remainingMs: number;
  // Só preenchido nos efeitos que vêm do NÚCLEO equipado (nucleoEffect.ts —
  // montados na hora pra UI, nunca ficam em effectsRef nem no save): aí
  // `remainingMs` é a CARGA restante e `paused` diz se o núcleo está parado
  // (fora de combate). undefined = efeito normal, com duração corrida.
  paused?: boolean;
};
