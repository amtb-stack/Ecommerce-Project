---
name: ecommanalysis
description: "Ecommerce analytics toolkit covering 30 analyses: sales and GMV changes, KPI reviews, funnels, traffic, search, A/B tests, RFM, cohorts, CLV, churn, reviews, baskets, recommendations, assortment, pricing, promotions, attribution, incrementality, marketplace ads, competitors, forecasting, inventory, delivery, returns, sellers, fraud, unit economics and data quality. Use for any question about online store or marketplace performance (Shopee, Lazada, Shopify, Amazon and similar), or when the user names one of these analyses."
argument-hint: "[analysis name or question]"
---

# Ecommerce analysis

1. Match the request to the table below. If it names an analysis, use that one. If it is a question, choose the fewest analyses that answer it. If it is empty, show the list and ask what the user wants to know.
2. Read `references/<analysis>.md` for each one chosen, and only those. Analysis names mentioned inside those files refer to other files in the same folder.
3. Check the data against the file's Data section. Say what is missing and what can still be answered. Never invent figures.
4. Before relying on new data, do the basic checks in `references/data-quality-tracking-audit.md`.
5. Do the calculations with code, and confirm totals reconcile.
6. Answer first, then evidence, confidence and limits, and recommended actions. State metric definitions, currency and period.

| Analysis | Use for |
|---|---|
| `weekly-business-review` | Build a weekly or monthly ecommerce business review that links controllable input metrics to output metrics. Use for WBR, MBR, KPI review, business performance summary, or "how did we do this week". |
| `gmv-decomposition` | Explain why GMV, revenue or sales rose or fell by splitting the change into traffic, conversion, order value and mix. Use for "why did sales drop", variance or bridge analysis, and root-cause questions. |
| `anomaly-detection` | Detect and triage unusual moves in ecommerce metrics such as orders, conversion, payments or traffic. Use for spikes, sudden drops, alert thresholds and KPI monitoring. |
| `funnel-analysis` | Find where shoppers drop out between visit, product view, cart, checkout and payment. Use for conversion rate optimisation, cart or checkout abandonment, and funnel reports. |
| `traffic-channel-analysis` | Assess the volume, quality and efficiency of traffic by source, campaign, landing page or marketplace placement. Use for channel mix, organic versus paid, and traffic quality questions. |
| `search-analytics` | Analyse on-site search queries, zero-result searches, click-through and ranking quality. Use for internal search performance, relevance, query gaps and NDCG or MRR evaluation. |
| `ab-testing` | Design, size, check and interpret A/B tests on ecommerce sites and apps. Use for experiment plans, sample size, significance, sample ratio mismatch, CUPED and ship/no-ship decisions. |
| `customer-segmentation-rfm` | Segment customers by recency, frequency and monetary value, or by behavioural clustering. Use for RFM, loyalty tiers, VIP, at-risk and win-back audiences. |
| `cohort-retention` | Measure repeat purchase and retention by first-order cohort. Use for cohort tables, retention curves, repeat rate, time to second order and comparing customer quality over time. |
| `customer-lifetime-value` | Estimate historical or predicted customer lifetime value and compare it with acquisition cost. Use for CLV, LTV, LTV:CAC, payback period and allowable CAC. |
| `churn-prediction` | Identify customers likely to stop buying and decide who is worth targeting. Use for churn models, lapsed customer definitions, win-back targeting and retention campaigns. |
| `market-basket-analysis` | Find products bought together for bundles, cross-sell, placement and "frequently bought together". Use for affinity, association rules and bundle design. |
| `recommendation-evaluation` | Choose and evaluate product recommendation approaches offline and online. Use for "similar items", personalisation, collaborative filtering, cold start and recommender metrics. |
| `demand-forecasting` | Forecast product, category or store demand with uncertainty. Use for sales forecasts, seasonal or promotion planning, new products and P50/P90 forecasts. |
| `inventory-optimization` | Set reorder points, safety stock and order quantities, and find overstock and stock-out risk. Use for replenishment, ABC/XYZ, days of cover, sell-through and dead stock. |
| `pricing-elasticity` | Estimate price elasticity and recommend prices that improve profit. Use for price changes, price tests, competitor price indexes and optimal pricing. |
| `promotion-effectiveness` | Measure the true incremental profit of discounts, vouchers, flash sales and mega campaigns such as 11.11 or Black Friday. Use for promo ROI, uplift, cannibalisation and campaign debriefs. |
| `marketing-attribution-mmm` | Allocate credit and budget across marketing channels using attribution and marketing mix modelling. Use for ROAS, MER, multi-touch attribution, MMM and budget allocation. |
| `incrementality-testing` | Measure whether marketing causes extra sales, using holdouts, geo experiments or quasi-experiments. Use for ad lift, geo-lift, incremental ROAS and causal impact. |
| `retail-media-ads-analysis` | Analyse marketplace and retail media ads such as Amazon, Shopee, Lazada or Walmart sponsored placements. Use for ACOS, TACOS, ROAS, search term, bid and keyword analysis. |
| `assortment-analysis` | Decide which products to add, keep or remove, and find category gaps. Use for range reviews, SKU rationalisation, long-tail analysis and category management. |
| `product-page-analysis` | Diagnose product listing performance from content, images, price, reviews and traffic. Use for listing optimisation, low-converting products and listing quality scores. |
| `review-sentiment-analysis` | Turn reviews, ratings, chats and support tickets into quantified product and service issues. Use for voice of customer, sentiment, complaint themes and NPS or CSAT drivers. |
| `returns-analysis` | Analyse return and refund rates, reasons and cost. Use for high-return products, size and fit problems, refund cost and return abuse. |
| `unit-economics` | Calculate contribution margin and true profitability per order, product, channel or customer. Use for profit analysis, break-even, marketplace fees and "are we making money on this". |
| `fulfillment-delivery-analysis` | Analyse order processing, shipping speed, on-time delivery, courier performance and logistics cost. Use for SLA, late delivery, last-mile and warehouse questions. |
| `marketplace-seller-analytics` | Assess seller performance and marketplace health, or a store's standing on a marketplace. Use for seller scorecards, supply-demand balance, take rate, Buy Box and GMV concentration. |
| `competitor-market-analysis` | Benchmark prices, range, traffic, reviews and market share against competitors. Use for competitive benchmarking, market sizing, price comparison and share-of-search analysis. |
| `fraud-risk-analysis` | Detect and measure payment fraud, voucher abuse, fake orders and account takeover to protect a store. Use for chargebacks, fraud rules, risk scoring and false-positive review. |
| `data-quality-tracking-audit` | Check that ecommerce data and event tracking are complete and trustworthy before analysis. Use for tracking plans, GA4 versus backend mismatches, metric definitions and dirty data. |
