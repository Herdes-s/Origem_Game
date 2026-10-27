import { useEffect, useRef } from "react";
import styles from "./SkillCooldownShade.module.scss";

type Props = {
  skillId: string;
  cooldownMs: number;
  // Registro de "quando cada habilidade saiu pela última vez"
  // (performance.now) — o MESMO que o disparo usa pra bloquear (ver
  // checkSkillUsable em entities/skills/activateSkill.ts), então a sombra
  // nunca mente sobre quando dá pra usar de novo.
  cooldownsRef: React.RefObject<Record<string, number>>;
};

// Sombra de cooldown por cima de um botão/slot de habilidade (v0.6): um
// "relógio" escuro que vai sendo varrido no sentido horário até a
// habilidade ficar pronta. O cooldown vive numa ref (não em state, muda a
// 60fps e o loop do jogo nem sabe da UI), então este componente lê a ref
// num requestAnimationFrame próprio e escreve direto numa variável CSS
// (`--cd`, 1 = recém usada, 0 = pronta) — sem re-renderizar nada em
// volta. Posiciona-se absoluto por cima do pai (que precisa ser
// `position: relative/absolute`) e não pega toque.
function SkillCooldownShade({ skillId, cooldownMs, cooldownsRef }: Props) {
  const shadeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    let lastValue = -1;

    const tick = () => {
      const el = shadeRef.current;
      if (el) {
        const lastUsed = cooldownsRef.current[skillId];
        const remaining = lastUsed === undefined ? 0 : cooldownMs - (performance.now() - lastUsed);
        // Arredonda em passos de 0,5% — não vale escrever no DOM mais
        // fino que isso, e quando pronta (0) quase nunca escreve.
        const value = remaining > 0 ? Math.round((remaining / cooldownMs) * 200) / 200 : 0;
        if (value !== lastValue) {
          lastValue = value;
          el.style.setProperty("--cd", String(value));
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [skillId, cooldownMs, cooldownsRef]);

  return <span ref={shadeRef} className={styles.shade} />;
}

export default SkillCooldownShade;
