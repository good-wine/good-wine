---
title: "SQLite in produzione: perché l'ho scelto per questo sito"
excerpt: 'Non tutti i progetti hanno bisogno di PostgreSQL. SQLite, con gli strumenti giusti, è un database solido, semplice e pronto per la produzione.'
date: '2026-12-01'
tags: ['Database', 'Architettura', 'DevOps']
---

Quando racconto che questo sito gira su SQLite, molti storcono il naso. SQLite è visto come un database "da sviluppo" o per app mobile, non per il web. In realtà, con le configurazioni giuste, è più che sufficiente per molti siti e applicazioni a bassa/media concorrenza. Ecco perché l'ho scelto.

## Semplicità operativa

Nessun server da installare, configurare, patchare o monitorare. Il database è un file. Backup? Si copia il file. Migrazione su un altro server? Si sposta il file. Questa semplicità si traduce in meno cose che possono rompersi e meno tempo speso in operazioni.

## Prestazioni più che adeguate

Per un sito vetrina, un blog e un'area clienti con poche decine di utenti concorrenti, SQLite è velocissimo. Le letture sono locali, senza latenza di rete verso un database esterno. Scrivere su un file può sembrare un limite, ma per i carichi di questo sito non lo è.

## Strumenti moderni

Uso Drizzle ORM per definire lo schema e gestire le migrazioni in TypeScript. Questo mi dà type safety, migrazioni versionate e un'interfaccia pulita per le query, senza rinunciare a SQLite sotto il cofano.

## Quando non va bene

SQLite non è adatto se hai centinaia di scritture concorrenti al secondo, se ti serve la replicazione su più nodi o se il database supera i terabyte. In quei casi, PostgreSQL è la scelta giusta. Per tutto il resto — siti professionali, dashboard clienti, piccoli SaaS — SQLite è un'opzione solida e sottovalutata.

Questo sito lo dimostra: veloce, semplice da deployare e senza infrastruttura da gestire.
