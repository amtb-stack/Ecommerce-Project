---
name: search-analytics
description: "Analyse on-site search queries, zero-result searches, click-through and ranking quality. Use for internal search performance, relevance, query gaps and NDCG or MRR evaluation."
---

# On-site search analytics

## Data

Query, results shown with positions, clicks, carts, purchases, filters, session ID.

## Method

1. Normalise queries (case, spelling, language) and group by intent: exact product, category, attribute, problem.
2. Report zero-result rate, click-through, add-to-cart, conversion, reformulation and exit rate.
3. Rank fixes by query volume x gap to comparable queries.
4. Classify failures: missing stock range, synonym, spelling, bad attributes, poor ranking.
5. Measure ranking with NDCG@k or MRR on judged results; validate changes with an online test.

## Pitfalls

Clicks are biased by position, so correct for it or randomise. Zero-result queries are also evidence of unmet demand; pass them to `assortment-analysis`.

## Output

Search scorecard, top failing queries and fix type for each.
