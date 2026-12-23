---
name: churn-prediction
description: "Identify customers likely to stop buying and decide who is worth targeting. Use for churn models, lapsed customer definitions, win-back targeting and retention campaigns."
---

# Churn prediction

## Data

Orders, visits, email engagement, returns, service contacts, delivery problems, all timestamped.

## Method

1. Define churn from the purchase cycle, for example no order within the 90th percentile of repurchase gaps for that category.
2. Build features only from before the cut-off date and labels only from after it. Split by time.
3. Start with a recency rule or logistic regression; adopt gradient boosting only if it clearly wins.
4. Judge with PR-AUC, lift in the top decile and calibration, not accuracy.
5. Target by expected gain: incremental retention x margin - offer cost. Uplift models need randomised past treatments.
6. Run with a control group.

## Pitfalls

Data leakage; discounting customers who would have returned anyway; mistaking high risk for persuadable.

## Output

Scored list, main drivers, targeting threshold, expected profit and test plan.
