---
title: 'Online bookings: what to check before going to production'
excerpt: 'Slots, payments, time zones and concurrency: the details that make the difference between a demo and a reliable booking system.'
date: '2026-09-18'
tags: ['Bookings', 'Payments', 'Production']
---

A booking system looks simple: you show a calendar, the user picks a time, done. In production, the problems come from the details. These are the checks I never skip.

## A slot is a shared resource

Two users can click the same time at the same moment. Availability must be checked **inside a transaction**, with a database constraint that prevents two active bookings on the same slot. Client-side validation alone is not enough.

## Time zones are not a detail

“Tomorrow at 9” means nothing without a time zone. I store timestamps in UTC and display times in the user's time zone, handling daylight saving changes. An appointment at 2:30 am on the day the clock changes does not exist: the system must say so, not make it up.

## A payment can arrive twice

Payment providers send repeated notifications. Every webhook must be signature-verified, compared with the expected amount and made idempotent through a unique identifier. A payment confirmed twice is an accounting problem, not just a technical one.

## Cancellation rules need to be written down

How far in advance can a booking be cancelled? What happens if the customer has already paid? Who issues refunds? The answers must be explicit in the product and in the copy, not left to interpretation.

## Testing before production

I simulate the awkward cases: slot already taken, failed payment, out-of-order webhook, user without a verified email, unapproved company account. These tests do not prove quality on their own, but they make some of the most expensive risks visible before release.

If you are building a product with bookings and payments, we can run a focused audit before launch.
