# DRZL

**Sai come vestirti prima di uscire.** DRZL (Drizzle, "pioggerellina") abbina le previsioni della tua zona ai capi che hai e a come ti sei trovato in uscite simili. Ti suggerisce cosa indossare, cosa portare e quando potrebbe servirti uno strato in più.

<a href="README.md"><kbd>🇬🇧 Read in English</kbd></a> · <a href="https://github.com/renqtooo/drzl/releases/latest"><kbd>Scarica per Android</kbd></a>

<p align="center">
  <img src="docs/screenshots/today.png" width="250" alt="La schermata Oggi con il meteo locale, i capi suggeriti e uno strato da portare">
  <img src="docs/screenshots/history.png" width="250" alt="Lo Storico con un riepilogo del comfort basato su cinque uscite campione">
</p>

## Come funziona

1. **Pianifica l’uscita.** Usa la posizione del telefono o scegli una città. Imposta attività e rientro, oppure carica un preset da ritoccare prima di partire. Se starai al chiuso, puoi impostare separatamente andata, ritorno ed eventuali pause all’aperto.
2. **Scegli cosa indossare e portare.** Controlla il consiglio e adattalo ai capi del tuo guardaroba. Tieni premuto **Uscita** per partire. Mentre sei fuori puoi registrare un cambio di strato, spostare il rientro o segnare come ti senti.
3. **Valuta com’è andata.** Scegli **Freddo**, **Bene** o **Caldo**. Se voti durante l’uscita, il voto viene salvato prima dell’eventuale cambio di strato. Al rientro puoi concludere con i voti già registrati.

DRZL confronta i voti passati tenendo conto di attività, temperatura percepita, vento, pioggia e capi indossati. All’inizio il consiglio si basa sul meteo. Nello Storico, **Cosa ho imparato** mostra le prime osservazioni dopo almeno tre uscite comparabili, indicando quante contribuiscono a ogni risultato.

## Installazione e aggiornamenti su Android

Scarica `DRZL-vX.Y.Z.apk` e aprilo su Android. [Ultima release su GitHub](https://github.com/renqtooo/drzl/releases/latest)

L’app installata controlla l’ultima release all’avvio e quando torna in primo piano. Se è disponibile una versione più recente, tocca **Scarica aggiornamento** e poi apri l’APK scaricato per installarlo.

## Privacy e uso offline

Diario, guardaroba, preset e voti restano sul dispositivo. L’app nativa usa **Expo SQLite**. [Open-Meteo](https://open-meteo.com/) fornisce previsioni e ricerca delle città. Le richieste meteo usano coordinate arrotondate.

Anche offline puoi registrare uscite, consultare il diario e vedere le previsioni già salvate. Da **Impostazioni → Backup del diario** puoi esportare una copia JSON, compresa l’eventuale uscita in corso. L’importazione sostituisce il diario locale dopo conferma.

## Lingue supportate
Puoi cambiare lingua in qualsiasi momento da **Impostazioni → Lingua**.

- 🇬🇧 English
- 🇮🇹 Italiano
