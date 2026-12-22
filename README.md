# DRZL

App meteo personale in italiano, realizzata con Expo, React Native e React Native Paper (Material 3). La città selezionata determina previsioni, fuso orario e palette. Il motore dei consigli usa le ore in cui starai all’aperto, i capi disponibili e le tue valutazioni precedenti.

## Avvio

Servono Node.js 22.13 o successivo compatibile con Expo SDK 56, e npm.

```powershell
npm ci
npm start
```

Scansiona il QR con Expo Go compatibile con SDK 56. Puoi avviare anche con `npm run android` o `npm run ios` se hai il relativo emulatore o simulatore. Per una prova da browser usa `npm run web`.

L’app nativa usa Expo SQLite per il diario e per la cache delle previsioni. L’anteprima nel browser usa la memoria locale del browser. I promemoria al rientro sono notifiche locali su Android e iOS e si attivano dalle impostazioni. Per provare l’installazione autonoma su Android, il profilo EAS `preview` produce un APK direttamente installabile. [Documentazione Expo APK](https://docs.expo.dev/build-reference/apk/)

L’APK Android installato controlla la release GitHub più recente al massimo una volta al giorno, all’avvio. Se è disponibile un APK più recente, mostra un avviso e mantiene l’icona di download accanto alle impostazioni anche dopo “Più tardi”. Il download si apre nel browser; al termine bisogna aprire l’APK scaricato e confermare l’installazione di Android. Il controllo è disattivato in Expo Go e nel browser web.

## Uso quotidiano

1. Consenti la posizione per vedere il meteo della tua zona. Tocca la città nella scheda meteo per sceglierne una manualmente o riattivare la posizione automatica. Se la posizione non è disponibile, DRZL mostra l’ultima zona salvata oppure Roma al primo avvio.
2. Tocca la riga sotto il meteo per scegliere durata e attività. Con **Al chiuso**, inserisci i minuti di andata e ritorno separatamente. Usa **Aggiungi momento all’aperto** per una pausa o un tragitto intermedio. Puoi correggere queste fasce anche durante l’uscita, con **Rientro e tragitti**, o dopo, in **Storico → Correggi orari**.
3. Premi **Esco così** per confermare il consiglio, oppure modifica **Indosso** e **Porto**. Durante l’uscita puoi segnare come stai, registrare un cambio di capo o prolungare il rientro.
4. Premi **Sono rientrato** e scegli **Freddo**, **Bene** o **Caldo**. Se vuoi, indica la fase o conferma cosa hai usato. Da **Storico** puoi completare, correggere ed eliminare valutazioni.
5. In **Guardaroba** aggiungi capi personali o nascondi quelli che non usi. Esporta una copia del diario da **Impostazioni** prima di cambiare telefono. L’importazione sostituisce il diario locale dopo conferma.

## Aspetto

In **Impostazioni → Aspetto** scegli **Sistema**, **Chiaro** o **Scuro**. La preferenza resta sul dispositivo. Il paesaggio e gli accenti dell’interfaccia seguono il meteo attuale della città anche se programmi un’uscita per domani.

Le varianti Material 3, la tipografia DM Sans e le misure comuni sono in [theme.ts](src/theme.ts). I componenti condivisi sono in [ui.tsx](src/ui.tsx) e le illustrazioni in [illustrations.tsx](src/illustrations.tsx). Le regole di progetto per le modifiche alla UI si trovano nella [skill Material](.agents/skills/material-mobile-design/SKILL.md).

Open-Meteo è l’unico servizio esterno necessario e fornisce i dati gratuitamente per uso non commerciale entro i limiti del piano. Le richieste meteo usano coordinate arrotondate. Il diario, il guardaroba e le valutazioni restano sul dispositivo. Senza connessione puoi usare lo storico, registrare nuovi dati e consultare le previsioni precedentemente salvate. [Condizioni di Open-Meteo](https://open-meteo.com/en/terms)

## Verifiche

### Release Android

Il tag `vMAJOR.MINOR.PATCH` avvia la compilazione. Aggiorna la versione in `app.json`, `package.json` e `package-lock.json`. Imposta `android.versionCode` a `MAJOR * 1000000 + MINOR * 1000 + PATCH`. Il workflow verifica versione, nome e firma dell’APK prima di pubblicare l’APK e il checksum su GitHub.

La release è firmata con una keystore di produzione. Crea la keystore una sola volta e conservala al sicuro: senza la stessa chiave Android non accetta aggiornamenti sopra l’app installata.

```powershell
keytool -genkeypair -v -keystore drzl-release.keystore -alias drzl -keyalg RSA -keysize 2048 -validity 10000
[Convert]::ToBase64String([IO.File]::ReadAllBytes("drzl-release.keystore")) > drzl-release.base64
```

Aggiungi i GitHub Actions secrets nel repository:

- `ANDROID_KEYSTORE_BASE64`: contenuto del file `drzl-release.base64` (una sola riga)
- `ANDROID_KEYSTORE_PASSWORD`: password della keystore
- `ANDROID_KEY_ALIAS`: alias scelto, per esempio `drzl`
- `ANDROID_KEY_PASSWORD`: password della chiave (di solito uguale alla precedente)

Il plugin [withAndroidReleaseSigning.js](plugins/withAndroidReleaseSigning.js) modifica `android/app/build.gradle` durante `expo prebuild` e usa la keystore per `buildTypes.release`. Il workflow decodifica la keystore in un file temporaneo, controlla che l’APK non sia firmato con la chiave di debug e pubblica APK e checksum.

Nota: l’APK 1.0.0 pubblicato in precedenza era firmato con la chiave di debug. Per passare alla firma di produzione va disinstallato una volta dal telefono e reinstallato.

```powershell
npm run typecheck
npm run build
```

Il [piano iniziale](PIANO.md) descrive il flusso di prodotto e il metodo di confronto. L’implementazione segue la successiva scelta di archiviare il diario in SQLite sul dispositivo.
