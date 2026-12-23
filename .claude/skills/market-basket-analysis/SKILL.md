---
name: market-basket-analysis
description: "Find products bought together for bundles, cross-sell, placement and \"frequently bought together\". Use for affinity, association rules and bundle design."
---

# Market basket analysis

## Data

Order ID and product or category ID; at least several thousand multi-item orders.

## Method

1. Remove gifts, samples, cancelled lines and existing forced bundles.
2. Start at category level, then go down to product where volume allows.
3. Compute support = P(A and B), confidence = P(B given A), lift = P(A and B) / (P(A) x P(B)).
4. Set a minimum order count and test significance; rank by expected incremental margin as well as lift.
5. Separate complements (bundle, cross-sell) from substitutes (viewed together, rarely bought together).
6. Test the placement or bundle.

## Pitfalls

High lift on tiny counts; associations created by past promotions; bundling items already bought together at full price.

## Output

Pair table with counts, lift and margin, and a proposed use for each pair.
