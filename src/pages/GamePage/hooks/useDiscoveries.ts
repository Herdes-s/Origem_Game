// Livro de conquistas: descobertas de itens e monstros (ver
// entities/discoveries/discoveries.ts).
import { useCallback, useEffect, useRef, useState } from "react";
import { createEmptyDiscoveryState, registerItemDiscovery, registerMonsterDiscovery, type DiscoveryState } from "../../../entities/discoveries/discoveries";
import type { SaveData } from "../../../entities/save/saveGame";

export function useDiscoveries({
  savedGame,
}: {
  savedGame: SaveData | null;
}) {
  // Livro de conquistas (v0.5) — ver entities/discoveries/discoveries.ts.
  // hasAchievementBook fica false até a Hya entregar (ver
  // onCompleteEffect "grant_rank_f" mais abaixo, mesmo momento do rank
  // F). Precisa de ref porque os pontos de registro (addItem, morte de
  // inimigo) rodam dentro de closures/loops que não quero re-criar a
  // cada render só por causa de discoveries mudar.
  const [hasAchievementBook, setHasAchievementBook] = useState(
    savedGame?.hasAchievementBook ?? false,
  );
  const [discoveries, setDiscoveries] = useState<DiscoveryState>(
    savedGame?.discoveries ?? createEmptyDiscoveryState(),
  );
  const discoveriesRef = useRef(discoveries);

  useEffect(() => {
    discoveriesRef.current = discoveries;
  }, [discoveries]);

  // Chamar depois de QUALQUER addItem() bem-sucedido — registra a
  // descoberta se for a 1ª vez que esse item entra no inventário. Não-op
  // (sem re-render) se já tinha sido descoberto antes, ver
  // registerItemDiscovery.
  const handleItemObtained = useCallback((itemId: string) => {
    setDiscoveries((prev) => registerItemDiscovery(prev, itemId));
  }, []);

  // Um TIER de monstro morreu (ver useGameLoop.ts/playerMovement.ts,
  // killedTiers) — registra a descoberta na 1ª morte daquele tier
  // específico (slime/slimeHeroi/bossSlime contam separado).
  const handleTierKilled = useCallback((tier: string) => {
    setDiscoveries((prev) => registerMonsterDiscovery(prev, tier));
  }, []);

  return {
    hasAchievementBook,
    setHasAchievementBook,
    discoveries,
    discoveriesRef,
    handleItemObtained,
    handleTierKilled,
  };
}
