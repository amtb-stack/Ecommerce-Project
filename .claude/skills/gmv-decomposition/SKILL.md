---
name: gmv-decomposition
description: "Explain why GMV, revenue or sales rose or fell by splitting the change into traffic, conversion, order value and mix. Use for \"why did sales drop\", variance or bridge analysis, and root-cause questions."
---

# GMV decomposition

## Data

Two comparable periods with sessions, orders, units and revenue by channel, device, category and new/returning customer.

## Method

1. State the GMV definition first: paid or placed, before or after cancellations and returns, with or without tax and shipping. Platforms differ.
2. Use GMV = sessions x (orders / sessions) x (GMV / order). Split order value into units per order x price per unit.
3. Allocate the change with logs so the parts sum exactly. For factor x: contribution = change in GMV x ln(x1/x0) / ln(GMV1/GMV0). If GMV barely moved, use the average-of-orderings (Shapley) method instead.
4. Separate rate from mix across segments: mix = (share1 - share0) x rate0; rate = share1 x (rate1 - rate0).
5. Drill into the largest contributor only, then repeat.
6. Check tracking, stock-outs, price changes, promotions and outages before naming a cause.

## Pitfalls

Simpson's paradox: overall conversion can fall while every segment improves. A decomposition locates a change; it does not prove its cause.

## Output

A bridge from old to new GMV that reconciles, then ranked drivers with evidence.
