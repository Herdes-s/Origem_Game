// Efeitos de status POR CIMA do personagem (v0.6) — tabela ÚNICA: quem carrega
// a imagem (useGameSprites.ts) e quem desenha (renderPlayerEffects.ts) leem
// daqui. Cada efeito é uma TIRA HORIZONTAL de `frames` quadros de `frameSize`
// px, do tamanho de um quadro do player (64 px), desenhada centrada nele e em
// loop. Chave no mapa de sprites: `efx_<id do efeito>`. Os PNGs saem de
// tools/gerar_sprites_combate.py. Pra trocar por arte sua: salve um PNG com o
// mesmo nome e layout (ou ajuste esta tabela). Efeito sem entrada aqui só
// aparece na bolinha do anel, sem nada em cima do personagem.
export type EffectSpriteConfig = {
  src: string;
  frames: number;
  frameSize: number; // px de cada frame no PNG
  frameMs: number; // duração de cada frame
  drawSize: number; // tamanho desenhado no mundo, em px
};

const strip = (id: string, frameMs = 120): EffectSpriteConfig => ({
  src: `/assets/effects/overlay/${id}.png`,
  frames: 4,
  frameSize: 64,
  frameMs,
  drawSize: 64,
});

// Ids de EFEITOS (effectRegistry.ts) + os do núcleo (furia, cura_continua).
export const EFFECT_SPRITES: Record<string, EffectSpriteConfig> = {
  queimadura: strip("queimadura", 100),
  desidratacao: strip("desidratacao"),
  cansaco: strip("cansaco", 160),
  fraqueza: strip("fraqueza"),
  cegueira: strip("cegueira", 140),
  trevas: strip("trevas", 140),
  sangramento: strip("sangramento", 110),
  exaustao: strip("exaustao", 130),
  dividido: strip("dividido", 200),
  renovacao: strip("renovacao"),
  impeto: strip("impeto", 100),
  firmeza: strip("firmeza", 180),
  leveza: strip("leveza", 120),
  clareza: strip("clareza", 150),
  sombra: strip("sombra", 140),
  furia: strip("furia", 100),
  veneno: strip("veneno", 130),
  cura_continua: strip("cura_continua"),
};

export const effectSpriteKey = (effectId: string) => `efx_${effectId}`;
