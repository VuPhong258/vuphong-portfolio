"use client";

import { ArrowUpIcon, CubeTransparentIcon, GithubLogoIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { SITE } from "@/data/site";
import styles from "./Footer.module.css";

/** `year` comes from the server (cached), so it rolls over without a code edit. */
export function Footer({ year }: { year: number }) {
  const { t } = useLanguage();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <CubeTransparentIcon aria-hidden="true" className={styles.logo} />
          <p>
            © {year} {SITE.name}. {t.footer.rights}
            <span className={styles.built}> · {t.footer.builtWith}</span>
          </p>
        </div>
        <div className={styles.actions}>
          <a href={SITE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <GithubLogoIcon aria-hidden="true" />
          </a>
          <a href={`mailto:${SITE.email}`} aria-label="Email">
            <EnvelopeSimpleIcon aria-hidden="true" />
          </a>
          <a href="#home" aria-label={t.footer.backToTop} className={styles.top}>
            <ArrowUpIcon aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
