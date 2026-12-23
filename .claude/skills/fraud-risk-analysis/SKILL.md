---
name: fraud-risk-analysis
description: "Detect and measure payment fraud, voucher abuse, fake orders and account takeover to protect a store. Use for chargebacks, fraud rules, risk scoring and false-positive review."
---

# Fraud and risk analysis

## Data

Orders, payment result, device, account age, address links, voucher use, refunds, and chargebacks with their delay.

## Method

1. Define each fraud type and its loss. Allow chargebacks time to arrive before labelling orders good.
2. Report fraud rate by value and count, approval rate, manual review rate and false-positive rate.
3. Look for velocity, shared devices, addresses or payment methods, and unusual voucher use.
4. Start with explainable rules, then score with a model using time-based splits and PR-AUC.
5. Set thresholds by cost: fraud loss versus lost margin and customer value from wrongly declined orders, plus review cost.
6. Let a small random sample through where safe, to measure what rules block wrongly.

## Pitfalls

Training only on approved orders; households sharing addresses; proxies for protected groups. Give affected customers a review route.

## Output

Loss by type, rule performance, threshold recommendation and cases for human review.
