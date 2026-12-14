---
title: 'Prenotazioni online: cosa controllare prima di andare in produzione'
excerpt: 'Slot, pagamenti, fusi orari e concorrenza: i dettagli che fanno la differenza tra una demo e un sistema di prenotazioni affidabile.'
date: '2026-09-18'
tags: ['Prenotazioni', 'Pagamenti', 'Produzione']
---

Un sistema di prenotazioni sembra semplice: mostri un calendario, l'utente sceglie un orario, fine. In produzione i problemi arrivano dai dettagli. Ecco i controlli che non salto mai.

## Lo slot è una risorsa condivisa

Due utenti possono cliccare lo stesso orario nello stesso momento. La disponibilità va verificata **dentro una transazione**, con un vincolo nel database che impedisca due prenotazioni attive sullo stesso slot. Il controllo solo lato interfaccia non basta.

## Il fuso orario non è un dettaglio

“Domani alle 9” non significa nulla senza un fuso orario. Salvo i timestamp in UTC e mostro gli orari nel fuso dell'utente, gestendo il cambio dell'ora legale. Un appuntamento alle 2:30 del mattino nel giorno del cambio ora non esiste: il sistema deve dirlo, non inventarlo.

## Il pagamento può arrivare due volte

I provider di pagamento inviano notifiche ripetute. Ogni webhook va verificato nella firma, confrontato con l'importo atteso e reso idempotente tramite un identificativo univoco. Un pagamento confermato due volte è un problema contabile, non solo tecnico.

## Le regole di annullamento vanno scritte

Quanto tempo prima si può annullare? Cosa succede se il cliente ha già pagato? Chi rimborsa? Le risposte devono essere esplicite nel prodotto e nei testi, non lasciate all'interpretazione.

## I test prima della produzione

Simulo i casi scomodi: slot già occupato, pagamento fallito, webhook fuori ordine, utente senza email verificata, account aziendale non approvato. Questi test non certificano da soli la qualità del sistema, ma rendono visibili alcuni dei rischi più costosi prima del rilascio.

Se stai costruendo un prodotto con prenotazioni e pagamenti, possiamo fare un audit mirato prima del lancio.
