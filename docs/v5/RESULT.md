# Result of v5

Same machine, database and method as [BASELINE.md](BASELINE.md). Measured on 23 December 2026.

## Done means

| Goal | Result |
| --- | --- |
| Relevant open opportunity in 30 s and 3 taps | Met after the tour: 2 taps to the official page, first card 91 px of scrolling down (was 608). A first visit also starts with the 6-tap tour, which cannot be skipped. |
| New account to first save under 2 minutes | One form with five typed fields. The automated run took 4 s, so this shows the path works; nobody has timed a real student. |
| 10 drafts in under 5 minutes from Today | Met in the automated run: 10 presses of Enter, 17 s, without leaving Today, and Undo works. Reading time is not in that number. |
| Keyboard only | Search, save, sign-up and publish finished with the keyboard, and every stop checked had a visible focus ring. |
| No sideways scroll, no page errors | Met on 48 screens at 360, 390, 768, 1024 and 1440 px (240 combinations). |
| Phone home 9,000 px or less | 7,987 px (was 12,750) |
| Phone settings under 3,500 px | 2,288 px (was 8,355) |
| Lighthouse Performance 85, CLS under 0.1 | Met on home, explore and detail pages |
| Lighthouse LCP 2.5 s | **Missed.** Pages sit between 2.7 and 3.4 s in the simulated slow phone. |

## Lighthouse, phone, three runs each

| Page | Performance before | now | LCP before | now | CLS before | now |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 82, 84, 83 | 90, 90, 91 | 3.7, 3.7, 4.0 s | 3.4, 3.4, 3.3 s | 0.128 | 0.002 |
| Explore | 92, 95, 91 | 93, 96, 94 | 3.2, 2.9, 3.4 s | 3.1, 2.7, 3.1 s | 0.002 | 0.002 |
| Competition detail | 51, 50, 52 | 93, 93, 91 | 10.5, 10.5, 10.3 s | 3.2, 3.2, 3.2 s | 0.591 | 0.002 |
| Article (new) | | 93, 94, 93 | | 3.2, 3.1, 3.2 s | | 0.002 |
| Swipe (new) | | 92, 92, 92 | | 3.3, 3.3, 3.3 s | | 0.002 |

The baseline opened the competition through `/opportunities/<slug>`, which is where the cards pointed and which redirects late. Cards now link to `/competitions/<slug>`, and that is the page measured now, so part of the gain is the skipped redirect. The old address still works and still redirects.

Two more causes were fixed: the first page was sent invisible until the scripts had run, and the sign-in library (50 kB) loaded before every page. It now loads after the page is on screen. First-load script went from 232 to 168 kB on home and from 189 to 125 kB on a competition page.

What is left of the LCP is mostly the React and Next.js runtime plus three style sheets.

## Page height in px

Some pages got taller on purpose or because of new content: Today and Opportunities in Admin show actions on every row, Users shows 50 people a page, and the blog has more articles. The admin inbox no longer scrolls sideways.

| Page | 390 before | 390 now | 1440 before | 1440 now |
| --- | ---: | ---: | ---: | ---: |
| home | 12,750 | 7,987 | 12,020 | 9,692 |
| explore | 1,689 | 1,749 | 980 | 1,040 |
| opportunities | 6,358 | 6,486 | 3,805 | 3,885 |
| opportunity detail | 2,578 | 2,602 | 1,325 | 1,325 |
| competitions | 5,048 | 5,084 | 2,223 | 2,259 |
| research | 3,546 | 3,590 | 2,241 | 2,285 |
| events | 2,479 | 2,571 | 1,467 | 1,559 |
| event detail | 2,306 | 2,306 | 1,223 | 1,223 |
| partners | 4,023 | 4,073 | 2,108 | 2,110 |
| partner detail | 2,285 | 2,305 | 1,235 | 1,235 |
| members | 5,511 | 5,543 | 2,243 | 2,275 |
| blog | 9,274 | 9,447 | 5,771 | 6,009 |
| cerita | 1,905 | 1,905 | 1,217 | 1,217 |
| pkm | 8,117 | 8,117 | 4,754 | 4,754 |
| links | 11,294 | 11,294 | 5,087 | 5,087 |
| gallery | 1,716 | 1,716 | 976 | 976 |
| about | 3,462 | 3,462 | 1,908 | 1,908 |
| sign-up | 1,975 | 2,109 | 1,322 | 1,436 |
| sign-in | 1,715 | 1,715 | 1,082 | 1,082 |
| dashboard | 4,840 | 4,788 | 3,015 | 3,023 |
| settings | 8,355 | 2,288 | 5,555 | 1,516 |
| rapor | 2,095 | 2,095 | 1,172 | 1,172 |
| new partner post | 2,800 | 2,800 | 1,791 | 1,791 |
| manage posts | 1,874 | 1,874 | 989 | 989 |
| submit competition | 2,376 | 2,376 | 1,531 | 1,531 |
| admin today | 2,040 | 2,388 | 1,480 | 4,007 |
| admin growth | 2,875 | 3,171 | 1,716 | 1,840 |
| admin opportunities | 3,828 | 9,171 | 2,801 | 5,382 |
| admin inbox | 8,934 | 8,657 | 5,476 | 5,534 |
| admin events | 2,824 | 2,025 | 1,841 | 1,460 |
| admin speakers | 2,287 | 1,911 | 1,480 | 1,460 |
| admin tests | 1,911 | 1,911 | 1,480 | 1,460 |
| admin results | 1,911 | 1,911 | 1,480 | 1,460 |
| admin blog | 3,072 | 3,851 | 2,068 | 2,406 |
| admin gallery | 1,911 | 1,911 | 1,480 | 1,460 |
| admin docs | 1,911 | 1,911 | 1,480 | 1,460 |
| admin links | 4,651 | 6,795 | 3,646 | 3,626 |
| admin users | 2,714 | 9,163 | 1,647 | 4,178 |
| admin sync | 3,097 | 2,375 | 1,955 | 1,498 |
| swipe (new) | | 1,979 | | 1,206 |

## Not done or not checked

- Real phones, Safari and Firefox, screen readers, production data and real email delivery. Everything ran in Chromium with a stand-in sign-in server.
- `lib/text.ts` holds the interface text that used to be Indonesian, plus the emails. English text that was already there mostly still sits next to its markup.
- Indonesian on purpose: blog articles, stories, the feature tour, the weekly message, captions and certificates.
