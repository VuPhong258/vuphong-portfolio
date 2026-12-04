import { Reveal } from "@/components/ui/Reveal";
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
      <h2 id={`${id}-title`} className={styles.title}>
        {title}
      </h2>
      {intro && <p className={styles.intro}>{intro}</p>}
    </Reveal>
  );
}
