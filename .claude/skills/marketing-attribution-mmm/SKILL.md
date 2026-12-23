---
name: marketing-attribution-mmm
description: "Allocate credit and budget across marketing channels using attribution and marketing mix modelling. Use for ROAS, MER, multi-touch attribution, MMM and budget allocation."
---

# Attribution and marketing mix modelling

## Data

Touchpoints for attribution. For MMM, two or more years of weekly sales, spend by channel, price, promotions, seasonality and stock.

## Method

1. Match tool to question: attribution for daily campaign steering, MMM for budget split, experiments for causal truth.
2. Report blended MER = revenue / total marketing spend beside platform ROAS. Platforms can each claim the same order.
3. In MMM, model carry-over (adstock) and saturation, and control for price, promotions and season.
4. Calibrate with results from `incrementality-testing`.
5. Validate out of sample and check that coefficients are plausible and stable.
6. Allocate to equalise marginal, not average, profit per unit of spend. Stay near observed spend levels.

## Pitfalls

Channels that move together cannot be separated; brand search often captures existing demand; break-even ROAS = 1 / contribution margin rate before ads.

## Output

Channel contribution with ranges, response curves, budget scenarios.
