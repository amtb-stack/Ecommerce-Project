---
name: ab-testing
description: "Design, size, check and interpret A/B tests on ecommerce sites and apps. Use for experiment plans, sample size, significance, sample ratio mismatch, CUPED and ship/no-ship decisions."
---

# A/B testing

Practice published by: eBay (randomisation and sample ratio mismatch checks) and Etsy (CUPED variance reduction).

## Design

1. Write the hypothesis, one primary metric, guardrails (margin, returns, latency) and the decision rule before launch.
2. Randomise by the unit that experiences the change, usually user.
3. Size it: n per arm is about 16 x variance / MDE^2 for 80% power at two-sided 5%. For a rate, variance = p(1-p) and MDE is absolute.
4. Run whole weeks, normally at least two. Fix the stopping date or use a sequential method.

## Analysis

1. Check sample ratio mismatch with a chi-squared test. If p < 0.001, stop and debug; do not read results.
2. Analyse everyone assigned, or everyone who could have been exposed in both arms. Never only those who acted.
3. Reduce variance with CUPED: y_adj = y - theta x (x - mean(x)), theta = cov(x, y) / var(x), where x is pre-experiment data.
4. For ratio metrics whose unit differs from the randomisation unit, use the delta method or a bootstrap by user.
5. Report the effect with a confidence interval, not only a p-value.
6. Correct for multiple metrics or variants. Treat unplanned segments as hypotheses.

## Pitfalls

Peeking; novelty effects; interference in marketplaces where arms share stock or sellers (use cluster or switchback designs).

## Output

Decision, effect and interval, guardrails, validity checks, estimated annual impact.
