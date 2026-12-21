# Vestì

App meteo personale in italiano, realizzata con Expo, React Native e React Native Paper (Material 3). La città selezionata determina previsioni, fuso orario e palette. Il motore dei consigli usa le ore in cui starai all’aperto, i capi disponibili e le tue valutazioni precedenti.

## Avvio

Servono Node.js 22.13 o successivo compatibile con Expo SDK 56, e npm.

```powershell
npm ci
npm start
```

Scansiona il QR con Expo Go compatibile con SDK 56. Puoi avviare anche con `npm run android` o `npm run ios` se hai il relativo emulatore o simulatore. Per una prova da browser usa `npm run web`.

L’app nativa usa Expo SQLite per il diario e per la cache delle previsioni. L’anteprima nel browser usa la memoria locale del browser. I promemoria al rientro sono notifiche locali su Android e iOS e si attivano dalle impostazioni. Per provare l’installazione autonoma su Android, il profilo EAS `preview` produce un APK direttamente installabile. [Documentazione Expo APK](https://docs.expo.dev/build-reference/apk/)

## Uso quotidiano

1. Tocca la città nella scheda meteo per sceglierne un’altra. Roma è il valore iniziale.
2. Scegli durata e attività. Tocca l’icona delle regolazioni per inserire orari esatti, tragitti di andata e ritorno o una sosta.
3. Premi **Esco così** per confermare il consiglio, oppure modifica **Indosso** e **Porto**. Durante l’uscita puoi segnare come stai, registrare un cambio di capo o prolungare il rientro.
4. Premi **Sono rientrato** e scegli **Freddo**, **Bene** o **Caldo**. Se vuoi, indica la fase o conferma cosa hai usato. Da **Storico** puoi completare, correggere ed eliminare valutazioni.
5. In **Guardaroba** aggiungi capi personali o nascondi quelli che non usi. Esporta una copia del diario da **Impostazioni** prima di cambiare telefono. L’importazione sostituisce il diario locale dopo conferma.

Open-Meteo è l’unico servizio esterno necessario e fornisce i dati gratuitamente per uso non commerciale entro i limiti del piano. Le richieste meteo usano coordinate arrotondate. Il diario, il guardaroba e le valutazioni restano sul dispositivo. Senza connessione puoi usare lo storico, registrare nuovi dati e consultare le previsioni precedentemente salvate. [Condizioni di Open-Meteo](https://open-meteo.com/en/terms)

## Verifiche

```powershell
npm run typecheck
npm run build
```

Il [piano iniziale](PIANO.md) descrive il flusso di prodotto e il metodo di confronto. L’implementazione segue la successiva scelta di archiviare il diario in SQLite sul dispositivo.
