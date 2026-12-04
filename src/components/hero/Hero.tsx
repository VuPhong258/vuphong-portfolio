"use client";

import {
  ArrowRightIcon,
  DownloadSimpleIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react";
import { useRef } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useScrollLinked } from "@/components/motion/useScrollLinked";
import { SITE } from "@/data/site";
import { AnimatedBackground } from "./AnimatedBackground";
import { HeroVideo } from "./HeroVideo";
import { Navbar } from "./Navbar";
import styles from "./Hero.module.css";

export function Hero() {
  const { t, locale } = useLanguage();
  const h = t.hero;

  // As the hero scrolls away (--p 0 → 1), its content fades and lifts while
  // the background slowly zooms in; see Hero.module.css.
  const sectionRef = useRef<HTMLElement>(null);
  useScrollLinked(sectionRef, 0, 0);

  return (
    <section ref={sectionRef} id="home" className={styles.heroSection} aria-label={t.nav.home}>
      <div className={styles.backgroundContainer} aria-hidden="true">
        <div className={styles.backgroundScene}>
          <HeroVideo />
          <AnimatedBackground particlesOnly />
        </div>
        <div className={styles.overlay} />
      </div>

      <Navbar variant="hero" />

      <div className={styles.heroContent}>
        <div className={styles.textWrapper}>
          <p className={`${styles.greeting} animate-fade-up`} style={{ animationDelay: "0.1s" }}>
            {h.greeting}
          </p>
          <h1 className={`${styles.mainTitle} animate-fade-up`} style={{ animationDelay: "0.2s" }}>
            {h.titleLine1}
            <br />
            {h.titleLine2}
          </h1>
          <p className={`${styles.subTitle} animate-fade-up`} style={{ animationDelay: "0.3s" }}>
            <span className="accent-text-gradient">{h.subtitle}</span>
          </p>
          <p className={`${styles.description} animate-fade-up`} style={{ animationDelay: "0.3s" }}>
            {h.description}
          </p>
          <div className={`${styles.ctaGroup} animate-fade-up`} style={{ animationDelay: "0.5s" }}>
            <a href="#projects" className="btn btn-primary">
              {h.viewWork} <ArrowRightIcon aria-hidden="true" />
            </a>
            <a href={SITE.cv[locale]} className="btn btn-outline" download>
              {h.downloadCv} <DownloadSimpleIcon aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className={styles.heroFooterWrap}>
        <div className={`${styles.heroFooter} animate-fade-up`} style={{ animationDelay: "0.5s" }}>
          <div className={styles.footerLeft}>
            <div className={styles.socialLinks}>
              <a href={SITE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <GithubLogoIcon aria-hidden="true" />
              </a>
              <a href={`mailto:${SITE.email}`} aria-label="Email">
                <EnvelopeSimpleIcon aria-hidden="true" />
              </a>
            </div>

            <ul className={styles.statsGroup}>
              {h.stats.map((stat, i) => (
                <li key={stat.value + i} className={styles.statWrap}>
                  {i > 0 && <span className={styles.statLine} aria-hidden="true" />}
                  <span className={styles.stat}>
                    <span className={styles.statNumber}>{stat.value}</span>
                    <span className={styles.statLabel}>
                      {stat.label[0]}
                      <br />
                      {stat.label[1]}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <a href="#about" className={styles.scrollIndicator} aria-label={h.scroll}>
            <span className={styles.mouse}>
              <span className={styles.wheel} />
            </span>
            <span className={styles.scrollText}>{h.scroll}</span>
          </a>

          <div className={`glass-panel ${styles.availabilityCard}`}>
            <div className={styles.status}>
              <span className={styles.pulseDot} aria-hidden="true" />
              <span className={styles.statusText}>{h.status}</span>
            </div>
            <p>{h.statusText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
