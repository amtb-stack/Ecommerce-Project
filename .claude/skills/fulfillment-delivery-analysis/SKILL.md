---
name: fulfillment-delivery-analysis
description: "Analyse order processing, shipping speed, on-time delivery, courier performance and logistics cost. Use for SLA, late delivery, last-mile and warehouse questions."
---

# Fulfilment and delivery analysis

## Data

Timestamps for order, payment, pick, pack, handover, attempts and delivery; promise date, courier, region, weight, cost.

## Method

1. Split click-to-door time into stages. Report median, P90 and P95, not only the mean.
2. Report on-time rate against the original promise, perfect-order rate, first-attempt success, cancellations and lost or damaged rate.
3. Compare couriers on the same lanes, weights and service levels.
4. Find the stage that causes most late orders.
5. Relate lateness to repeat purchase, ratings and service contacts, controlling for region and product.
6. Trade off cost against speed by lane.

## Pitfalls

Excluding undelivered orders makes performance look better; revised promise dates hide failures; time zones and non-working days.

## Output

Stage breakdown, courier scorecard, causes of delay and cost/service options.
