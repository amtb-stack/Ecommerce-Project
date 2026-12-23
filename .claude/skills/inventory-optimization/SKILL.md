---
name: inventory-optimization
description: "Set reorder points, safety stock and order quantities, and find overstock and stock-out risk. Use for replenishment, ABC/XYZ, days of cover, sell-through and dead stock."
---

# Inventory optimisation

Practice published by: Shopify (ABC and sell-through reports).

## Data

On-hand, on-order, demand forecast, lead times and their variation, unit cost, margin, holding cost, minimum order quantities.

## Method

1. Classify by value (ABC, for example A = the top 80% of revenue) and variability (XYZ).
2. Reorder point = mean daily demand x lead time + safety stock.
3. Safety stock = z x sqrt(L x sd_demand^2 + mean_demand^2 x sd_L^2), with L in days. Under periodic review, use lead time plus review period. For skewed or intermittent demand, use forecast quantiles.
4. For one-time seasonal buys, order the critical quantile Cu / (Cu + Co): Cu = margin lost per unit short, Co = loss per unit left over.
5. Report days of cover, in-stock rate, turnover, ageing and sell-through. State the sell-through definition, since received-based and on-hand-based versions differ.
6. Value lost sales from stock-outs and cash tied up in excess.

## Pitfalls

One service level for all SKUs; ignoring supplier variability; counting stock already on order twice.

## Output

Reorder list, excess list with action, service level versus cash trade-off.
