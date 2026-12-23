---
name: customer-lifetime-value
description: "Estimate historical or predicted customer lifetime value and compare it with acquisition cost. Use for CLV, LTV, LTV:CAC, payback period and allowable CAC."
---

# Customer lifetime value

## Data

Customer transactions, contribution margin, returns, acquisition date, channel and cost.

## Method

1. Use contribution margin after returns, fulfilment and payment fees, not revenue.
2. Start with observed cumulative margin per acquired customer by cohort at 30, 90, 180 and 365 days.
3. To predict non-contractual purchases, use BG/NBD for order counts and Gamma-Gamma for value. Check that order value and frequency are roughly independent.
4. State the horizon (12 or 24 months is easier to defend than "lifetime") and discount rate.
5. Validate on a holdout period: total error and calibration by decile.
6. Compare with CAC by channel, and report payback month.

## Pitfalls

Including returning customers in CAC; averages hiding a few large buyers; treating 3:1 LTV:CAC as a law.

## Output

CLV by segment and channel with uncertainty, payback, allowable CAC.
