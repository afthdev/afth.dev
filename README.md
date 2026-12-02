# Akbar Maulana Alfatih — personal site

Next.js (App Router) + Tailwind v4. Frontend only, no backend; all content lives in `src/data/site.ts`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Where things are

- `src/data/site.ts` — every piece of copy: bio, skills, experience, projects, education, certs, contact.
- `src/app/page.tsx` — the one-page site (hero, about, skills, work, projects, education, contact).
- `src/app/cv/page.tsx` — print-optimised résumé. `/cv` → "Print / Save as PDF".
- `src/app/globals.css` — colour tokens (light + dark), reveal animations, print styles.
- `src/components/` — `Reveal` (CSS scroll animation), `ExperienceItem` (show-more bullets), `ThemeToggle`, `PrintButton`.

## Before deploying

1. Set the real domain in `src/app/layout.tsx` (`url`), `src/app/sitemap.ts`, and `src/app/robots.ts`.
2. `npm run build` and deploy to Vercel (or any Node host). Everything is static.
3. Dark/light follows the OS on first visit, then the toggle wins and is stored in `localStorage`.

Note: eslint is not installed — the scaffold's `eslint-config-next` pulls a `@babel/core` release whose dependency ranges point at unpublished versions. TypeScript checking runs on every build.
