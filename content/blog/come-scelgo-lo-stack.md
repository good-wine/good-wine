---
title: 'Come scelgo lo stack per un progetto web'
excerpt: 'Non esiste lo stack migliore in assoluto: esiste quello che regge il prodotto, il team e i prossimi tre anni. Ecco i criteri che uso.'
date: '2026-11-10'
tags: ['Architettura', 'Stack', 'Decisioni tecniche']
---

Quando si parla di stack tecnologico, la domanda che sento più spesso è: **“Qual è il framework migliore?”**. La risposta onesta è che dipende. Un progetto che deve durare anni ha bisogno di scelte difendibili, non di inseguire l'ultima novità.

## I criteri che contano davvero

Parto sempre da quattro domande:

1. **Chi manterrà il codice?** Se il cliente ha un team interno, lo stack deve essere leggibile da quel team. Se il prodotto resta a me, posso ottimizzare per la mia velocità.
2. **Qual è il carico atteso?** Una dashboard per dieci utenti e un marketplace con migliaia di ordini non hanno gli stessi vincoli.
3. **Quanto è critica la parte di pagamento?** Più soldi passano dal sistema, più servono test, idempotenza e riconciliazione.
4. **Cosa succede tra tre anni?** Preferisco tecnologie con una community solida e una strada di migrazione chiara.

## La scelta tipica per un prodotto web

Per la maggior parte dei progetti che seguo, la base è:

- **Next.js e TypeScript** per il frontend e le API, con rendering server-side dove serve SEO;
- **PostgreSQL** per i dati relazionali, perché i vincoli del database sono documentazione viva;
- **Drizzle o Prisma** per le migrazioni, a seconda della familiarità del team;
- **un provider gestito** per deploy, database e storage, così non gestisco server a mano.

Questa combinazione non è glamour, ma è prevedibile. E la prevedibilità, in produzione, vale più dell'eleganza.

## Quando esco dai binari

Ci sono casi in cui scelgo altro: un backend Laravel per un'azienda che ha già competenze PHP, un frontend Vue per un team abituato a Vue, un database documentale per contenuti molto eterogenei. La coerenza con il contesto batte la coerenza con i miei gusti.

> Lo stack giusto è quello che il progetto può permettersi di mantenere.

Se vuoi ragionare insieme sullo stack del tuo prossimo prodotto, possiamo parlarne in una chat conoscitiva.
