import type { PlayerSkills } from "../../entities/player/playerSkills";
import {
  ACTIVE_SKILL_SLOT_COUNT,
  PASSIVE_SKILL_SLOT_COUNT,
} from "../../entities/player/playerSkills";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import { SKILL_RARITY_COLOR } from "../../entities/skills/skillRarity";
import { getEffectiveCooldownMs } from "../../entities/skills/skillProgression";
import SkillCooldownShade from "../SkillCooldownShade";
import styles from "./SkillBarHud.module.scss";

type Props = {
  skills: PlayerSkills;
  unlockedActiveSlots: number;
  // Habilidade de longo alcance armada esperando o toque de mira no
  // cenário (v0.6, parte 8) — só pra destacar visualmente o slot dela.
  aimingSkillId: string | null;
  // Toque num slot ATIVO com habilidade equipada. Slot vazio, travado ou
  // passivo não chama nada (passiva não se "ativa" — fica sempre ligada
  // enquanto equipada).
  onActivate: (skillId: string) => void;
  // Cooldowns por habilidade (ver SkillCooldownShade) — pra sombra no slot.
  cooldownsRef: React.RefObject<Record<string, number>>;
};

// Barra de habilidades — sempre visível. Ativos agora são BOTÕES de
// verdade (v0.6, parte 8): tocar dispara curto alcance na hora, ou arma
// a mira de longo alcance (ver GamePage → handleActivateSkill). Passivos
// continuam só mostrando (nenhuma lógica de passiva existe ainda).
function SkillBarHud({
  skills,
  unlockedActiveSlots,
  aimingSkillId,
  onActivate,
  cooldownsRef,
}: Props) {
  return (
    <div className={styles.wrapper}>
      {/* Fileira ativa: no mobile as habilidades ficam em volta do botão de
          ataque (ControlGame), então aqui ela some. A de passivas continua. */}
      <div className={`${styles.row} ${styles.row_active}`}>
        {Array.from({ length: ACTIVE_SKILL_SLOT_COUNT }).map((_, i) => {
          const locked = i >= unlockedActiveSlots;
          const skillId = skills.active[i];
          const def =
            !locked && skillId ? getSkillDefinition(skillId) : undefined;
          const isAiming = !!def && aimingSkillId === def.id;

          return (
            <button
              key={i}
              type="button"
              className={`${styles.slot} ${locked ? styles.slot_locked : ""} ${isAiming ? styles.slot_aiming : ""}`}
              disabled={locked || !def}
              onClick={() => def && onActivate(def.id)}
              style={
                def && !isAiming
                  ? {
                      borderStyle: "solid",
                      borderColor: SKILL_RARITY_COLOR[def.rarity],
                    }
                  : undefined
              }
              title={locked ? "Travado" : def?.name}
            >
              {locked ? (
                <img
                  src="/assets/icons/cadeado.png"
                  alt=""
                  className={styles.lock_icon}
                />
              ) : def ? (
                def.iconSrc ? (
                  <img
                    src={def.iconSrc}
                    alt={def.name}
                    className={styles.icon_img}
                  />
                ) : (
                  <span
                    className={styles.icon}
                    style={{ background: def.color }}
                  >
                    {def.name.charAt(0)}
                  </span>
                )
              ) : null}
              {def && (
                <SkillCooldownShade
                  skillId={def.id}
                  cooldownMs={getEffectiveCooldownMs(
                    def,
                    skills.learned[def.id]?.level ?? 1,
                  )}
                  cooldownsRef={cooldownsRef}
                />
              )}
              {!locked && <span className={styles.hotkey}>{i + 1}</span>}
            </button>
          );
        })}
      </div>
      <div className={styles.row}>
        {Array.from({ length: PASSIVE_SKILL_SLOT_COUNT }).map((_, i) => {
          const skillId = skills.passive[i];
          const def = skillId ? getSkillDefinition(skillId) : undefined;

          return (
            <div
              key={i}
              className={`${styles.slot} ${styles.slot_passive}`}
              style={
                def
                  ? { borderColor: SKILL_RARITY_COLOR[def.rarity] }
                  : undefined
              }
              title={def?.name}
            >
              {def ? (
                def.iconSrc ? (
                  <img
                    src={def.iconSrc}
                    alt={def.name}
                    className={styles.icon_img}
                  />
                ) : (
                  <span
                    className={styles.icon}
                    style={{ background: def.color }}
                  >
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
