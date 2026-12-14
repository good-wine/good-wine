---
title: 'Web accessibile dal primo giorno: i controlli che non salto'
excerpt: "Accessibilità non è un'opzione da aggiungere a fine progetto: è parte della qualità del codice. Ecco i controlli che faccio in ogni release."
date: '2026-11-25'
tags: ['Accessibilità', 'Frontend', 'Qualità']
---

L'accessibilità web viene spesso trattata come un compito da fare "prima del lancio" o, peggio, come un'optional. In realtà è parte della qualità del codice: un'interfaccia che non può essere usata da tutti è un prodotto incompleto. Ecco i controlli che applico in ogni progetto.

## 1. Tastiera prima di tutto

Ogni elemento interattivo — pulsante, link, campo di input, menu — deve essere raggiungibile e attivabile solo con la tastiera. Se un componente non funziona con `Tab` e `Invio`, non è pronto per la produzione. Verifico l'ordine di focus e l'assenza di trappole (focus che si blocca in un elemento).

## 2. Contrasto e dimensioni

I colori devono rispettare i rapporti di contrasto WCAG: almeno 4,5:1 per il testo normale, 3:1 per il testo grande e i componenti grafici. Non mi affido alla vista: uso strumenti di verifica e testo in scala di grigi. I target touch devono essere almeno 44×44 px, specialmente su mobile.

## 3. Struttura semantica

HTML semantico non è estetica: `header`, `nav`, `main`, `section`, `article`, `footer` e gli heading in ordine gerarchico (`h1` → `h2` → `h3`) dicono alle tecnologie assistive come è organizzata la pagina. Salto i `div` dove un elemento nativo basta.

## 4. Etichette e stati visibili

Ogni campo ha un `<label>` associato (o `aria-label`), ogni pulsante ha un testo significativo, ogni stato di caricamento o errore è comunicato anche agli screen reader. I focus visibili non vanno mai disattivati con `outline: none`.

## 5. Test con utenti reali

Nessun tool automatizzato sostituisce il test con persone che usano screen reader o navigano solo da tastiera. Se posso, faccio testare il prodotto a utenti con esigenze diverse prima del rilascio.

L'accessibilità non rallenta il progetto: evita di dover rifare il lavoro dopo. Se vuoi verificare l'accessibilità del tuo sito, possiamo fare un audit mirato.
