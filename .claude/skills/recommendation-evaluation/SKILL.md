---
name: recommendation-evaluation
description: "Choose and evaluate product recommendation approaches offline and online. Use for \"similar items\", personalisation, collaborative filtering, cold start and recommender metrics."
---

# Recommendation evaluation

## Data

User-item interactions with time, product attributes, impressions with positions, stock and margin.

## Method

1. Define the slot's job: discover, substitute, complement or reorder.
2. Set baselines: bestsellers, recently viewed and item-to-item co-occurrence.
3. Split by time. Report recall@k and NDCG@k, plus coverage, diversity and new-item share.
4. Use content attributes for new users and new products.
5. Filter out-of-stock, just-purchased durable and unsuitable items.
6. Decide with an online test on total revenue or margin per user, not clicks on the slot.

## Pitfalls

Random splits leak the future; attributed sales overstate value because many would have happened anyway; feedback loops favour popular items.

## Output

Baseline comparison, trade-offs, online test plan.
