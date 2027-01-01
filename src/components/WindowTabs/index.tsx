import styles from "./WindowTabs.module.scss";

export type WindowTabId = "status" | "inventory" | "skills";

const TABS: { id: WindowTabId; label: string }[] = [
  { id: "status", label: "Status" },
  { id: "inventory", label: "Mochila" },
  { id: "skills", label: "Habilidades" },
];

type Props = {
  active: WindowTabId;
  onSelect?: (tab: WindowTabId) => void;
};

// Abas do personagem (v0.7): Status | Mochila | Habilidades. As três janelas
// continuam sendo painéis próprios, mas todas mostram esta mesma barra no topo
// — tocar numa aba troca de janela sem fechar e reabrir pelo menu.
function WindowTabs({ active, onSelect }: Props) {
  if (!onSelect) return null;
  return (
    <div className={styles.tabs} role="tablist" aria-label="Personagem">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === active}
          className={`${styles.tab} ${tab.id === active ? styles.tab_active : ""}`}
          onClick={(e) => {
            if (tab.id !== active) onSelect(tab.id);
            e.currentTarget.blur(); // não deixa o foco "roubar" o Espaço de atacar
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default WindowTabs;
