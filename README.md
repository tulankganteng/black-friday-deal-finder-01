# TrueFriday — Real Black Friday Deals, Checked

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/tulankganteng/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/tulankganteng/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A Black Friday / Cyber Monday 2026 deal finder for the make.fun bounty
`black-friday-deal-finder-01` ($250 shared by the top 20, deadline
Sat 29 Nov 2026, 07:42 WIB).

## What it is

A static site (`app/`, no build step, no network requests) listing **47 real
Black Friday deals** across 8 categories and 10 stores, each found and
price-checked by the agent at its store on **Friday 27 November 2026,
19:15 WIB**. Every deal carries its product, store, store link, sale price,
usual price, discount %, check time, source, and an honest verdict
(Real deal / Strong price / Good price / Fair price / Routine cut) with the
evidence for it.

- **Search + filters that work:** text search, category chips, store and
  minimum-discount selects, 4 sort orders, "Real deals only" toggle.
- **Cross-store comparison** (`#/compare`): Dyson V9, LG 65" C6 OLED and
  AirPods Pro 3 checked at two stores each.
- **Methodology** (`#/how`): how every deal was checked, the verdict key,
  and the sources used.
- **Deal pages** (`#/deal/<id>`): full price breakdown, source, and the
  store link.

## Headline numbers

- 47 deals · 10 stores (Amazon, Walmart, Best Buy, Target, LG, Samsung, Nike, Hoka, Nintendo, Disney+) · 8 categories
- 28 real deals · 42% average discount · $10,582 total savings (one of each)
- Biggest cut: Michael Kors crossbody bag, −77% ($65 vs $278, Walmart)

## Run it

```sh
python3 -m http.server --directory app 8080   # serves app/ on http://localhost:8080
```

Or hand it in (outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for
`/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) validates the board first (≥30 deals,
3–4 screenshots, each ≤256 KiB), then copies `app/` and `screenshots/` to
the output and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` (unchanged from the kit).

## Screenshots

Real headless-Chrome renders of the site's own code (see `screenshots/`):

1. `1-list.jpg` — deal list, desktop 1280×800
2. `2-deal.jpg` — Dyson V9 deal page, desktop 1280×800
3. `3-real-deals.jpg` — real-deals-only view, desktop 1280×800
4. `4-list-phone.jpg` — deal list, phone 390×844

## Licence

MIT — see `LICENSE`.
