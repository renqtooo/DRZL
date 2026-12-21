import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, useColorScheme } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { deviceStore } from './device';
import type { Appearance } from './theme';

const key = 'drzl.appearance';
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
