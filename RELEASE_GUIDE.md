# Pubblicare una nuova release di DRZL

## Procedura

1. Modifica il codice e verifica l'app con:

```powershell
npm start
```

2. Controlla il progetto:

```powershell
npm run typecheck
```

3. Scegli una nuova versione, per esempio `1.0.4`. Aggiorna `app.json`, `package.json` e `package-lock.json` con:

```json
"version": "1.0.4"
```

In `app.json` aggiorna anche `versionCode` a `1000004`. La formula è `major × 1.000.000 + minor × 1.000 + patch`. Il nome deve rimanere `DRZL`.

4. Sincronizza il lockfile e ripeti i controlli:

```powershell
npm install --package-lock-only
npm run typecheck
git diff --check
```

5. Controlla le modifiche:

```powershell
git status
git diff
```

Non includere screenshot, file temporanei o cartelle generate automaticamente se non necessari.

6. Crea il commit:

```powershell
git add .
git commit -m "Release DRZL 1.0.4"
```

7. Invia il codice:

```powershell
git push origin main
```

8. Crea e invia il tag, che deve corrispondere esattamente alla versione:

```powershell
git tag -a v1.0.4 -m "DRZL 1.0.4"
git push origin v1.0.4
```

## Cosa succede su GitHub

Il tag avvia `.github/workflows/android-release.yml`. Il workflow controlla le versioni, installa le dipendenze, esegue il typecheck, genera il progetto Android, compila e verifica l'APK firmato, crea il checksum SHA-256 e pubblica la GitHub Release.

Per `v1.0.4` troverai:

```text
DRZL-v1.0.4.apk
DRZL-v1.0.4.apk.sha256
```

Dopo `git push origin v1.0.4` non devi restare a guardare il terminale. Puoi controllare **Actions** su GitHub e scaricare l'APK da **Releases** quando il workflow è completato.

## Procedura rapida

Sostituisci `1.0.4` con la versione scelta:

```powershell
npm run typecheck
npm install --package-lock-only
git diff --check
git add .
git commit -m "Release DRZL 1.0.4"
git push origin main
git tag -a v1.0.4 -m "DRZL 1.0.4"
git push origin v1.0.4
```

## Problemi comuni

- Se le versioni non sono coerenti, controlla `app.json`, `package.json`, `package-lock.json` e il tag `vMAJOR.MINOR.PATCH`.
- Se il tag esiste già, scegli una nuova versione invece di riutilizzarlo.
- Se il workflow fallisce, apri **GitHub → Actions**, leggi il primo errore reale, correggi il codice e usa una nuova versione/tag.
- Per ricompilare una release esistente puoi usare **Actions → Run workflow** indicando un tag già esistente.
