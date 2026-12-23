# v4 audit and results

Audit of `main` before the v4 changes, then what changed. Sample rows used locally were test data and are not committed.

## Problems found, by impact

1. Scholarships sat under "More", and the dashboard had no scholarship heading.
2. The home page opened a video popup, which could collide with the onboarding wizard.
3. No path into student research.
4. `/api/opportunities` listed past deadlines first.
5. Reminders did not say what was left to do, and listings had no verification date or way to report a dead link.
6. Admins added announcements one at a time, and CSV import had no dry run.
7. Dashboard layout shift of 0.14 (CLS) and contrast failures on the footer and closed cards.

## Lighthouse, mobile, simulated slow connection, local production build

| Page | Performance before / after | Accessibility before / after | LCP before / after | CLS before / after |
| --- | --- | --- | --- | --- |
| `/` | 69 / 79 | 97 / 100 | 8.4 s / 4.0 s | 0 / 0 |
| `/opportunities` | 73 / 74 | 96 / 97 | 8.9 s / 8.6 s | 0.002 / 0.002 |
| `/dashboard` (signed out) | 83 / 73 | 96 / 100 | 3.6 s / 8.6 s | 0.143 / 0.002 |

The targets (Performance 85, LCP under 2.5 s) are **not met**. Lighthouse is always a first visit, so on `/` and `/dashboard` the largest paint is the tour, which can only appear after JavaScript loads. That is why the signed-out dashboard got slower. On `/opportunities` the paint waits about 8 s both before and after. These runs have no CDN and are not Vercel numbers, so measure again on a preview deploy. The closed-card contrast fix came after this run.

## Built differently or not built

- No View Transitions between card and detail page. Next 14 has no built-in support.
- No "student stories" section: there are no approved stories and no data model for them.
- The application tracker has no usage measurement beyond the saved rows themselves.
- One PR for all jobs, as asked, instead of one per job.
- Signed-in screens (dashboard, save, tracker, admin inbox) were type-checked and built but not clicked through: there is no local Supabase Auth.
- AI extraction (text and poster) was not run: there is no API key here.

## You need to run

1. `npx prisma db push` against production, **before** or right at deploy. The changes only add columns and tables, and the new code reads them.
2. `npx tsx scripts/seed-blog-bootcamp.ts --dry-run`, then without the flag.
3. Rotate the credentials that were once committed in `.env.local`. They are still in git history.
