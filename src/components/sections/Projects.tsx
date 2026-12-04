"use client";

import {
  ArrowUpRightIcon,
  BrainIcon,
  ChatCircleTextIcon,
  FilesIcon,
  GithubLogoIcon,
  LockSimpleIcon,
  MusicNotesIcon,
  PauseIcon,
  SkipForwardIcon,
} from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SITE } from "@/data/site";
import { Parallax } from "@/components/motion/Parallax";
import { SectionHeader } from "./SectionHeader";
import section from "./Section.module.css";
import styles from "./Projects.module.css";

/** Illustrated cover: a stylised document-Q&A screen. */
function UniRagCover() {
  return (
    <div className={`${styles.cover} ${styles.coverRag}`} aria-hidden="true">
      <Parallax distance={32} scaleFrom={1.06} className={styles.coverScene}>
        <div className={styles.ragWindow}>
          <div className={styles.ragSidebar}>
            <FilesIcon className={styles.ragSideIcon} />
            {[72, 54, 64, 46].map((w) => (
              <span key={w} className={styles.ragDoc} style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className={styles.ragChat}>
            <span className={`${styles.bubble} ${styles.bubbleUser}`} />
            <div className={styles.bubbleRow}>
              <BrainIcon className={styles.botIcon} weight="duotone" />
              <span className={`${styles.bubble} ${styles.bubbleBot}`} />
            </div>
            <span className={`${styles.bubble} ${styles.bubbleUser} ${styles.bubbleShort}`} />
            <div className={styles.ragInput}>
              <ChatCircleTextIcon />
              <span />
            </div>
          </div>
        </div>
      </Parallax>
    </div>
  );
}

/** Illustrated cover: a stylised audio player with an equalizer. */
function MusicCover() {
  return (
    <div className={`${styles.cover} ${styles.coverMusic}`} aria-hidden="true">
      <Parallax distance={32} scaleFrom={1.06} className={styles.coverScene}>
        <div className={styles.player}>
          <div className={styles.album}>
            <MusicNotesIcon weight="fill" />
          </div>
          <div className={styles.playerBody}>
            <span className={styles.trackTitle} />
            <span className={styles.trackArtist} />
            <div className={styles.equalizer}>
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} style={{ animationDelay: `${(i % 7) * -0.17}s` }} />
              ))}
            </div>
            <div className={styles.progress}>
              <span />
            </div>
            <div className={styles.controls}>
              <PauseIcon weight="fill" className={styles.playBtn} />
              <SkipForwardIcon weight="fill" />
            </div>
          </div>
        </div>
      </Parallax>
    </div>
  );
}

const COVERS: Record<string, () => React.JSX.Element> = {
  unirag: UniRagCover,
  "music-app": MusicCover,
};

const REPOS: Record<string, string | undefined> = {
  unirag: undefined,
  "music-app": SITE.musicAppRepo,
};

export function Projects() {
  const { t } = useLanguage();
  const p = t.projects;

  return (
    <section id="projects" className={section.section} aria-labelledby="projects-title">
      <div className={section.container}>
        <SectionHeader id="projects" eyebrow={p.eyebrow} title={p.title} intro={p.intro} />

        <div className={styles.grid}>
          {p.items.map((item, i) => {
            const Cover = COVERS[item.id];
            const repo = REPOS[item.id];
            return (
              <Reveal key={item.id} delay={i * 0.12} className={styles.cardWrap}>
                <article className={`glass-panel ${styles.card}`} aria-labelledby={`${item.id}-name`}>
                  {Cover && <Cover />}

                  <div className={styles.body}>
                    <div className={styles.topline}>
                      <span className={styles.tag}>{item.tag}</span>
                      <span className={styles.year}>{item.year}</span>
                    </div>

                    <h3 id={`${item.id}-name`} className={styles.name}>
                      {item.name}
                    </h3>
                    <p className={styles.summary}>{item.summary}</p>

                    <dl className={styles.meta}>
                      <div>
                        <dt>{p.roleLabel}</dt>
                        <dd>{item.role}</dd>
                      </div>
                      <div>
                        <dt>{p.teamLabel}</dt>
                        <dd>{item.team}</dd>
                      </div>
                    </dl>

                    <ul className={`${styles.points} stagger`}>
                      {item.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>

                    <ul className={styles.metrics} aria-label={p.highlightsLabel}>
                      {item.metrics.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>

                    <div className={styles.techBlock}>
                      <p className={styles.techLabel}>{p.techLabel}</p>
                      <ul className={`${styles.tech} stagger`}>
                        {item.tech.map((tech) => (
                          <li key={tech} className="chip">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.footer}>
                      {repo ? (
                        <a
                          href={repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline"
                        >
                          <GithubLogoIcon aria-hidden="true" />
                          {p.viewCode}
                          <ArrowUpRightIcon aria-hidden="true" />
                        </a>
                      ) : (
                        <span className={styles.private}>
                          <LockSimpleIcon aria-hidden="true" />
                          {p.privateRepo}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
