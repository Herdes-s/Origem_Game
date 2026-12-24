import { EFFECT_SPRITES, effectSpriteKey } from "../../../entities/effects/effectSprites";
import { useEffect, useRef } from "react";
import { FAUNA_SPRITE_SOURCES } from "../../../entities/fauna/faunaSprites";
import { SKILL_SPRITES } from "../../../entities/skills/skillSprites";
import {
  ARMOR_DRAW_ORDER,
  ARMOR_SET_FOLDER,
  WEAPON_OVERLAY_SHEETS,
  armorLayerSrc,
  armorSheetName,
  armorSpriteKey,
  weaponOverlayKey,
  weaponOverlaySrc,
  type ArmorSetId,
} from "../../../entities/items/armor";
import {
  PLAYER_ATTACK_SPRITE,
  PLAYER_ATTACK_SPRITE_BY_TOOL,
  PLAYER_HARVEST_SPRITE_BY_TOOL,
  PLAYER_IDLE_SPRITE,
  PLAYER_SWIM_SPRITE,
  PLAYER_WALK_SPRITE,
} from "../../../entities/player/playerSprite";
import { SLIME_BOSS_ATTACK_SPRITE, SLIME_BOSS_DEATH_SPRITE, SLIME_BOSS_IDLE_SPRITE, SLIME_BOSS_WALK_SPRITE, SLIME_STRONG_ATTACK_SPRITE, SLIME_STRONG_DEATH_SPRITE, SLIME_STRONG_IDLE_SPRITE, SLIME_STRONG_WALK_SPRITE, SLIME_WEAK_ATTACK_SPRITE, SLIME_WEAK_DEATH_SPRITE, SLIME_WEAK_IDLE_SPRITE, SLIME_WEAK_WALK_SPRITE } from "../../../entities/enemies/slime/slimeSprite";
import { GOBLIN_ATTACK_SPRITE, GOBLIN_DEATH_SPRITE, GOBLIN_IDLE_SPRITE, GOBLIN_WALK_SPRITE } from "../../../entities/enemies/goblin/goblinSprite";
import { ESQUELETO_ATTACK_SPRITE, ESQUELETO_DEATH_SPRITE, ESQUELETO_IDLE_SPRITE, ESQUELETO_SWIM_SPRITE, ESQUELETO_WALK_SPRITE } from "../../../entities/enemies/esqueleto/esqueletoSprite";

// Sheets de ataque/colheita por ferramenta — geradas a partir dos
// Records em playerSprite.ts, então adicionar uma ferramenta nova lá
// (ex: uma foice futura) já registra o sprite aqui sozinho, sem precisar
// tocar neste arquivo.
const PLAYER_ATTACK_BY_TOOL_SOURCES = Object.fromEntries(
  Object.entries(PLAYER_ATTACK_SPRITE_BY_TOOL).map(([tool, meta]) => [`player_attack_${tool}`, meta.src]),
);
const PLAYER_HARVEST_BY_TOOL_SOURCES = Object.fromEntries(
  Object.entries(PLAYER_HARVEST_SPRITE_BY_TOOL).map(([tool, meta]) => [`player_harvest_${tool}`, meta.src]),
);

// Camadas da ARMADURA por cima do player (ver entities/items/armor.ts): uma imagem
// por (conjunto, peça, sheet do player). As sheets vêm das MESMAS metas do player
// acima, então uma ferramenta/arma nova com sheet própria só precisa ganhar a
// pasta correspondente dentro de cada conjunto de armadura (sem a camada, a peça
// simplesmente não é desenhada naquela animação).
const PLAYER_SHEET_SRCS = [
  PLAYER_WALK_SPRITE,
  PLAYER_IDLE_SPRITE,
  PLAYER_SWIM_SPRITE,
  PLAYER_ATTACK_SPRITE,
  ...Object.values(PLAYER_ATTACK_SPRITE_BY_TOOL),
  ...Object.values(PLAYER_HARVEST_SPRITE_BY_TOOL),
].map((meta) => meta.src);
const ARMOR_SPRITE_SOURCES: Record<string, string> = Object.fromEntries(
  (Object.keys(ARMOR_SET_FOLDER) as ArmorSetId[]).flatMap((set) =>
    ARMOR_DRAW_ORDER.flatMap((piece) =>
      PLAYER_SHEET_SRCS.map((src) => {
        const sheet = armorSheetName(src);
        return [armorSpriteKey(set, piece, sheet), armorLayerSrc(set, piece, sheet)];
      }),
    ),
  ),
);

const PORTAL_FACING_TO_SUFFIX: Record<string, string> = {
  up: "cima",
  down: "baixo",
  left: "esquerda",
  right: "direita",
};

