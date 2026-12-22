import { useEffect } from "react";
import ListDetailWindow, { type ListDetailItem } from "../ListDetailWindow";
import { CROPS, FERTILIZERS, type CropDef } from "../../entities/farm/crops";
import { FARM_BUYS, FARM_SELLS } from "../../entities/farm/farmTrade";
import { farmLevel, isWatered, plotStage, type FarmState, type PlotStage } from "../../entities/farm/farm";
import { countItem } from "../../entities/items/inventory";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import type { Inventory } from "../../entities/items/itemTypes";
import styles from "./FarmPanel.module.scss";

export type FarmPanelMode = "canteiro" | "comerciante" | "fazendeiro";

type Props = {
  mode: FarmPanelMode | null;
  plotId: string | null; // canteiro aberto (modo "canteiro")
  onClose: () => void;
  farm: FarmState;
  nowMs: number;
  inventory: Inventory;
  moedas: number;
  message: string | null;
  onPlow: (plotId: string) => void;
  onPlant: (plotId: string, cropId: string) => void;
  onWater: (plotId: string) => void;
  onFertilize: (plotId: string, itemId: string) => void;
  onHarvest: (plotId: string) => void;
  onClear: (plotId: string) => void;
  onSellCrop: (itemId: string) => void;
  onBuySeed: (itemId: string) => void;
  onTeach: () => void;
};

const STAGE_LABEL: Record<PlotStage, string> = {
  vazio: "Terra dura (precisa arar)",
  arado: "Terra arada, pronta para plantar",
  semente: "Semente",
  broto: "Broto",
  maduro: "Quase pronta",
  pronto: "Pronta para colher",
  murcho: "Murcha",
};

function waterText(c: CropDef): string {
  return c.waterEveryDays === 1 ? "todo dia" : `a cada ${c.waterEveryDays} dias`;
}

function PlotView({ plotId, farm, nowMs, inventory, message, ...a }: Props & { plotId: string }) {
  const plot = farm.plots[plotId];
  if (!plot) return <p>Canteiro não encontrado.</p>;
  const stage = plotStage(plot);
  const crop = plot.cropId ? CROPS[plot.cropId] : undefined;
  const ownedCrops = Object.values(CROPS).filter((c) => countItem(inventory, c.id) > 0);
  const ownedFert = Object.keys(FERTILIZERS).filter((id) => countItem(inventory, id) > 0);

  return (
    <>
      <h2 className={styles.title}>{crop ? crop.label : "Canteiro"}</h2>
      <p className={styles.subtitle}>
        {STAGE_LABEL[stage]}
        {plot.state === "plantado" && (isWatered(plot, nowMs) ? " · regada" : " · seca")}
      </p>

      <div className={styles.actions}>
        {plot.state === "vazio" && (
          <button type="button" className={styles.action} onClick={() => a.onPlow(plotId)}>
            Arar a terra
          </button>
        )}
        {plot.state === "arado" &&
          (ownedCrops.length === 0 ? (
            <p className={styles.muted}>Você não tem frutos para plantar. Colete na exploração ou compre com o comerciante.</p>
          ) : (
            ownedCrops.map((c) => (
              <button key={c.id} type="button" className={styles.action} onClick={() => a.onPlant(plotId, c.id)}>
                Plantar {c.label} ({countItem(inventory, c.id)})
              </button>
            ))
          ))}
        {plot.state === "plantado" && stage !== "pronto" && (
          <>
            <button type="button" className={styles.action} onClick={() => a.onWater(plotId)}>
              Regar
            </button>
            {!plot.fertilized &&
              ownedFert.map((id) => (
                <button key={id} type="button" className={styles.action} onClick={() => a.onFertilize(plotId, id)}>
                  Adubar com {getItemDefinition(id)?.name ?? id}
                </button>
              ))}
          </>
        )}
        {stage === "pronto" && (
          <button type="button" className={styles.action} onClick={() => a.onHarvest(plotId)}>
            Colher
          </button>
        )}
        {plot.state === "murcho" && (
          <button type="button" className={styles.action} onClick={() => a.onClear(plotId)}>
            Limpar canteiro
          </button>
        )}
      </div>
      {crop && plot.state === "plantado" && <p className={styles.muted}>Rega: {waterText(crop)}.</p>}
      {message && <p className={styles.message}>{message}</p>}
    </>
  );
}

