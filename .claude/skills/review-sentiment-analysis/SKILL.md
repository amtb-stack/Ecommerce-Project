---
name: review-sentiment-analysis
description: "Turn reviews, ratings, chats and support tickets into quantified product and service issues. Use for voice of customer, sentiment, complaint themes and NPS or CSAT drivers."
---

# Review and sentiment analysis

## Data

Text, rating, date, SKU, seller, language, verified flag, linked order and return.

## Method

1. Remove duplicates, spam and personal data. Keep the original language beside any translation.
2. Read a random sample and build a theme list: quality, size, description mismatch, delivery, packaging, service, price.
3. Tag theme and sentiment per aspect, as one review may praise quality and criticise delivery.
4. Hand-label a sample and report agreement or precision and recall.
5. Track theme rate per 1,000 orders, not raw counts.
6. Link themes to ratings, returns and repeat purchase; rank by frequency x severity x value.
7. Quote real examples only, without names.

## Pitfalls

Reviewers are not typical buyers; sarcasm and mixed languages (such as Malay-English) defeat simple models.

## Output

Theme table with trend, evidence quotes, owner and suggested fix.
