---
title: 'SQLite in production: why I chose it for this site'
excerpt: 'Not every project needs PostgreSQL. SQLite, with the right tools, is a solid, simple database that is ready for production.'
date: '2026-12-01'
tags: ['Database', 'Architecture', 'DevOps']
---

When I say that this site runs on SQLite, many people raise an eyebrow. SQLite is seen as a database “for development” or for mobile apps, not for the web. In reality, with the right setup, it is more than enough for many websites and low-to-medium concurrency applications. This is why I chose it.

## Operational simplicity

No server to install, configure, patch or monitor. The database is a file. Backups? Copy the file. Moving to another server? Move the file. This simplicity means fewer things that can break and less time spent on operations.

## More than adequate performance

For a brochure site, a blog and a client area with a few dozen concurrent users, SQLite is very fast. Reads are local, with no network latency to an external database. Writing to a single file may sound like a limit, but for this site's workload it is not.

## Modern tooling

I use Drizzle ORM to define the schema and manage migrations in TypeScript. That gives me type safety, versioned migrations and a clean query interface, without giving up SQLite underneath.

## When it is not the right fit

SQLite is not suitable if you have hundreds of concurrent writes per second, if you need replication across multiple nodes, or if the database grows beyond terabytes. In those cases, PostgreSQL is the right choice. For everything else — professional websites, client dashboards, small SaaS products — SQLite is a solid and underrated option.

This site proves it: fast, simple to deploy and with no infrastructure to manage.
