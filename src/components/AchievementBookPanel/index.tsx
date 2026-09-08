import { useState } from "react";
import { buildBookSections, type DiscoveryState } from "../../entities/discoveries/discoveries";
import styles from "./AchievementBookPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  discoveries: DiscoveryState;
};

// Livro de conquistas (v0.5) — mostra só o que já foi descoberto (ver
// buildBookSections em entities/discoveries/discoveries.ts), organizado
// pelas mesmas categorias técnicas dos itens (Armas, Materiais,
// Plantas...) mais uma seção "Monstros". Nada de "???" pra quem ainda
// não descobriu — a seção inteira só aparece quando tem pelo menos 1
// entrada nela.
function AchievementBookPanel({ open, onClose, discoveries }: Props) {
  const sections = buildBookSections(discoveries);
  const [activeSectionKey, setActiveSectionKey] = useState<string | null>(null);

  if (!open) return null;

  const totalDiscovered = sections.reduce((sum, s) => sum + s.entries.length, 0);
  const activeSection = sections.find((s) => s.key === activeSectionKey) ?? sections[0] ?? null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        <h2 className={styles.title}>Livro de Descobertas</h2>
        <p className={styles.subtitle}>{totalDiscovered} descoberta{totalDiscovered === 1 ? "" : "s"} até agora</p>

        {sections.length === 0 ? (
          <p className={styles.empty}>Nada descoberto ainda. Colete itens e enfrente monstros pra preencher o livro.</p>
        ) : (
          <>
            <div className={styles.tabs}>
              {sections.map((section) => (
                <button
                  key={section.key}
                  type="button"
                  className={`${styles.tab} ${activeSection?.key === section.key ? styles.tab_active : ""}`}
                  onClick={() => setActiveSectionKey(section.key)}
                >
                  {section.label} <span className={styles.tab_count}>{section.entries.length}</span>
                </button>
              ))}
            </div>

            <div className={styles.entry_list}>
              {activeSection?.entries.map((entry) => (
                <div key={entry.id} className={styles.entry}>
                  {entry.iconSrc ? (
                    <img src={entry.iconSrc} alt="" className={styles.entry_icon_img} />
                  ) : (
                    <span className={styles.entry_icon_fallback} style={{ background: entry.color }}>
                      {entry.name.charAt(0)}
                    </span>
                  )}
                  <div className={styles.entry_text}>
                    <p className={styles.entry_name}>{entry.name}</p>
                    {entry.description && <p className={styles.entry_description}>{entry.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AchievementBookPanel;
