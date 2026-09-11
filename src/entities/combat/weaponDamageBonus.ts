// Bônus de dano FIXO por item equipado na mão direita (ferramenta ou
// arma) — somado ao dano base ANTES dos multiplicadores de combate
// (crítico, fúria de núcleo), então um crítico ou uma fúria ativa
// também potencializam esse bônus, não só o dano vindo de FOR.
//
// Mesmo princípio de PLAYER_ATTACK_SPRITE_BY_TOOL (ver
// entities/player/playerSprite.ts): Record separado, por itemId, pra
// não precisar mexer nas definições de item (definitions/armas.ts,
// definitions/ferramentas.ts) toda vez que uma ferramenta/arma nova
// ganha ou muda um bônus.
export const WEAPON_DAMAGE_BONUS: Record<string, number> = {
  machado: 5,
  picareta: 3,
  espada_de_ferro: 8,
};

export function getWeaponDamageBonus(itemId: string | null | undefined): number {
  if (!itemId) return 0;
  return WEAPON_DAMAGE_BONUS[itemId] ?? 0;
}
