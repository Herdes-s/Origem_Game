import type { Inventory } from "../../entities/items/itemTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import { countItem } from "../../entities/items/inventory";
import { canCraft } from "../../entities/items/crafting/craftItem";
import { RECIPES } from "../../entities/items/crafting/recipes";
import {
  isOrderReady,
  type CraftOrder,
} from "../../entities/items/crafting/craftQueue";
import type { NpcRole } from "../../entities/npc/npcTypes";
import styles from "./CraftPanel.module.scss";

// CraftPanel nunca lida com "guilda"/"mural" (SellPanel/QuestBoardPanel
// cuidam deles) nem com "guarda" (nunca abre painel nenhum — os guardas
// do labirinto sempre têm diálogo, ver data/dialogues/index.ts). Excluir
// aqui no tipo é o que faz o compilador confirmar isso sozinho, sem
// precisar de um `default` silencioso no SHOP_TITLES.
type CraftShop = Exclude<NpcRole, "guilda" | "mural" | "guarda" | "hospedaria" | "cama" | "canteiro" | "fazendeiro" | "comerciante">;

type Props = {
  open: boolean;
  shop: CraftShop | null;
  onClose: () => void;
  inventory: Inventory;
  onCraft: (recipeId: string) => void;
  craftQueue: CraftOrder[];
  currentGameMs: number;
  onCollect: (orderId: string) => void;
};

const SHOP_TITLES: Record<CraftShop, string> = {
  pocoes: "Alquimia",
  forja: "Forja",
};

const SHOP_ICONS: Record<CraftShop, string> = {
  pocoes: "/assets/icons/alquimia.png",
  forja: "/assets/icons/forja.png",
};

// Painel de craft — reaproveitado por qualquer loja (Loja de Poções,
// Forja...); `shop` decide quais receitas de RECIPES aparecem e o
// título. Só existe dentro do local certo (abre sozinho perto do NPC
// correspondente, ver GamePage/index.tsx). Toda receita em RECIPES já é
// "conhecida" de cara, não tem sistema de aprender receita ainda.
//
// Craft não é mais instantâneo (ver craftQueue.ts): cada receita pode ter
// pedidos pendentes (ainda contando) e/ou prontos (esperando serem
// coletados) — mostrados embaixo do botão "Craftar" quando existirem.
function CraftPanel({
  open,
  shop,
  onClose,
  inventory,
  onCraft,
  craftQueue,
  currentGameMs,
  onCollect,
}: Props) {
  if (!open || !shop) return null;

  const recipes = RECIPES.filter((r) => r.shop === shop);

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
          <h2 className={styles.title}>
            <img src={SHOP_ICONS[shop]} alt="" className={styles.title_icon} />
            {SHOP_TITLES[shop]}
          </h2>

          <ul className={styles.recipe_list}>
            {recipes.map((recipe) => {
              const resultDef = getItemDefinition(recipe.resultItemId);
              const craftable = canCraft(inventory, recipe);

              // Pedidos dessa receita específica (pode ter mais de uma
              // fila diferente rolando na mesma loja ao mesmo tempo — ex:
              // 2 machados e 1 picareta pendentes na forja simultaneamente).
              const ordersForRecipe = craftQueue.filter(
                (o) => o.recipeId === recipe.id,
              );
              const readyOrders = ordersForRecipe.filter((o) =>
                isOrderReady(o, currentGameMs),
              );
              const pendingOrders = ordersForRecipe.filter(
                (o) => !isOrderReady(o, currentGameMs),
              );
              // Mais antigo primeiro (ordem de chegada na fila) — é o que
              // está "na vez" agora.
              const activeOrder = pendingOrders[0] ?? null;
              // O início REAL de trabalho não é startedAtGameMs (quando o
              // pedido foi feito) — é readyAtGameMs - craftMs, que já
              // embute a espera por qualquer pedido anterior da MESMA LOJA
              // (ver enqueueCraftOrder em craftQueue.ts: readyAtGameMs =
              // fim do pedido anterior + craftMs). Sem isso, um pedido que
              // ainda está na fila (esperando o de antes terminar) já
              // mostraria a barra andando, como se estivesse craftando.
              const trueStartMs = activeOrder
                ? activeOrder.readyAtGameMs - recipe.craftMs
                : 0;
              const percent = activeOrder
                ? Math.max(
                    0,
                    Math.min(1, (currentGameMs - trueStartMs) / recipe.craftMs),
                  )
                : 0;

              return (
                <li key={recipe.id} className={styles.recipe}>
                  <div className={styles.recipe_header}>
                    {resultDef?.iconSrc ? (
                      <img
                        src={resultDef.iconSrc}
                        alt={resultDef.name}
                        className={styles.recipe_icon_img}
                      />
                    ) : (
                      <span
                        className={styles.recipe_icon}
                        style={{ background: resultDef?.color }}
                      >
                        {resultDef?.name.charAt(0)}
                      </span>
                    )}
                    <div>
                      <strong>{resultDef?.name ?? recipe.resultItemId}</strong>
                      {resultDef?.description && (
                        <p className={styles.recipe_desc}>
                          {resultDef.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <ul className={styles.ingredient_list}>
                    {recipe.ingredients.map((ing) => {
                      const def = getItemDefinition(ing.itemId);
                      const have = countItem(inventory, ing.itemId);
                      const enough = have >= ing.quantity;

                      return (
                        <li
                          key={ing.itemId}
                          className={
                            enough
                              ? styles.ingredient_ok
                              : styles.ingredient_missing
                          }
                        >
                          {def?.name ?? ing.itemId}: {have} / {ing.quantity}
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    className={styles.craft_button}
                    disabled={!craftable}
                    onClick={() => onCraft(recipe.id)}
                  >
                    Craftar
                  </button>

                  {ordersForRecipe.length > 0 && (
                    <div className={styles.queue_status}>
                      {activeOrder && (
                        <>
                          <span className={styles.queue_count}>
                            Craftando {ordersForRecipe.length}x{" "}
                            {resultDef?.name ?? recipe.resultItemId}
                          </span>
                          <div className={styles.progress_track}>
                            <div
                              className={styles.progress_fill}
                              style={{ width: `${percent * 100}%` }}
                            />
                          </div>
                        </>
                      )}

                      {readyOrders.length > 0 && (
                        <button
                          type="button"
                          className={styles.collect_order_button}
                          onClick={() => onCollect(readyOrders[0].id)}
                        >
                          Coletar
                          {readyOrders.length > 1
                            ? ` (${readyOrders.length} prontos)`
                            : ""}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CraftPanel;
