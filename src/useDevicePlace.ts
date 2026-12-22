import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Location from 'expo-location';
import type { Place } from './model';

export function useDevicePlace(enabled: boolean, update: (place: Place) => void) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const request = useRef(0);
  const lastFix = useRef(0);

  const cancel = useCallback(() => {
    request.current++;
    setLocating(false);
    setLocationError('');
  }, []);

  const locate = useCallback(async (prompt: 'initial' | 'explicit' | 'never') => {
    const id = ++request.current;
    setLocating(true);
    setLocationError('');
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (id !== request.current) return false;
      if (!permission.granted && (prompt === 'explicit' || (prompt === 'initial' && permission.status === 'undetermined'))) {
        permission = await Location.requestForegroundPermissionsAsync();
      }
      if (id !== request.current) return false;
      if (!permission.granted) {
        setLocationError('Consenti la posizione nelle impostazioni oppure cerca una città.');
        return false;
      }

      const position = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Posizione non disponibile. Riprova oppure scegli una città.')), 12000);
        }),
      ]);
      if (id !== request.current) return false;
      const latitude = Number(position.coords.latitude.toFixed(2));
      const longitude = Number(position.coords.longitude.toFixed(2));
      const address = Platform.OS === 'web' ? undefined : await Promise.race([
        Location.reverseGeocodeAsync({ latitude, longitude }).then(results => results[0], () => undefined),
        new Promise<undefined>(resolve => {
          clearTimeout(timer);
          timer = setTimeout(() => resolve(undefined), 2500);
        }),
      ]);
      if (id !== request.current) return false;
      lastFix.current = Date.now();
      update({
        name: address?.city ?? address?.subregion ?? 'La mia zona',
        latitude, longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      });
      return true;
    } catch {
      if (id === request.current) setLocationError('Posizione non disponibile. Riprova oppure scegli una città.');
      return false;
    } finally {
      clearTimeout(timer);
      if (id === request.current) setLocating(false);
    }
  }, [update]);

  useEffect(() => {
    if (!enabled) return;
    if (Date.now() - lastFix.current > 30000) void locate('initial');
    let backgroundAt = 0;
    const listener = AppState.addEventListener('change', state => {
      if (state === 'background') backgroundAt = Date.now();
      if (state === 'active' && backgroundAt && Date.now() - backgroundAt > 30000) void locate('never');
    });
    return () => { listener.remove(); };
  }, [enabled, locate]);

  useEffect(() => () => { request.current++; }, []);

  return { locate, locating, locationError, cancel };
}
