"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  MapPinIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SITE } from "@/data/site";
import { contactSchema, type ContactField } from "@/lib/contactSchema";
import { SectionHeader } from "./SectionHeader";
import section from "./Section.module.css";
import styles from "./Contact.module.css";

type Status = "idle" | "sending" | "success" | "error" | "unavailable" | "limited";
const FIELDS: ContactField[] = ["name", "email", "message"];

export function Contact() {
  const { t } = useLanguage();
  const c = t.contact;
  const f = c.form;

  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<ContactField, boolean>>>({});
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const bad: Partial<Record<ContactField, boolean>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (FIELDS.includes(key as ContactField)) bad[key as ContactField] = true;
      }
      setErrors(bad);
      setStatus("idle");
      const first = FIELDS.find((name) => bad[name]);
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (res.ok) {
        setStatus("success");
        form.reset();
      } else {
        setStatus(res.status === 503 ? "unavailable" : res.status === 429 ? "limited" : "error");
      }
    } catch {
      setStatus("error");
    }
  };

  const fieldError = (name: ContactField) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className={styles.fieldError}>
        {f.errors[name]}
      </p>
    ) : null;

  const describedBy = (name: ContactField) => (errors[name] ? `contact-${name}-error` : undefined);

  return (
    <section id="contact" className={section.section} aria-labelledby="contact-title">
      <div className={`${section.container} ${styles.layout}`}>
        <div>
          <SectionHeader id="contact" eyebrow={c.eyebrow} title={c.title} intro={c.intro} />

          <Reveal className={`${styles.methods} stagger`}>
            <div className={styles.method}>
              <span className={styles.methodIcon}>
                <EnvelopeSimpleIcon aria-hidden="true" />
              </span>
              <div className={styles.methodText}>
                <span className={styles.methodLabel}>{c.emailLabel}</span>
                <a href={`mailto:${SITE.email}`} className={styles.methodValue}>
                  {SITE.email}
                </a>
              </div>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={copyEmail}
                aria-label={copied ? c.copied : c.copy}
                title={copied ? c.copied : c.copy}
              >
                {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? c.copied : ""}
              </span>
            </div>

            <div className={styles.method}>
              <span className={styles.methodIcon}>
                <GithubLogoIcon aria-hidden="true" />
              </span>
              <div className={styles.methodText}>
                <span className={styles.methodLabel}>{c.githubLabel}</span>
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.methodValue}
                >
                  github.com/{SITE.githubHandle}
                </a>
              </div>
            </div>

            <div className={styles.method}>
              <span className={styles.methodIcon}>
                <MapPinIcon aria-hidden="true" />
              </span>
              <div className={styles.methodText}>
                <span className={styles.methodLabel}>{c.locationLabel}</span>
                <span className={styles.methodValue}>{c.location}</span>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className={styles.formWrap}>
          <form className={`glass-panel ${styles.form}`} onSubmit={onSubmit} noValidate>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="contact-name">{f.name}</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={f.namePlaceholder}
                  maxLength={100}
                  aria-invalid={errors.name || undefined}
                  aria-describedby={describedBy("name")}
                  required
                />
                {fieldError("name")}
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email">{f.email}</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={f.emailPlaceholder}
                  maxLength={200}
                  aria-invalid={errors.email || undefined}
                  aria-describedby={describedBy("email")}
                  required
                />
                {fieldError("email")}
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-message">{f.message}</label>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                placeholder={f.messagePlaceholder}
                maxLength={5000}
                aria-invalid={errors.message || undefined}
                aria-describedby={describedBy("message")}
                required
              />
              {fieldError("message")}
            </div>

            {/* Honeypot — hidden from people and assistive tech */}
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="contact-hp">Leave this field empty</label>
              <input id="contact-hp" name="website" type="text" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" data-form-type="other" />
            </div>

            <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
              {status === "sending" ? f.sending : f.submit}
              <PaperPlaneTiltIcon aria-hidden="true" />
            </button>

            <div aria-live="polite" className={styles.statusArea}>
              {status === "success" && (
                <p className={`${styles.notice} ${styles.success}`}>
                  <CheckCircleIcon weight="fill" aria-hidden="true" />
                  {f.success}
                </p>
              )}
              {(status === "error" || status === "unavailable" || status === "limited") && (
                <p className={`${styles.notice} ${styles.error}`}>
                  <WarningCircleIcon weight="fill" aria-hidden="true" />
                  <span>
                    {status === "unavailable"
                      ? f.errors.unavailable
                      : status === "limited"
                        ? f.errors.rateLimited
                        : f.errors.generic}{" "}
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </span>
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
