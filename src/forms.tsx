import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Button, IconButton, List, Switch, Text, TextInput } from 'react-native-paper';
import * as Location from 'expo-location';
import { searchPlaces } from './weather';
import { Chip, Sheet, icons, layout } from './ui';
import { activityNames, date, hour, minute, slotNames, time, type Activity, type Garment, type Outfit, type Place, type Plan } from './model';

export function CityForm({ close, choose }: { close: () => void; choose: (place: Place) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    setResults([]);
    setError('');
    if (query.trim().length < 2) { setSearching(false); return; }
    const controller = new AbortController();
    setSearching(true);
    const timer = setTimeout(() => {
      searchPlaces(query, controller.signal).then(result => {
        if (!controller.signal.aborted) { setResults(result); setSearching(false); }
      }, () => {
        if (!controller.signal.aborted) { setSearching(false); setError('Ricerca non disponibile. Riprova con una connessione attiva.'); }
      });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  async function locate() {
    setLocating(true);
    setError('');
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) throw new Error('Posizione non autorizzata. Cerca la città per nome.');
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const latitude = Number(coords.latitude.toFixed(2));
      const longitude = Number(coords.longitude.toFixed(2));
      const address = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
      choose({ name: address[0]?.city ?? address[0]?.subregion ?? 'La mia zona', latitude, longitude, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Posizione non disponibile.');
    } finally { setLocating(false); }
  }
  return <Sheet title="Cambia città" close={close}>
    <TextInput mode="outlined" autoFocus label="Cerca una città" placeholder="Es. Torino" value={query} onChangeText={setQuery} left={<TextInput.Icon icon="magnify" />} />
    <Button mode="contained-tonal" icon="crosshairs-gps" onPress={() => void locate()} loading={locating} disabled={locating}>Usa la mia posizione</Button>
    {searching && <ActivityIndicator />}
    {!!error && <Text>{error}</Text>}
    {!searching && !error && query.trim().length >= 2 && !results.length && <Text>Nessuna città trovata.</Text>}
    {results.map((place, index) => <List.Item key={`${place.name}-${index}`} title={place.name} description={place.detail}
      onPress={() => choose(place)} left={props => <List.Icon {...props} icon="map-marker-outline" />} />)}
  </Sheet>;
}

function localDate(at: number, zone: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(at);
}
function parseLocal(input: string, zone: string) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(input)) return NaN;
  const stamp = (value: string) => Date.parse(value.replace(' ', 'T') + ':00Z');
  const naive = stamp(input);
  if (!Number.isFinite(naive)) return NaN;
  let at = naive;
  for (let i = 0; i < 3; i++) at += naive - stamp(localDate(at, zone));
  return localDate(at, zone) === input ? at : NaN;
}

export function PlanForm({ original, close, save, past, extending }: {
  original: Plan; close: () => void; save: (plan: Plan) => void; past?: boolean; extending?: boolean;
}) {
  const zone = original.place.timezone;
  const [start, setStart] = useState(localDate(original.start, zone));
  const [end, setEnd] = useState(localDate(original.end, zone));
  const [activity, setActivity] = useState(original.activity);
  const [trip, setTrip] = useState(String(original.trip));
  const [stop, setStop] = useState(original.stopAt ? localDate(original.stopAt, zone) : '');
  const [error, setError] = useState('');
  function submit() {
    const a = extending ? original.start : parseLocal(start, zone);
    const b = parseLocal(end, zone);
    const c = stop.trim() ? parseLocal(stop, zone) : undefined;
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || b - a > 48 * hour ||
      (c !== undefined && (!Number.isFinite(c) || c <= a || c >= b))) {
      setError('Controlla gli orari. Il rientro deve seguire la partenza e l’uscita può durare fino a 48 ore.'); return;
    }
    if (past && b > Date.now() + minute) { setError('Per un’uscita già fatta scegli orari passati.'); return; }
    const transit = Number(trip);
    if (activity === 'inside' && (!Number.isFinite(transit) || transit < 1 || transit > 240)) { setError('Inserisci da 1 a 240 minuti per tragitto.'); return; }
    save({ ...original, start: a, end: b, activity, trip: activity === 'inside' ? transit : original.trip, stopAt: activity === 'inside' ? undefined : c });
  }
  return <Sheet title={extending ? 'Modifica il rientro' : 'Orari e attività'} close={close}>
    {!extending && <TextInput mode="outlined" label="Partenza" value={start} onChangeText={setStart} />}
    <TextInput mode="outlined" label="Rientro" value={end} onChangeText={setEnd} />
    <Text variant="bodySmall">Formato AAAA-MM-GG HH:MM · Ora di {original.place.name}</Text>
    {extending ? <View style={layout.wrap}>{[30, 60, 120].map(value => <Chip key={value} onPress={() => setEnd(localDate(Math.max(original.end, Date.now()) + value * minute, zone))}>+{value} min</Chip>)}</View>
      : <>
        <View style={layout.wrap}>{(Object.keys(activityNames) as Activity[]).map(key =>
          <Chip key={key} selected={activity === key} onPress={() => setActivity(key)}>{activityNames[key]}</Chip>)}</View>
        {activity === 'inside' ? <TextInput mode="outlined" label="Minuti all’aperto per tragitto" value={trip} onChangeText={setTrip} keyboardType="number-pad" />
          : <TextInput mode="outlined" label="Da quando starai fermo (facoltativo)" value={stop} onChangeText={setStop} autoCapitalize="none" />}
      </>}
    {!!error && <Text>{error}</Text>}
    <Button mode="contained" onPress={submit}>Salva orari</Button>
  </Sheet>;
}

