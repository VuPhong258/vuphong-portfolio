# Tran Nguyen Vu Phong — Portfolio

Personal portfolio built with **Next.js (App Router) + TypeScript**. English by default, with an **EN | VI** toggle in the navbar (the choice is remembered in the browser).

Sections: Hero · About (experience & education) · Projects · Skills · Contact.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```

## Where to edit content

| What | File |
| --- | --- |
| All text (English + Vietnamese) | `src/i18n/dictionaries.ts` |
| Email, GitHub, CV file paths | `src/data/site.ts` |
| CV PDFs (download buttons) | `public/cv/Tran-Nguyen-Vu-Phong-CV-EN.pdf`, `public/cv/Tran-Nguyen-Vu-Phong-CV-VI.pdf` |
| Colors, fonts, buttons | `src/app/globals.css` |

When your CV changes: replace the two PDFs and update `dictionaries.ts` (the `vi` object must have the same keys as `en`, TypeScript will tell you if one is missing).

## Hero background video

The hero reel (`public/video/hero-reel.*`) is drawn by code in `scripts/render-hero-video.mjs`: four scenes (code wall, data globe, neon grid, hyperspace) joined by ffmpeg transitions, ~15 s, looping seamlessly. To change it, edit the scene functions and re-render (needs [ffmpeg](https://ffmpeg.org) on your PATH; takes a few minutes):

```bash
npm i --no-save @napi-rs/canvas   # once; kept out of package.json so deploys stay lean
npm run render:video
```

## Contact form (Resend)

The form posts to `/api/contact`, which emails you through [Resend](https://resend.com).

1. Create a free Resend account and an API key.
2. Copy `.env.example` to `.env.local` and fill in:
   - `RESEND_API_KEY` — your key
   - `CONTACT_TO_EMAIL` — where messages go. Without a verified domain, Resend only delivers to **the email you signed up with**, so use that one.
3. Optional: after verifying your own domain in Resend, set `CONTACT_FROM_EMAIL`.

If the key is missing, the form tells visitors to email you directly instead of failing silently.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repository (framework is detected automatically).
3. In **Settings → Environment Variables**, add `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (and optionally `NEXT_PUBLIC_SITE_URL` if you use a custom domain).
4. Deploy. Every push to the main branch redeploys.
