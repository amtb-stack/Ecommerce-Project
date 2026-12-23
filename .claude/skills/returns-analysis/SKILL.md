---
name: returns-analysis
description: "Analyse return and refund rates, reasons and cost. Use for high-return products, size and fit problems, refund cost and return abuse."
---

# Returns analysis

## Data

Order lines, delivery and return dates, reason, condition, refund, resale value, shipping cost, SKU, size and customer.

## Method

1. Calculate returned units / delivered units by order cohort, not returns this month / sales this month.
2. Wait for the return window to close, or adjust for age.
3. Split by SKU, size, supplier, channel, discount and reason. Use category-adjusted rates with minimum volumes.
4. Full cost = two-way shipping + handling + write-down + lost margin + payment fees.
5. Separate causes: size, damage, description, late delivery, changed mind, abuse.
6. Rank fixes by avoidable cost.

## Pitfalls

Unreliable self-reported reasons; penalising good customers who also return often. Treat abuse flags as leads for human review.

## Output

Return cost by cause, worst SKUs, fixes and savings.
