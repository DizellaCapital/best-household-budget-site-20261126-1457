# HomeBudget — Household Budget Planner

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/DizellaCapital/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/DizellaCapital/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the Rivera family (2 adults, 2 kids, Austin TX) — a working planner, tracker, and savings tool that runs entirely offline from static files, on desktop and on a phone.

## What it does

- **Dashboard** — November at a glance: take-home pay $6,400, planned spending $4,801, savings $1,599 (25.0%), a spending donut, a 50/30/20 check, savings-goal progress, and the latest transactions.
- **Budget Planner** — edit any income or category figure and the totals, leftover, and savings rate update live. "Apply 50 / 30 / 20" rescales the plan to the rule; "Reset to Rivera example" restores the family's numbers.
- **Expense Tracker** — add a purchase (it really lands in the table and the totals), filter by category, delete a row, and see six months of spending in a bar chart.
- **Savings Planner** — four goals with progress bars; change a monthly contribution and the finish date updates live, plus a what-if calculator for any target.

Every figure is computed from one household dataset (`app/data.js`) through pure functions (`app/budget.js`), so the pages can never disagree. Charts are hand-rolled SVG (`app/charts.js`). No frameworks, no external fonts or images, no network requests — your edits stay in the browser's local storage.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.
