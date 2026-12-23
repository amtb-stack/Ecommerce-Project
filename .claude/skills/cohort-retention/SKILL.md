---
name: cohort-retention
description: "Measure repeat purchase and retention by first-order cohort. Use for cohort tables, retention curves, repeat rate, time to second order and comparing customer quality over time."
---

# Cohort retention

Practice published by: Shopify (cohort report by first-order date).

## Data

Customer ID, all order dates, net value, first-order channel, category and discount.

## Method

1. Assign each customer to the period of their true first order, from full history.
2. For each period since then, calculate the active rate (ordered in that period) and cumulative repeat rate. Label which one is shown.
3. Leave cells blank when the cohort has not reached that age. Never show zero.
4. Compare cohorts at the same age. Read rows for ageing, columns for changes in cohort quality.
5. Split by first channel, category and discount depth.
6. Find the usual time to second order to set reminder timing.

## Pitfalls

Averaging mature and young cohorts; guest checkouts splitting one person; seasonal gift cohorts.

## Output

Cohort heatmap, retention curves and differences by acquisition source.
