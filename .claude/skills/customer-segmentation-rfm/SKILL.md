---
name: customer-segmentation-rfm
description: "Segment customers by recency, frequency and monetary value, or by behavioural clustering. Use for RFM, loyalty tiers, VIP, at-risk and win-back audiences."
---

# Customer segmentation (RFM)

## Data

Customer ID, order date, net order value; at least two typical repurchase cycles.

## Method

1. Fix an as-of date. Compute days since last order, order count and net spend, excluding cancellations and returns.
2. Score each 1-5 by quintile; reverse recency so that 5 is most recent. If most customers have one order, set frequency bands by hand, since quintiles will tie.
3. Name a few actionable groups: champions, loyal, new, promising, at risk, lost.
4. Profile each by size, revenue and margin share, category, channel and discount use.
5. Attach one treatment per group and hold out a control to measure it.
6. Use clustering only if RFM is not enough: log-transform skewed values, scale, then check stability and usefulness.

## Pitfalls

Too many segments; RFM describes the past and does not show who will respond; use only data with a lawful basis.

## Output

Segment table with rules, size, value and recommended treatment.
