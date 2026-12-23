---
name: pricing-elasticity
description: "Estimate price elasticity and recommend prices that improve profit. Use for price changes, price tests, competitor price indexes and optimal pricing."
---

# Pricing and elasticity

## Data

Price actually paid, units, cost, stock, promotions, traffic and competitor prices by product and day, with real price variation.

## Method

1. Prefer a randomised test, for example by product group or time (switchback). Check legal and fairness limits on showing people different prices.
2. Otherwise model log(units) on log(price) with product and time effects, promotions, stock and competitor price. The coefficient is the elasticity.
3. Pool sparse products by category (hierarchical model).
4. Under constant elasticity e < -1, the profit-maximising price = cost x e / (1 + e). If demand is inelastic (e between -1 and 0), this formula has no solution; do not extrapolate.
5. Limit suggestions to the observed price range and brand, contract and legal rules.
6. Simulate units, revenue and profit, including substitution to your other products.
7. Track a price index = your price / competitor price on matched items.

## Pitfalls

Prices were often changed because demand changed, which biases observational estimates; stockpiling makes short-run elasticity look larger.

## Output

Elasticity with intervals, price recommendations, profit range and test plan.
