# IndovinaTu

Quiz a squadre con ruota dei temi. A ogni modifica GitHub pubblica il sito installabile e costruisce l'app per Google TV.

- `web/`: il gioco (domande in `web/domande.js`, traduzione inglese in `web/domande-en.js` nello stesso ordine; dopo una modifica cambiate il numero di versione in `web/sw.js`)
- `tv/`: l'app Android per Google TV e telefoni, che contiene lo stesso gioco e funziona senza internet

## Primo avvio
1. Create un repository pubblico di nome `indovinatu` con ramo `main`.
2. In Settings > Pages, alla voce Source, scegliete **GitHub Actions**.
3. Caricate il contenuto di questa cartella, compresa la cartella nascosta `.github`.
4. Nella scheda Actions attendete il segno verde. Se il primo tentativo è partito prima del punto 2, premete Re-run.

Sito: `https://NOMEUTENTE.github.io/indovinatu/`
App per la TV: `https://NOMEUTENTE.github.io/indovinatu/IndovinaTu.apk`

## Installare sulla TV (Google TV)
1. Dal Play Store della TV installate **Downloader** (di AFTVnews).
2. Nelle impostazioni della TV cercate "Origini sconosciute" o "Installa app sconosciute" e autorizzate Downloader.
3. In Downloader scrivete l'indirizzo dell'app per la TV e scegliete Installa.
4. Finita l'installazione, togliete l'autorizzazione a Downloader.

## Telecomando
Frecce e OK per scegliere, Indietro per chiudere una finestra o aprire il menu. OK sul nome di una squadra apre la tastiera.

## Firma
`tv/firma.jks` serve solo a poter aggiornare l'app senza disinstallarla. In un repository pubblico chiunque può leggerla:
installate gli aggiornamenti solo dal vostro indirizzo e, per il Play Store, create una chiave nuova e privata.
