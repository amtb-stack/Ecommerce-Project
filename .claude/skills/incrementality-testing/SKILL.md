---
name: incrementality-testing
description: "Measure whether marketing causes extra sales, using holdouts, geo experiments or quasi-experiments. Use for ad lift, geo-lift, incremental ROAS and causal impact."
---

# Incrementality testing

Practice published by: Wayfair (geo experiments) and Instacart (ad holdouts).

## Method

1. Choose the strongest feasible design: user-level holdout or ghost ads, then geo test, then difference-in-differences or synthetic control.
2. For geo tests, pair regions on past sales trends and randomise within pairs. Run an A/A check on past data.
3. Calculate power beforehand. Geo tests are less sensitive, so small channels may not be measurable.
4. Keep other marketing stable and include a cool-down period for delayed purchases.
5. Compare everyone assigned, not only those who saw the ad.
6. Incremental ROAS = incremental revenue / incremental spend. Report an interval and incremental profit.
7. For non-random designs, show pre-period trends and placebo tests, and state the assumptions.

## Pitfalls

Spillover between regions; comparing exposed and unexposed users; reading "not significant" as "no effect".

## Output

Lift and iROAS with intervals, validity checks, budget decision.
