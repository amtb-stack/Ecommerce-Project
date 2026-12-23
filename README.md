# Ecommerce-Project
Project to amplify Ecommerce to copilot

## ecommanalysis skill

A Claude Code skill in `.claude/skills/ecommanalysis/`. Run `/ecommanalysis <analysis or question>`, for example
`/ecommanalysis gmv-decomposition`, or describe the task. It contains the 30 analyses below.
They are written for this project from general analytics practice and are not official products of any company.

| Analysis | What it does |
|---|---|
| `weekly-business-review` | Build a weekly or monthly ecommerce business review that links controllable input metrics to output metrics |
| `gmv-decomposition` | Explain why GMV, revenue or sales rose or fell by splitting the change into traffic, conversion, order value and mix |
| `anomaly-detection` | Detect and triage unusual moves in ecommerce metrics such as orders, conversion, payments or traffic |
| `funnel-analysis` | Find where shoppers drop out between visit, product view, cart, checkout and payment |
| `traffic-channel-analysis` | Assess the volume, quality and efficiency of traffic by source, campaign, landing page or marketplace placement |
| `search-analytics` | Analyse on-site search queries, zero-result searches, click-through and ranking quality |
| `ab-testing` | Design, size, check and interpret A/B tests on ecommerce sites and apps |
| `customer-segmentation-rfm` | Segment customers by recency, frequency and monetary value, or by behavioural clustering |
| `cohort-retention` | Measure repeat purchase and retention by first-order cohort |
| `customer-lifetime-value` | Estimate historical or predicted customer lifetime value and compare it with acquisition cost |
| `churn-prediction` | Identify customers likely to stop buying and decide who is worth targeting |
| `market-basket-analysis` | Find products bought together for bundles, cross-sell, placement and "frequently bought together" |
| `recommendation-evaluation` | Choose and evaluate product recommendation approaches offline and online |
| `demand-forecasting` | Forecast product, category or store demand with uncertainty |
| `inventory-optimization` | Set reorder points, safety stock and order quantities, and find overstock and stock-out risk |
| `pricing-elasticity` | Estimate price elasticity and recommend prices that improve profit |
| `promotion-effectiveness` | Measure the true incremental profit of discounts, vouchers, flash sales and mega campaigns such as 11.11 or Black Friday |
| `marketing-attribution-mmm` | Allocate credit and budget across marketing channels using attribution and marketing mix modelling |
| `incrementality-testing` | Measure whether marketing causes extra sales, using holdouts, geo experiments or quasi-experiments |
| `retail-media-ads-analysis` | Analyse marketplace and retail media ads such as Amazon, Shopee, Lazada or Walmart sponsored placements |
| `assortment-analysis` | Decide which products to add, keep or remove, and find category gaps |
| `product-page-analysis` | Diagnose product listing performance from content, images, price, reviews and traffic |
| `review-sentiment-analysis` | Turn reviews, ratings, chats and support tickets into quantified product and service issues |
| `returns-analysis` | Analyse return and refund rates, reasons and cost |
| `unit-economics` | Calculate contribution margin and true profitability per order, product, channel or customer |
| `fulfillment-delivery-analysis` | Analyse order processing, shipping speed, on-time delivery, courier performance and logistics cost |
| `marketplace-seller-analytics` | Assess seller performance and marketplace health, or a store's standing on a marketplace |
| `competitor-market-analysis` | Benchmark prices, range, traffic, reviews and market share against competitors |
| `fraud-risk-analysis` | Detect and measure payment fraud, voucher abuse, fake orders and account takeover to protect a store |
| `data-quality-tracking-audit` | Check that ecommerce data and event tracking are complete and trustworthy before analysis |

### Published sources behind the named practices

- Amazon: [weekly business review](https://commoncog.com/the-amazon-weekly-business-review/) (secondary source), [multi-horizon quantile forecasting](https://arxiv.org/pdf/1711.11053), [DeepAR](https://arxiv.org/pdf/1704.04110)
- eBay: [randomisation validation and sample ratio mismatch](https://arxiv.org/pdf/2208.07766)
- Etsy: [variance reduction in experiments](https://www.etsy.com/be/codeascraft/reducing-experiment-duration-with-predicted-control-variates)
- Wayfair: [geo experiments](https://www.aboutwayfair.com/careers/tech-blog/how-wayfair-uses-geo-experiments-to-measure-incrementality)
- Instacart: [ad incrementality](https://company.instacart.com/tech-innovation/how-instacart-measures-the-true-value-of-advertising-the-methodology-of-ad-incrementality)
- Shopify: [customer cohort reports](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/default-reports/customers-reports), [retail reports](https://www.shopify.com/enterprise/blog/retail-reports)
- Shopee: [Business Insights guide](https://www.bigseller.com/blog/articleDetails/3631/shopee-business-insights.htm) (third party)
- Lazada: [traffic sources](https://community.lazada.com.ph/post/what-is-lazada-guided-traffic-others-795)
