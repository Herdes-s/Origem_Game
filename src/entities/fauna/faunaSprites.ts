import { FAUNA_SPECIES } from "./faunaSpecies";

// Sheets da fauna (256x256 = 4 direções x 4 frames de 64x64), geradas por
// tools/gerar_sprites_fauna.py em public/assets/sprites/fauna/<id>/<id>_<estado>.png.
// Chave no registro de sprites: `${species.spriteKey}_${estado}` — a mesma
// convenção de goblin/slime/esqueleto (renderEnemies.ts monta a chave igual).
const STATES = ["idle", "walk", "attack", "death"] as const;

export const FAUNA_SPRITE_SOURCES: Record<string, string> = Object.fromEntries(
  Object.values(FAUNA_SPECIES).flatMap((species) =>
    STATES.map((state) => [
      `${species.spriteKey}_${state}`,
      `/assets/sprites/fauna/${species.id}/${species.id}_${state}.png`,
    ]),
  ),
);
