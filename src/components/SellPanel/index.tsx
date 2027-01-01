import type { Inventory } from "../../entities/items/itemTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import { countItem } from "../../entities/items/inventory";
import { GUILD_SELL_LIST } from "../../entities/items/trading/sell";
import ItemDetail from "../ItemDetail";
import styles from "./SellPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  inventory: Inventory;
  moedas: number;
  onSell: (itemId: string) => void;
};

// Painel de venda do Mestre da Guilda — vende tudo que tiver de um item
// de uma vez (sem input de quantidade, sem fila: diferente de craftar,
// vender é instantâneo). O mural de missões agora é um objeto separado
// na guilda (ver QuestBoardPanel/index.tsx), não aparece mais aqui.
// GUILD_SELL_LIST hoje é fixa (só a Guilda vende algo); se outra loja
// passar a comprar item no futuro, essa lista vira parametrizável por
// `shop` igual o RECIPES do CraftPanel.
function SellPanel({ open, onClose, inventory, moedas, onSell }: Props) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={`${styles.panel} panel-frame`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close_button}
          onClick={onClose}
          type="button"
          aria-label="Fechar"
        >
          <img
            src="/assets/icons/fechar.png"
            alt=""
            className={styles.close_icon}
          />
        </button>
        <div className="panel-scroll">
          <h2 className={styles.title}>Guilda dos Aventureiros</h2>
          <p className={styles.subtitle}>Suas moedas: {moedas}</p>

          <ul className={styles.item_list}>
            {GUILD_SELL_LIST.map((sellable) => {
              const def = getItemDefinition(sellable.itemId);
              const have = countItem(inventory, sellable.itemId);
              const total = have * sellable.price;

              return (
                <li key={sellable.itemId} className={styles.item}>
                  <div className={styles.item_header}>
                    {def?.iconSrc ? (
                      <img
                        src={def.iconSrc}
                        alt={def.name}
                        className={styles.item_icon_img}
                      />
                    ) : (
                      <span
                        className={styles.item_icon}
                        style={{ background: def?.color }}
                      >
                        {def?.name.charAt(0)}
                      </span>
                    )}
                    <div>
                      {/* Tooltip padrão: nome, tipo, efeito, secundários, descrição, valor */}
                      <ItemDetail itemId={sellable.itemId} />
                      <p className={styles.item_desc}>Você tem {have}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.sell_button}
                    disabled={have <= 0}
                    onClick={() => onSell(sellable.itemId)}
                  >
                    Vender tudo ({have}x = {total} moedas)
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default SellPanel;
