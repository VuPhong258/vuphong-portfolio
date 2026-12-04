import { Reveal } from "@/components/ui/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import styles from "./Section.module.css";

type SectionHeaderProps = {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
};

export function SectionHeader({ id, eyebrow, title, intro }: SectionHeaderProps) {
  return (
    <Reveal className={styles.header}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <Parallax distance={48}>
        <h2 id={`${id}-title`} className={styles.title}>
          {title}
        </h2>
      </Parallax>
      {intro && <p className={styles.intro}>{intro}</p>}
    </Reveal>
  );
}
