---
name: demand-forecasting
description: "Forecast product, category or store demand with uncertainty. Use for sales forecasts, seasonal or promotion planning, new products and P50/P90 forecasts."
---

# Demand forecasting

Practice published by: Amazon (probabilistic, multi-series quantile forecasts).

## Data

Daily or weekly units by SKU and location, stock status, price, promotions, holidays and attributes; ideally two years.

## Method

1. Forecast demand, not sales: flag stock-out periods and treat them as censored or missing.
2. Match the horizon to the decision: lead time plus review period.
3. Set a seasonal-naive baseline. Nothing ships unless it beats this.
4. Use ETS or similar for stable series, Croston-type methods for intermittent ones, and a global model (gradient boosting or DeepAR type) across many SKUs.
5. Use only inputs known at forecast time, such as planned prices and promotions.
6. Backtest with rolling origins. Report WAPE = sum|error| / sum(actual), bias, and pinball loss for quantiles.
7. Produce P50 for planning and higher quantiles for stock. Check that about 90% of actuals fall below P90.
8. For new items, borrow from similar products and update quickly.

## Pitfalls

MAPE with low or zero sales; summing SKU P90s to get a category P90; one-off events learned as seasonality.

## Output

Forecast with ranges, accuracy against baseline, bias and assumptions.
