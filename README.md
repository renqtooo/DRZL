# DRZL

**Know what to wear before you head out.** DRZL (Drizzle) pairs your local forecast with the clothes you own and how you felt on similar outings. It suggests what to wear now, what to pack, and when you might need a layer.

<a href="README.it.md"><kbd>🇮🇹 Leggi in italiano</kbd></a> · <a href="https://github.com/renqtooo/drzl/releases/latest"><kbd>Download for Android</kbd></a>

<p align="center">
  <img src="docs/screenshots/today-en.png" width="250" alt="The Today screen with the local forecast, a recommended outfit, and a layer to pack">
  <img src="docs/screenshots/history-en.png" width="250" alt="The History screen showing a comfort pattern from five sample outings">
</p>

## How it works

1. **Plan your outing.** Use your location or pick a city. Set the activity and return time, or load a reusable preset and adjust it before leaving. For indoor plans, you can enter separate outdoor legs for the trip there, the way back, and breaks in between.
2. **Choose what to wear and pack.** Review the outfit, adjust it to match your wardrobe, then press and hold **Head out** to start. While out, you can record a layer change, update your return time, or log how you feel.
3. **Rate how it went.** Choose **Cold**, **Comfortable**, or **Hot**. A quick rating is saved before you log any layer change. When you get back, you can close the outing with the ratings you already gave.

DRZL compares past ratings under similar conditions, considering activity, feels-like temperature, wind, rain, and the clothes you wore. It starts with weather-based advice. In **History → What I’ve learned**, patterns appear once there are at least three comparable outings. Each observation shows the number of outings behind it.


## Android installation and updates

Download the `DRZL-vX.Y.Z.apk` asset from the [latest GitHub release](https://github.com/renqtooo/drzl/releases/latest) and open it on Android. The installed app checks for the latest release on startup and when you return to it. When a newer version is available, use **Download update**, then open the downloaded APK to install it.

## Privacy and offline use

The diary, wardrobe, presets, and ratings are stored on your device. The native app uses **Expo SQLite**. [Open-Meteo](https://open-meteo.com/) provides weather and city search. Forecast requests use rounded coordinates.

You can log outings, browse your diary, and see cached forecasts offline. In **Settings → Back up diary**, you can export a JSON copy, including an outing in progress. Importing a backup replaces the local diary after confirmation.

## Supported languages
You can switch language anytime in **Settings → Language**.

- 🇬🇧 English
- 🇮🇹 Italiano