// 12 sprites de portal (ver data/maps/types.ts → PortalVisual): 4
// direções × (aberto verde / aberto vermelho / fechado preto). O
// fechado é UM SÓ conjunto de 4, compartilhado entre mob e chefe — o
// que muda entre eles é só a cor do aberto.
const PORTAL_SPRITE_SOURCES: Record<string, string> = Object.fromEntries(
  Object.entries(PORTAL_FACING_TO_SUFFIX).flatMap(([facing, suffix]) => [
    [`portal_aberto_verde_${facing}`, `/assets/world/portais/portal_aberto_verde_${suffix}.png`],
    [`portal_aberto_vermelho_${facing}`, `/assets/world/portais/portal_aberto_vermelho_${suffix}.png`],
    [`portal_fechado_preto_${facing}`, `/assets/world/portais/portal_fechado_preto_${suffix}.png`],
  ]),
);

// Sprites de habilidade (v0.6) — vêm da tabela única em skillSprites.ts.
const SKILL_SPRITE_SOURCES: Record<string, string> = Object.fromEntries(
  Object.entries(SKILL_SPRITES as Record<string, { src: string }>).map(([key, cfg]) => [key, cfg.src]),
);

// Efeitos de status por cima do personagem (v0.6) — tabela em effectSprites.ts.
const EFFECT_SPRITE_SOURCES: Record<string, string> = Object.fromEntries(
  Object.entries(EFFECT_SPRITES).map(([id, cfg]) => [effectSpriteKey(id), cfg.src]),
);

export const SPRITE_SOURCES: Record<string, string> = {
  player_walk: PLAYER_WALK_SPRITE.src,
  player_idle: PLAYER_IDLE_SPRITE.src,
  player_attack: PLAYER_ATTACK_SPRITE.src,
  player_swim: PLAYER_SWIM_SPRITE.src,
  ...PLAYER_ATTACK_BY_TOOL_SOURCES,
  ...PLAYER_HARVEST_BY_TOOL_SOURCES,
  ...ARMOR_SPRITE_SOURCES,
  // a ARMA redesenhada por cima da armadura (uma imagem por sheet de ferramenta)
  ...Object.fromEntries(
    WEAPON_OVERLAY_SHEETS.map((sheet) => [weaponOverlayKey(sheet), weaponOverlaySrc(sheet)]),
  ),
  ...PORTAL_SPRITE_SOURCES,
  ...SKILL_SPRITE_SOURCES,
  ...EFFECT_SPRITE_SOURCES,
  ...FAUNA_SPRITE_SOURCES,

  slime_weak_walk: SLIME_WEAK_WALK_SPRITE.src,
  slime_weak_idle: SLIME_WEAK_IDLE_SPRITE.src,
  slime_weak_attack: SLIME_WEAK_ATTACK_SPRITE.src,
  slime_weak_death: SLIME_WEAK_DEATH_SPRITE.src,
  slime_strong_walk: SLIME_STRONG_WALK_SPRITE.src,
  slime_strong_idle: SLIME_STRONG_IDLE_SPRITE.src,
  slime_strong_attack: SLIME_STRONG_ATTACK_SPRITE.src,
  slime_strong_death: SLIME_STRONG_DEATH_SPRITE.src,
  slime_boss_walk: SLIME_BOSS_WALK_SPRITE.src,
  slime_boss_idle: SLIME_BOSS_IDLE_SPRITE.src,
  slime_boss_attack: SLIME_BOSS_ATTACK_SPRITE.src,
  slime_boss_death: SLIME_BOSS_DEATH_SPRITE.src,

  goblin_walk: GOBLIN_WALK_SPRITE.src,
  goblin_idle: GOBLIN_IDLE_SPRITE.src,
  goblin_attack: GOBLIN_ATTACK_SPRITE.src,
  goblin_death: GOBLIN_DEATH_SPRITE.src,

  esqueleto_walk: ESQUELETO_WALK_SPRITE.src,
  esqueleto_idle: ESQUELETO_IDLE_SPRITE.src,
  esqueleto_attack: ESQUELETO_ATTACK_SPRITE.src,
  esqueleto_death: ESQUELETO_DEATH_SPRITE.src,
  esqueleto_swim: ESQUELETO_SWIM_SPRITE.src,

  hud_coin: "/assets/icons/moeda.png",
  npc_locked: "/assets/icons/cadeado.png",
  chest: "/assets/world/bau.png",
}

export function useGameSprites() {
  const spritesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    for (const [key, src] of Object.entries(SPRITE_SOURCES)) {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        spritesRef.current.set(key, img);
      };
    }
  }, []);

  return spritesRef;
}