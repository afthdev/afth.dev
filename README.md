# Akbar Maulana Alfatih — personal site

Next.js (App Router) + Tailwind v4. Frontend only, no backend; all content lives in `src/data/site.ts`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Where things are

- `src/data/site.ts` — every piece of copy: bio, skills, experience, projects, education, certs, contact, CV link.
- `src/app/page.tsx` — the one-page site (hero, about, skills, work, projects, education, contact).
- `src/app/globals.css` — colour tokens (light + dark), reveal animations.
- `src/components/` — `Reveal` (CSS scroll animation), `ExperienceItem` (show-more bullets), `ThemeToggle`.

## Before deploying

1. Set the real domain in `src/app/layout.tsx` (`url`), `src/app/sitemap.ts`, and `src/app/robots.ts`.
2. `npm run build` and deploy to Vercel (or any Node host). Everything is static.
3. The CV button points at the Google Drive file in `site.cvUrl` — swap that when you update the PDF.
3. Dark mode is the default; the toggle stores the choice in `localStorage` (`theme` = `light` to opt out).

Note: eslint is not installed — the scaffold's `eslint-config-next` pulls a `@babel/core` release whose dependency ranges point at unpublished versions. TypeScript checking runs on every build.
