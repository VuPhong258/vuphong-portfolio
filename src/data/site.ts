/** Non-localized facts used across the site. Edit here when the CV changes. */
export const SITE = {
  name: "Tran Nguyen Vu Phong",
  shortName: "VU PHONG",
  role: "Software Developer",
  email: "trannguyenvuphong258@gmail.com",
  github: "https://github.com/VuPhong258",
  githubHandle: "VuPhong258",
  musicAppRepo: "https://github.com/VuPhong258/Music-App",
  cv: {
    en: "/cv/Tran-Nguyen-Vu-Phong-CV-EN.pdf",
    vi: "/cv/Tran-Nguyen-Vu-Phong-CV-VI.pdf",
  },
  /** Copyright year. Kept static so the page can be fully prerendered. */
  year: 2026,
} as const;

/** Absolute origin of the site, without a trailing slash. */
export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  for (const value of candidates) {
    if (!value) continue;
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      return new URL(withScheme).origin;
    } catch {
      /* malformed value: try the next one */
    }
  }
  return "http://localhost:3000";
}
