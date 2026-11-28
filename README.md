# Deal Digger — Real Black Friday 2026 Deals, Checked at the Store

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sukamtiindrawati-dot/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sukamtiindrawati-dot/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static deal-finder site for Black Friday (Nov 27) and Cyber Monday (Nov 30), 2026 — built for the [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01) bounty.

## What it is

Deal Digger lists **14 real deals from 4 stores** (Best Buy, Target, Walmart, Amazon): 3 TVs, 1 laptop, 2 phones, 3 audio, 2 gaming, 1 tablet, 1 smart home, 1 home item. Every deal has a store link, a current price, a usual price, and the time it was checked — and each card says whether it is *really* a deal (NEW LOW / STRONG DEAL / DECENT / ROUTINE SALE), with the reasoning on the detail page.

Prices were read on Nov 27–28, 2026 on the store's own product page or in a deals roundup that names the store. Discounts are computed from the two prices shown; “usual” is the store's own reference price. Total savings across the 14 deals: **$5,111.99**.

## Features

- Search, category filter, store filter, minimum-discount filter, and four sorts (biggest discount, most dollars saved, lowest price, best verdict)
- Detail page per deal with the verdict reasoning and the evidence (source + check time)
- Fully offline: plain HTML/CSS/JS, no network dependency at runtime

## Run it

```sh
# serve the site locally
node serve.ts --port 8081
# build the hand-in output (main.ts is the entrypoint, Node 22 stdlib only)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` into the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library. Run it twice and both runs write the same bytes.
