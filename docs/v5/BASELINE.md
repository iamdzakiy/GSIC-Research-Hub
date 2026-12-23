# Baseline before v5

Measured on 23 December 2026 on commit `26d9d58`, a production build on a local machine with a local Postgres, a stand-in auth server and invented sample rows. Production data gives other heights.

## Page height in px

| Page | 390 px wide | 1440 px wide |
| --- | ---: | ---: |
| home | 12,750 | 12,020 |
| explore | 1,689 | 980 |
| opportunities | 6,358 | 3,805 |
| opportunity detail | 2,578 | 1,325 |
| competitions | 5,048 | 2,223 |
| research | 3,546 | 2,241 |
| events | 2,479 | 1,467 |
| event detail | 2,306 | 1,223 |
| partners | 4,023 | 2,108 |
| partner detail | 2,285 | 1,235 |
| members | 5,511 | 2,243 |
| blog | 9,274 | 5,771 |
| cerita | 1,905 | 1,217 |
| pkm | 8,117 | 4,754 |
| links | 11,294 | 5,087 |
| gallery | 1,716 | 976 |
| about | 3,462 | 1,908 |
| sign-up | 1,975 | 1,322 |
| sign-in | 1,715 | 1,082 |
| dashboard | 4,840 | 3,015 |
| settings | 8,355 | 5,555 |
| rapor | 2,095 | 1,172 |
| new partner post | 2,800 | 1,791 |
| manage posts | 1,874 | 989 |
| submit competition | 2,376 | 1,531 |
| admin today | 2,040 | 1,480 |
| admin growth | 2,875 | 1,716 |
| admin opportunities | 3,828 | 2,801 |
| admin inbox | 8,934 | 5,476 |
| admin events | 2,824 | 1,841 |
| admin speakers | 2,287 | 1,480 |
| admin tests | 1,911 | 1,480 |
| admin results | 1,911 | 1,480 |
| admin blog | 3,072 | 2,068 |
| admin gallery | 1,911 | 1,480 |
| admin docs | 1,911 | 1,480 |
| admin links | 4,651 | 3,646 |
| admin users | 2,714 | 1,647 |
| admin sync | 3,097 | 1,955 |

No page errors. The admin inbox scrolled 41 px sideways at 390 px.

## Lighthouse, phone, three runs each

| Page | Performance | LCP | CLS | Accessibility |
| --- | --- | --- | --- | --- |
| Home | 82, 84, 83 | 3.7, 3.7, 4.0 s | 0.128 | 100 |
| Explore | 92, 95, 91 | 3.2, 2.9, 3.4 s | 0.002 | 100 |
| Competition, opened through `/opportunities/<slug>` as the cards linked it | 51, 50, 52 | 10.5, 10.5, 10.3 s | 0.591 | 96 |

## Taps

| Path | Result |
| --- | --- |
| First visit to the official page of an open opportunity | 2 taps after the tour; the first card sits 608 px of scrolling down. The tour is 6 taps. |
| New account | Three steps before the account is ready |
| 10 drafts from Admin > Today | Not possible: Today only links to other screens |
| Keyboard only | The one-form keyboard script does not fit the old three-step sign-up, so it was not completed. Publishing from Today did not exist. |
