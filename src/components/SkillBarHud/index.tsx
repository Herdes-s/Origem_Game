import type { PlayerSkills } from "../../entities/player/playerSkills";
import { ACTIVE_SKILL_SLOT_COUNT, PASSIVE_SKILL_SLOT_COUNT } from "../../entities/player/playerSkills";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import styles from "./SkillBarHud.module.scss";

type Props = {
  skills: PlayerSkills;
  unlockedActiveSlots: number;
};

// Barra de habilidades — sempre visível, só MOSTRA o que está equipado
// por enquanto (cadeado nos slots ainda travados, ícone/inicial nos
// equipados). Tocar pra usar a habilidade (e mirar de longo alcance) é a
// Parte 8 — aqui é só o "espelho" de tela do que o livro de habilidades
// (SkillBookPanel, aberto pelo menu) equipou.
function SkillBarHud({ skills, unlockedActiveSlots }: Props) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        {Array.from({ length: ACTIVE_SKILL_SLOT_COUNT }).map((_, i) => {
          const locked = i >= unlockedActiveSlots;
          const skillId = skills.active[i];
          const def = !locked && skillId ? getSkillDefinition(skillId) : undefined;

          return (
            <div
              key={i}
              className={`${styles.slot} ${locked ? styles.slot_locked : ""}`}
              title={locked ? "Travado" : def?.name}
            >
              {locked ? (
                <img src="/assets/icons/cadeado.png" alt="" className={styles.lock_icon} />
              ) : def ? (
                def.iconSrc ? (
                  <img src={def.iconSrc} alt={def.name} className={styles.icon_img} />
                ) : (
                  <span className={styles.icon} style={{ background: def.color }}>
                    {def.name.charAt(0)}
                  </span>
                )
              ) : null}
            </div>
          );
        })}
      </div>
      <div className={styles.row}>
        {Array.from({ length: PASSIVE_SKILL_SLOT_COUNT }).map((_, i) => {
          const skillId = skills.passive[i];
          const def = skillId ? getSkillDefinition(skillId) : undefined;

          return (
            <div key={i} className={`${styles.slot} ${styles.slot_passive}`} title={def?.name}>
              {def ? (
                def.iconSrc ? (
                  <img src={def.iconSrc} alt={def.name} className={styles.icon_img} />
                ) : (
                  <span className={styles.icon} style={{ background: def.color }}>
                    {def.name.charAt(0)}
                  </span>
                )
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SkillBarHud;
