import { getLanguage, t } from './language';
import { hour, type Hour, type Place, type Weather } from './model';

type Geocode = { name: string; country?: string; admin1?: string; latitude: number; longitude: number; timezone?: string };
const coord = (value: number) => Number(value.toFixed(2));
export const placeKey = (place: Place) => `${coord(place.latitude)},${coord(place.longitude)}`;

async function get<T>(host: string, query: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const search = Object.entries(query).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) abort();
  const timer = setTimeout(abort, 12_000);
  try {
    const response = await fetch(`${host}?${search}`, { signal: controller.signal });
    if (!response.ok) throw new Error(t("Open-Meteo al momento non risponde."));
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

export async function searchPlaces(name: string, signal: AbortSignal): Promise<Place[]> {
  const result = await get<{ results?: Geocode[] }>('https://geocoding-api.open-meteo.com/v1/search', {
    name: name.trim(), count: '8', language: getLanguage(),
  }, signal);
  return (result.results ?? []).map(row => ({
    name: row.name, detail: [row.admin1, row.country].filter(Boolean).join(', '),
    latitude: coord(row.latitude), longitude: coord(row.longitude), timezone: row.timezone ?? 'UTC',
  }));
}

const fields = ['temperature_2m', 'apparent_temperature', 'precipitation_probability', 'precipitation',
  'wind_speed_10m', 'wind_gusts_10m', 'weather_code', 'is_day'] as const;
type Field = typeof fields[number];
type ForecastResponse = {
  timezone: string;
  hourly: Record<Field, (number | null)[]> & { time: number[] };
  current: { time: number; temperature_2m: number; apparent_temperature: number; weather_code: number; is_day: number };
};

export async function getWeather(place: Place, pastDays = 0, signal?: AbortSignal): Promise<Weather> {
  const [latitude = '0', longitude = '0'] = placeKey(place).split(',');
  const data = await get<ForecastResponse>('https://api.open-meteo.com/v1/forecast', {
    latitude, longitude, timezone: 'auto', timeformat: 'unixtime',
    forecast_days: pastDays ? '1' : '5', past_days: String(pastDays),
    hourly: fields.join(','), current: 'temperature_2m,apparent_temperature,weather_code,is_day',
  }, signal);
  const current = data.current;
  const hours: Hour[] = data.hourly.time.flatMap((epoch, i) => {
    const row = data.hourly;
    const [temp, feels, rain, wind, gust, code] = [
      row.temperature_2m[i], row.apparent_temperature[i], row.precipitation[i],
      row.wind_speed_10m[i], row.wind_gusts_10m[i], row.weather_code[i],
    ];
    if (temp == null || feels == null || rain == null || wind == null || gust == null || code == null) return [];
    return [{ at: epoch * 1000, day: row.is_day[i] === 1, temp, feels, rain, wind, gust, code, chance: row.precipitation_probability[i] ?? null }];
  });
  if (!hours.length || !Number.isFinite(current.temperature_2m)) throw new Error(t("Previsioni non disponibili."));
  return {
    hours, fetched: Date.now(), timezone: data.timezone,
    current: { at: current.time * 1000, temp: current.temperature_2m, feels: current.apparent_temperature, code: current.weather_code, day: current.is_day === 1 },
  };
}

export function readingForWindow(hours: Hour[], start: number, end: number) {
  return hours.filter(h => h.at >= Math.floor(start / hour) * hour && h.at <= Math.ceil(end / hour) * hour);
}
