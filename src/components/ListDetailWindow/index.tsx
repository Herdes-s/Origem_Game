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
};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  items: ListDetailItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  emptyText?: string;
  // painel da direita (detalhes do item selecionado)
  children: ReactNode;
};

// Janela PADRÃO de lista + detalhes (v0.7, Ideia 2): lista de um lado, painel
// de detalhes do outro. Desenhada uma vez e reaproveitada por bestiário,
// itens, habilidades, efeitos e missões. No celular (tela estreita) a lista
// vira uma faixa rolável em cima e o detalhe ocupa o resto.
function ListDetailWindow({ open, onClose, title, subtitle, items, selectedId, onSelect, emptyText, children }: Props) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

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
                  {item.iconSrc ? (
                    <img src={item.iconSrc} alt="" className={styles.row_icon} />
                  ) : (
                    <span className={styles.row_fallback} style={{ background: item.color ?? "#64748b" }}>
                      {item.label.charAt(0)}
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
