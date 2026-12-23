---
name: anomaly-detection
description: "Detect and triage unusual moves in ecommerce metrics such as orders, conversion, payments or traffic. Use for spikes, sudden drops, alert thresholds and KPI monitoring."
---

# Anomaly detection

## Data

Hourly or daily series, at least 8 weeks (over a year for annual seasonality), plus a calendar of promotions, holidays and releases.

## Method

1. Remove known seasonality: compare with the same weekday/hour median, or use STL.
2. Score the residual with a robust z-score: 0.6745 x (x - median) / MAD. Start at 3.5 and tune on past incidents. If MAD is 0, use another scale estimate.
3. Require a minimum volume and a minimum business impact as well as a score.
4. Triage in order: data pipeline or tracking, site or payment outage, stock, price, campaign, competitor, demand.
5. Find the segment that explains most of the gap.
6. Estimate lost orders = expected - actual, with a range.

## Pitfalls

Alerting on hundreds of segments without controlling false positives; training on past anomalies; incomplete latest data.

## Output

What, when, size, segment, likely cause, confidence, next step.
