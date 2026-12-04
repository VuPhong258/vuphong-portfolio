"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CubeTransparentIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useActiveSection } from "@/hooks/useActiveSection";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { SITE } from "@/data/site";
import styles from "./Navbar.module.css";

export const SECTION_IDS = ["home", "about", "projects", "skills", "contact"] as const;

type NavbarProps = {
  /** "hero" sits in the hero's flow; "sticky" is the fixed bar shown after scrolling. */
  variant: "hero" | "sticky";
};

export function Navbar({ variant }: NavbarProps) {
  const { t } = useLanguage();
  const active = useActiveSection(SECTION_IDS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Sticky bar: show once the hero navbar has scrolled out of view.
  useEffect(() => {
    if (variant !== "sticky") return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const show = window.scrollY > window.innerHeight * 0.6;
        setStickyVisible(show);
        if (!show) setMenuOpen(false);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [variant]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const hidden = variant === "sticky" && !stickyVisible;
  const links = SECTION_IDS.map((id) => ({ id, label: t.nav[id] }));

  return (
    <header
      className={`${styles.navbar} ${variant === "sticky" ? styles.sticky : styles.hero} ${
        hidden ? styles.stickyHidden : ""
      } ${variant === "hero" ? "animate-fade-up" : ""}`}
      style={variant === "hero" ? { animationDelay: "0.1s" } : undefined}
      inert={hidden}
      aria-hidden={hidden || undefined}
    >
      <div className={styles.inner}>
        <a href="#home" className={styles.logo} aria-label={`${SITE.name} — ${t.nav.home}`}>
          <CubeTransparentIcon className={styles.logoIcon} weight="regular" aria-hidden="true" />
          <span>{SITE.shortName}</span>
        </a>

        <nav
          aria-label={variant === "sticky" ? t.nav.stickyNav : t.nav.mainNav}
          className={styles.desktopNav}
        >
          <ul className={styles.navLinks}>
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? styles.active : undefined}
                  aria-current={active === id ? "true" : undefined}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.right}>
          <LanguageToggle />
          <div className={styles.navActions}>
            <a href="#contact" className="btn btn-outline">
              {t.nav.cta}
            </a>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className={styles.menuToggle}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <XIcon aria-hidden="true" /> : <ListIcon aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id={menuId}
        className={styles.mobileMenu}
        hidden={!menuOpen}
        aria-label={t.nav.mobileNav}
      >
        <ul>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={active === id ? styles.active : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#contact" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
          {t.nav.cta}
        </a>
      </nav>
    </header>
  );
}
