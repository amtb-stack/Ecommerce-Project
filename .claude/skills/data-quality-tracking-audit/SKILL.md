---
name: data-quality-tracking-audit
description: "Check that ecommerce data and event tracking are complete and trustworthy before analysis. Use for tracking plans, GA4 versus backend mismatches, metric definitions and dirty data."
---

# Data quality and tracking audit

## Method

1. Record grain, keys, time zone, currency, tax treatment and refresh time for each table.
2. Test uniqueness, missing values, valid ranges, orphan records, freshness and row-count jumps.
3. Reconcile orders and revenue by day: backend, payment provider, analytics tool. Treat the backend or finance record as truth.
4. Explain gaps: consent refusal, ad blockers, duplicate purchase events, test orders, cancellations, time zones.
5. Check each funnel event: fires once, correct parameters, all platforms.
6. Check joins for row multiplication; totals must match before and after.
7. Write a metric dictionary: name, formula, filters, source, owner.

## Pitfalls

Dropping bad rows silently; summing daily unique users to get monthly users.

## Output

Issue list by severity with affected metrics, reconciliation table and a clear verdict: safe to use, use with caution, or do not use.
