"use client";

import { useLanguage } from "@/i18n/LanguageProvider";
import { LOCALES } from "@/i18n/dictionaries";
import styles from "./LanguageToggle.module.css";

export function LanguageToggle() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div className={styles.toggle} role="group" aria-label={t.nav.switchLanguage}>
      <span
        className={styles.thumb}
        style={{ transform: locale === "vi" ? "translateX(100%)" : "translateX(0)" }}
        aria-hidden="true"
      />
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          className={`${styles.option} ${locale === code ? styles.active : ""}`}
          aria-pressed={locale === code}
          lang={code}
          onClick={() => setLocale(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
