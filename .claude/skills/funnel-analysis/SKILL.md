---
name: funnel-analysis
description: "Find where shoppers drop out between visit, product view, cart, checkout and payment. Use for conversion rate optimisation, cart or checkout abandonment, and funnel reports."
---

# Funnel analysis

Practice published about: Shopee and Lazada seller tools, which report traffic and conversion by stage and source.

## Data

Event log: user or session ID, event, timestamp, device, channel, product, payment method.

## Method

1. Define ordered steps, the unit (user or session) and the conversion window. Keep them fixed.
2. Count units that reach each step in order. Report step and overall conversion.
3. Split by device, channel, new/returning, category, payment method and app version.
4. Size each gap: extra orders = entrants to step x (benchmark step rate - actual rate) x downstream conversion. Use your own best comparable segment as the benchmark.
5. Check errors, latency, delivery fees, stock and payment declines at the weak step.
6. Turn the largest opportunities into hypotheses for `ab-testing`.

## Pitfalls

Express checkout skips steps; bots inflate the top; recent sessions have not finished converting; the extra-orders estimate is an upper bound, since marginal users convert less.

## Output

Funnel table, segment comparison, ranked opportunities in orders and money.