function MarketView({ farm, inventory, moedas, message, onSellCrop, onBuySeed }: Props) {
  const sellable = Object.keys(FARM_BUYS).filter((id) => countItem(inventory, id) > 0);
  return (
    <>
      <h2 className={styles.title}>Comerciante</h2>
      <p className={styles.subtitle}>
        Fazenda nível {farmLevel(farm.delivered)} · {farm.delivered} entregas · Moedas: {moedas}
      </p>
      <h3 className={styles.section}>Comprar para plantar</h3>
      <ul className={styles.list}>
        {FARM_SELLS.map((offer) => (
          <li key={offer.itemId}>
            <span>
              {getItemDefinition(offer.itemId)?.name ?? offer.itemId} — {offer.price} moedas
            </span>
            <button type="button" className={styles.action} disabled={moedas < offer.price} onClick={() => onBuySeed(offer.itemId)}>
              Comprar
            </button>
          </li>
        ))}
      </ul>
      <h3 className={styles.section}>Vender colheita</h3>
      {sellable.length === 0 ? (
        <p className={styles.muted}>Você não tem nada que eu compre agora.</p>
      ) : (
        <ul className={styles.list}>
          {sellable.map((id) => (
            <li key={id}>
              <span>
                {getItemDefinition(id)?.name ?? id} ×{countItem(inventory, id)} — {FARM_BUYS[id]} cada
              </span>
              <button type="button" className={styles.action} onClick={() => onSellCrop(id)}>
                Vender tudo
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p className={styles.message}>{message}</p>}
    </>
  );
}

// Fazenda (v0.7): canteiro (arar/plantar/regar/colher), comerciante (sementes e
// venda) e o livro do fazendeiro (plantas ensinadas, na janela lista+detalhes).
function FarmPanel(props: Props) {
  const { mode, plotId, onClose, farm, onTeach } = props;

  // O fazendeiro ensina as plantas comuns ao conversar com ele.
  useEffect(() => {
    if (mode === "fazendeiro") onTeach();
  }, [mode, onTeach]);

  if (mode === "fazendeiro") return <FarmBook farm={farm} onClose={onClose} />;
  if (!mode) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>
        {mode === "canteiro" && plotId ? <PlotView {...props} plotId={plotId} /> : <MarketView {...props} />}
      </div>
    </div>
  );
}

import { useState } from "react";
function FarmBook({ farm, onClose }: { farm: FarmState; onClose: () => void }) {
  const crops = Object.values(CROPS).filter((c) => farm.taught[c.id]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = crops.find((c) => c.id === selectedId) ?? crops[0];

  const items: ListDetailItem[] = crops.map((c) => {
    const def = getItemDefinition(c.id);
    return { id: c.id, label: c.label, iconSrc: def?.iconSrc, color: def?.color, sublabel: c.legendary ? "lendária" : undefined };
  });

  return (
    <ListDetailWindow
      open
      onClose={onClose}
      title="Livro do Fazendeiro"
      subtitle="Fazendeiro: “Anote tudo, é a rega que decide a colheita.”"
      items={items}
      selectedId={selected?.id ?? null}
      onSelect={setSelectedId}
      emptyText="O fazendeiro ainda não ensinou nada."
    >
      {selected && (
        <div className={styles.book_detail}>
          <h3 className={styles.title}>{selected.label}</h3>
          <p>{selected.tip}</p>
          <dl className={styles.stats}>
            <dt>Cresce em</dt>
            <dd>{selected.growDays} dia(s) regada</dd>
            <dt>Rega</dt>
            <dd>{waterText(selected)}</dd>
            <dt>Colheita</dt>
            <dd>{selected.yieldMin === selected.yieldMax ? selected.yieldMin : `${selected.yieldMin}–${selected.yieldMax}`}</dd>
          </dl>
          <p className={styles.muted}>Sem rega ela para de crescer; depois de uns dias seca, murcha. Dormir conta como meio dia seco.</p>
        </div>
      )}
    </ListDetailWindow>
  );
}

export default FarmPanel;
