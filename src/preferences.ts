import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, useColorScheme } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { getLocales } from 'expo-localization';
import { deviceStore } from './device';
import { languageForDevice, setLanguage, type Language } from './language';
import type { Appearance } from './theme';
import { readStoredJournal } from './useJournal';

const key = 'drzl.appearance';
const languageKey = 'drzl.language';
type LanguagePreference = { language: Language; firstLaunch: boolean };

export function useLanguagePreference() {
  const [preference, setPreference] = useState<LanguagePreference>();
  const saving = useRef(false);

  useEffect(() => {
    let active = true;
    const detected = languageForDevice(getLocales()[0]?.languageTag);
    async function read(): Promise<LanguagePreference> {
      try {
        const saved = await deviceStore.getItem(languageKey);
        if (saved === 'en' || saved === 'it') return { language: saved, firstLaunch: false };
        const hasUsedApp = Boolean(await readStoredJournal() || await deviceStore.getItem(key));
        if (hasUsedApp) await deviceStore.setItem(languageKey, detected);
        return { language: detected, firstLaunch: !hasUsedApp };
      } catch {
        return { language: detected, firstLaunch: false };
      }
    }
    void read().then(value => {
      if (!active) return;
      setLanguage(value.language);
      setPreference(value);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && preference) document.documentElement.lang = preference.language;
  }, [preference]);

  async function choose(language: Language) {
    if (saving.current) return;
    saving.current = true;
    try {
      await deviceStore.setItem(languageKey, language);
      setLanguage(language);
      setPreference({ language, firstLaunch: false });
    } finally {
      saving.current = false;
    }
  }
  return { preference, choose };
}

export function usePreferences() {
  const scheme = useColorScheme();
  const [appearance, setAppearance] = useState<Appearance>('system');
  const [reduced, setReduced] = useState(true);
  const [loaded] = useFonts({
    DMRegular: DMSans_400Regular,
    DMSemi: DMSans_600SemiBold,
    DMBold: DMSans_700Bold,
    Righteous: require('../assets/fonts/Righteous/Righteous-Regular.ttf'),
  });
  useEffect(() => {
    void deviceStore.getItem(key).then(mode => {
      if (mode === 'light' || mode === 'dark') setAppearance(mode);
    }).catch(() => {});
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription.remove();
  }, []);
  const dark = appearance === 'system' ? scheme === 'dark' : appearance === 'dark';
  function chooseAppearance(mode: Appearance) {
    setAppearance(mode);
    void deviceStore.setItem(key, mode).catch(() => {});
  }
  return { appearance, chooseAppearance, dark, loaded, reduced };
}

export function confirmTouch() {
  if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
}
