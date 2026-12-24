import type { ReactNode } from "react";
import styles from "./ListDetailWindow.module.scss";

export type ListDetailItem = {
  id: string;
  label: string;
  // ícone (imagem) ou, se faltar, uma letra sobre `color`
  iconSrc?: string;
  color?: string;
  sublabel?: string;
  locked?: boolean; // item ainda desconhecido: aparece esmaecido
  // primeiro frame (frente) de uma sheet 256x256 — monstros e animais
  spriteSrc?: string;
  // desconhecido: o desenho vira silhueta preta
  silhouette?: boolean;
};

export type ListDetailTab = { id: string; label: string; count?: string };

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  items: ListDetailItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  emptyText?: string;
  // abas opcionais acima da lista (ex.: categorias do Livro de Descobertas)
  tabs?: ListDetailTab[];
  activeTab?: string;
  onTab?: (id: string) => void;
  // painel da direita (detalhes do item selecionado)
  children: ReactNode;
};

// Janela PADRÃO de lista + detalhes (v0.7, Ideia 2): lista de um lado, painel
// de detalhes do outro. Desenhada uma vez e reaproveitada por bestiário,
// itens, habilidades, efeitos e missões. No celular (tela estreita) a lista
// vira uma faixa rolável em cima e o detalhe ocupa o resto.
function ListDetailWindow({ open, onClose, title, subtitle, items, selectedId, onSelect, emptyText, tabs, activeTab, onTab, children }: Props) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        {tabs && tabs.length > 0 && (
          <div className={styles.tabs} role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.id === activeTab}
                className={`${styles.tab} ${tab.id === activeTab ? styles.tab_active : ""}`}
                onClick={() => onTab?.(tab.id)}
              >
                {tab.label}
                {tab.count && <span className={styles.tab_count}> {tab.count}</span>}
              </button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <p className={styles.empty}>{emptyText ?? "Nada aqui ainda."}</p>
        ) : (
          <div className={styles.body}>
            <div className={styles.list} role="listbox" aria-label={title}>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={item.id === selectedId}
                  className={`${styles.row} ${item.id === selectedId ? styles.row_active : ""} ${item.locked ? styles.row_locked : ""}`}
                  onClick={() => onSelect(item.id)}
                >
                  {item.spriteSrc ? (
                    <span
                      className={`${styles.row_sprite} ${item.silhouette ? styles.silhouette : ""}`}
                      style={{ backgroundImage: `url(${item.spriteSrc})` }}
                    />
                  ) : item.iconSrc ? (
                    <img src={item.iconSrc} alt="" className={`${styles.row_icon} ${item.silhouette ? styles.silhouette : ""}`} />
                  ) : (
                    <span
                      className={`${styles.row_fallback} ${item.silhouette ? styles.silhouette : ""}`}
                      style={{ background: item.color ?? "#64748b" }}
                    >
                      {item.silhouette ? "?" : item.label.charAt(0)}
                    </span>
                  )}
                  <span className={styles.row_text}>
                    <span className={styles.row_label}>{item.label}</span>
                    {item.sublabel && <span className={styles.row_sub}>{item.sublabel}</span>}
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.detail}>{children}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ListDetailWindow;
