"use client";

import { useRef } from "react";
import { BriefcaseIcon, CheckCircleIcon, GraduationCapIcon } from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { useScrollLinked } from "@/components/motion/useScrollLinked";
import { SectionHeader } from "./SectionHeader";
import section from "./Section.module.css";
import styles from "./About.module.css";

export function About() {
  const { t } = useLanguage();
  const a = t.about;
  const timelineRef = useRef<HTMLDivElement>(null);
  // The bright line grows down the timeline as it scrolls through the viewport.
  useScrollLinked(timelineRef, 0.85, 0.55);

  return (
    <section id="about" className={section.section} aria-labelledby="about-title">
      <div className={section.container}>
        <SectionHeader id="about" eyebrow={a.eyebrow} title={a.title} />

        <div className={styles.introGrid}>
          <Reveal className={styles.story}>
            {a.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <h3 className={styles.subheading}>{a.strengthsTitle}</h3>
            <ul className={styles.strengths}>
              {a.strengths.map((s) => (
                <li key={s}>
                  <CheckCircleIcon weight="fill" aria-hidden="true" />
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className={`glass-panel ${styles.facts}`}>
            <dl>
              {a.facts.map((f) => (
                <div key={f.label} className={styles.fact}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className={styles.timelineGrid}>
          <div>
            <Reveal>
              <h3 className={styles.blockTitle}>
                <BriefcaseIcon aria-hidden="true" />
                {a.experienceTitle}
              </h3>
            </Reveal>
            <div ref={timelineRef} className={styles.timelineWrap}>
              <span className={styles.timelineLine} aria-hidden="true" />
              <ol className={styles.timeline}>
                {a.experience.map((job, i) => (
                  <li key={job.company} className={styles.timelineItem}>
                    <Reveal delay={i * 0.1} className={`glass-panel ${styles.jobCard}`}>
                      <div className={styles.jobHead}>
                        <div>
                          <h4 className={styles.jobRole}>{job.role}</h4>
                          <p className={styles.jobCompany}>
                            {job.company} <span aria-hidden="true">·</span> {job.location}
                          </p>
                        </div>
                        <span className="chip">{job.period}</span>
                      </div>
                      <ul className={`${styles.jobPoints} stagger`}>
                        {job.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div>
            <Reveal>
              <h3 className={styles.blockTitle}>
                <GraduationCapIcon aria-hidden="true" />
                {a.educationTitle}
              </h3>
            </Reveal>
            <Reveal delay={0.1} className={`glass-panel ${styles.eduCard}`}>
              <h4 className={styles.jobRole}>{a.education.school}</h4>
              <p className={styles.jobCompany}>{a.education.degree}</p>
              <span className="chip">{a.education.period}</span>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
