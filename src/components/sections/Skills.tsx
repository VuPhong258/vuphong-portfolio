"use client";

import {
  BugIcon,
  CodeIcon,
  StackIcon,
  TranslateIcon,
  UsersIcon,
  WrenchIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "./SectionHeader";
import section from "./Section.module.css";
import styles from "./Skills.module.css";

const ICONS: Record<string, Icon> = {
  proficient: CodeIcon,
  familiar: StackIcon,
  support: BugIcon,
  tools: WrenchIcon,
  soft: UsersIcon,
  languages: TranslateIcon,
};

export function Skills() {
  const { t } = useLanguage();
  const s = t.skills;

  return (
    <section id="skills" className={section.section} aria-labelledby="skills-title">
      <div className={section.container}>
        <SectionHeader id="skills" eyebrow={s.eyebrow} title={s.title} />

        <div className={styles.grid}>
          {s.groups.map((group, i) => {
            const GroupIcon = ICONS[group.id] ?? CodeIcon;
            const featured = group.id === "proficient";
            const wide = group.id === "languages";
            return (
              <Reveal
                key={group.id}
                delay={(i % 3) * 0.08}
                className={`${styles.cell} ${featured ? styles.featured : ""} ${wide ? styles.wide : ""}`}
              >
                <div className={`glass-panel ${styles.panel}`}>
                  <div className={styles.head}>
                    <span className={styles.iconBox}>
                      <GroupIcon weight="duotone" aria-hidden="true" />
                    </span>
                    <h3 className={styles.title}>{group.title}</h3>
                    <span className={styles.count}>{group.items.length}</span>
                  </div>
                  <ul className={`${styles.items} stagger`}>
                    {group.items.map((item) => (
                      <li key={item} className={`chip ${featured ? styles.chipStrong : ""}`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
