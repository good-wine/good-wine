---
title: 'How I choose the stack for a web project'
excerpt: 'There is no single best stack: there is the one that supports the product, the team and the next three years. These are the criteria I use.'
date: '2026-11-10'
tags: ['Architecture', 'Stack', 'Technical decisions']
---

When people talk about technology stacks, the question I hear most often is: **“Which framework is the best?”**. The honest answer is that it depends. A project that has to last for years needs defensible choices, not a chase after the latest trend.

## The criteria that really matter

I always start with four questions:

1. **Who will maintain the code?** If the client has an in-house team, the stack must be readable by that team. If the product stays with me, I can optimise for my own speed.
2. **What is the expected load?** A dashboard for ten users and a marketplace with thousands of orders do not have the same constraints.
3. **How critical is the payment flow?** The more money passes through the system, the more it needs tests, idempotency and reconciliation.
4. **What happens in three years?** I prefer technologies with a solid community and a clear migration path.

## The typical choice for a web product

For most of the projects I work on, the foundation is:

- **Next.js and TypeScript** for the frontend and APIs, with server-side rendering where SEO matters;
- **PostgreSQL** for relational data, because database constraints are living documentation;
- **Drizzle or Prisma** for migrations, depending on the team's familiarity;
- **a managed provider** for deployment, database and storage, so I do not manage servers by hand.

This combination is not glamorous, but it is predictable. And in production, predictability is worth more than elegance.

## When I step off the beaten path

There are cases where I choose something else: a Laravel backend for a company that already has PHP skills, a Vue frontend for a team used to Vue, a document database for highly heterogeneous content. Consistency with the context beats consistency with my own taste.

> The right stack is the one the project can afford to maintain.

If you want to think through the stack for your next product together, we can talk about it in an introductory chat.
