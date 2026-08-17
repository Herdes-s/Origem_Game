import type { Position } from "../../../types/game";
import type { ResourceYield } from "./resourceNode";
import { REFERENCE_FRAME_MS } from "../../combat/deltaTime";

// Canal de coleta: exige foco total — o player precisa ficar PARADO no
// lugar exato onde começou, sem tomar dano, pelo tempo de
// yieldConfig.harvestMs. Sair do lugar (mesmo um pouco) ou tomar dano
// cancela na hora, sem entregar nada. Abrir um menu (inventário, status,
// craft) não mexe em posição nem HP, então não cancela — é intencional.
export type HarvestChannel = {
  nodeId: string;
  isSecondary: boolean;
  yieldConfig: ResourceYield;
  startPos: Position;
  startHp: number;
  elapsedMs: number;
};

export function startHarvestChannel(
  nodeId: string,
  isSecondary: boolean,
  yieldConfig: ResourceYield,
  pos: Position,
  hp: number,
): HarvestChannel {
  return {
    nodeId,
    isSecondary,
    yieldConfig,
    startPos: { x: pos.x, y: pos.y },
    startHp: hp,
    elapsedMs: 0,
  };
}

export type HarvestTickResult = "progress" | "complete" | "cancelled";

// Chamado 1x por frame, enquanto o canal existir. `dt` é o MESMO fator de
// escala do resto do game loop (1.0 = 1/60s de tempo real) — convertido
// pra ms reais aqui dentro, porque harvestMs é tempo de PAREDE (poucos
// segundos), diferente de regrowGameMs/respawnGameMs que contam em tempo
// de JOGO (totalPlayedMs). Muta `channel.elapsedMs` diretamente (mesmo
// estilo mutável de enemiesRef/resourceNodesRef) — quem chama decide o
// que fazer com o resultado.
export function updateHarvestChannel(
  channel: HarvestChannel,
  currentPos: Position,
  currentHp: number,
  dt: number,
): HarvestTickResult {
  if (currentPos.x !== channel.startPos.x || currentPos.y !== channel.startPos.y) {
    return "cancelled";
  }
  if (currentHp < channel.startHp) {
    return "cancelled";
  }

  channel.elapsedMs += dt * REFERENCE_FRAME_MS;
  return channel.elapsedMs >= channel.yieldConfig.harvestMs ? "complete" : "progress";
}