export function OutfitForm({ initial, garments, last, close, save, label }: {
  initial: Outfit; garments: Garment[]; last?: Outfit; close: () => void; save: (outfit: Outfit) => void; label: string;
}) {
  const [outfit, setOutfit] = useState(initial);
  const [packed, setPacked] = useState(false);
  const [slot, setSlot] = useState<Garment['slot']>('base');
  const target = packed ? 'packed' : 'worn';
  const known = [...new Map([...garments, ...outfit.worn, ...outfit.packed].map(item => [item.id, item])).values()];
  function toggle(item: Garment) {
    setOutfit(prev => {
      const other = packed ? 'worn' : 'packed';
      const selected = prev[target].some(g => g.id === item.id);
      return { ...prev, [other]: prev[other].filter(g => g.id !== item.id),
        [target]: selected ? prev[target].filter(g => g.id !== item.id) :
          [...prev[target].filter(g => packed || item.slot === 'extra' || g.slot !== item.slot), item] };
    });
  }
  return <Sheet title="Scegli i vestiti" close={close}>
    {last && <Button mode="contained-tonal" icon="history" onPress={() => setOutfit(last)}>Come l’ultima volta</Button>}
    <View style={layout.wrap}>{(['worn', 'packed'] as const).map(key => <Chip key={key} selected={target === key} onPress={() => setPacked(key === 'packed')}>{key === 'worn' ? 'Indosso' : 'Porto'} · {outfit[key].length}</Chip>)}</View>
    <View style={layout.wrap}>{outfit[target].map(g => <Chip key={g.id} onClose={() => toggle(g)}>{g.name}</Chip>)}</View>
    <View style={layout.wrap}>{(Object.keys(slotNames) as Garment['slot'][]).map(key => <Chip key={key} selected={key === slot} onPress={() => setSlot(key)}>{slotNames[key]}</Chip>)}</View>
    <View style={layout.wrap}>{known.filter(g => g.slot === slot).map(g => <Chip key={g.id} icon={outfit[target].some(item => item.id === g.id) ? 'check' : icons[g.slot]} onPress={() => toggle(g)}>{g.name}</Chip>)}</View>
    <Button mode="contained" disabled={!outfit.worn.length} onPress={() => save(outfit)}>{label}</Button>
  </Sheet>;
}

export function GarmentForm({ item, close, save }: {
  item?: Garment; close: () => void; save: (fields: Omit<Garment, 'id'>) => void;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [slot, setSlot] = useState(item?.slot ?? 'mid');
  const [warmth, setWarmth] = useState(item?.warmth ?? 2);
  const [rain, setRain] = useState(!!item?.rain);
  const [wind, setWind] = useState(!!item?.wind);
  return <Sheet title={item ? 'Modifica capo' : 'Aggiungi capo'} close={close}>
    <TextInput mode="outlined" label="Nome" placeholder="Es. Felpa grigia" value={name} onChangeText={setName} maxLength={46} />
    <View style={layout.wrap}>{(Object.keys(slotNames) as Garment['slot'][]).map(key => <Chip key={key} selected={key === slot} onPress={() => setSlot(key)}>{slotNames[key]}</Chip>)}</View>
    <View style={layout.between}><Text>Calore · {warmth}/5</Text><View style={layout.row}>
      <IconButton icon="minus" accessibilityLabel="Meno caldo" disabled={warmth === 0} onPress={() => setWarmth(warmth - 1)} />
      <IconButton icon="plus" accessibilityLabel="Più caldo" disabled={warmth === 5} onPress={() => setWarmth(warmth + 1)} />
    </View></View>
    <View style={layout.between}><Text>Ripara dalla pioggia</Text><Switch accessibilityLabel="Ripara dalla pioggia" value={rain} onValueChange={setRain} /></View>
    <View style={layout.between}><Text>Ripara dal vento</Text><Switch accessibilityLabel="Ripara dal vento" value={wind} onValueChange={setWind} /></View>
    <Button mode="contained" disabled={!name.trim()} onPress={() => save({ name: name.trim(), slot, warmth, rain, wind })}>Salva capo</Button>
  </Sheet>;
}

export function planSummary(plan: Plan) {
  const tz = plan.place.timezone;
  return `${date(plan.start, tz)} · ${time(plan.start, tz)}–${time(plan.end, tz)}`;
}
