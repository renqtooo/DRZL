import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View, type NativeSyntheticEvent, type NativeScrollEvent } from 'react-native';
import { ActivityIndicator, Button, Divider, Icon, IconButton, List, Switch, Text, TextInput, TouchableRipple } from 'react-native-paper';
import * as Location from 'expo-location';
import { searchPlaces } from './weather';
import { Chip, Sheet, icons, layout } from './ui';
import { ClockField } from './clock';
import { radius, space, useDesign } from './theme';
import { activityNames, date, hour, minute, slotNames, time, type Activity, type Garment, type Outfit, type Place, type Plan, type Slot } from './model';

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

export function localDate(at: number, zone: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(at);
}
export function parseLocal(input: string, zone: string) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(input)) return NaN;
  const stamp = (value: string) => Date.parse(value.replace(' ', 'T') + ':00Z');
  const naive = stamp(input);
  if (!Number.isFinite(naive)) return NaN;
  let at = naive;
  for (let i = 0; i < 3; i++) at += naive - stamp(localDate(at, zone));
  return localDate(at, zone) === input ? at : NaN;
}

const wheelRowHeight = 44;

function DurationWheelColumn({ label, value, count, step = 1, onChange }: { label: string; value: number; count: number; step?: number; onChange: (value: number) => void }) {
  const scroll = useRef<ScrollView>(null);
  const { colors } = useDesign();
  useEffect(() => { scroll.current?.scrollTo({ y: value * wheelRowHeight, animated: false }); }, [value]);
  function settle(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.max(0, Math.min(count - 1, Math.round(event.nativeEvent.contentOffset.y / wheelRowHeight)));
    if (next !== value) onChange(next);
  }
  return <View style={{ width: 96, alignItems: 'center', gap: space.xs }}>
    <Text variant="labelMedium">{label}</Text>
    <View style={{ height: wheelRowHeight * 3, width: '100%', overflow: 'hidden', borderRadius: radius.md, backgroundColor: colors.surfaceContainer }}>
      <View pointerEvents="none" style={{ position: 'absolute', top: wheelRowHeight, left: 0, right: 0, height: wheelRowHeight,
        borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.outline, backgroundColor: colors.primaryContainer }} />
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} snapToInterval={wheelRowHeight} decelerationRate="fast"
        onMomentumScrollEnd={settle} onScrollEndDrag={settle} onContentSizeChange={() => scroll.current?.scrollTo({ y: value * wheelRowHeight, animated: false })}
        contentContainerStyle={{ paddingVertical: wheelRowHeight }}>
        {Array.from({ length: count }, (_, n) => <Pressable key={n} onPress={() => {
          onChange(n); scroll.current?.scrollTo({ y: n * wheelRowHeight, animated: true });
        }} accessibilityRole="button" accessibilityLabel={`${n * step} ${label}`} accessibilityState={{ selected: n === value }}
          style={{ height: wheelRowHeight, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant={n === value ? 'titleMedium' : 'bodyMedium'} style={{ color: n === value ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
            {String(n * step).padStart(2, '0')}
          </Text>
        </Pressable>)}
      </ScrollView>
    </View>
  </View>;
}

export function PlanForm({ original, close, save, past, extending }: {
  original: Plan; close: () => void; save: (plan: Plan) => void; past?: boolean; extending?: boolean;
}) {
  const { colors } = useDesign();
  const zone = original.place.timezone;
  const [start, setStart] = useState(localDate(original.start, zone));
  const [end, setEnd] = useState(localDate(original.end, zone));
  const [activity, setActivity] = useState(original.activity);
  const [outdoorMinutes, setOutdoorMinutes] = useState(Math.round(original.trip * 2 / 5) * 5);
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
    if (activity === 'inside' && (outdoorMinutes < 0 || outdoorMinutes > 23 * 60 + 55)) { setError('Scegli fino a 23 ore e 55 minuti all’aperto in totale.'); return; }
    if (activity === 'inside' && outdoorMinutes * minute > b - a) { setError('Il tempo all’aperto non può superare la durata dell’uscita.'); return; }
    save({ ...original, start: a, end: b, activity, trip: activity === 'inside' ? outdoorMinutes / 2 : original.trip, stopAt: activity === 'inside' ? undefined : c });
  }
  function updateTime(part: 'start' | 'end' | 'stop', next: string) {
    setError('');
    if (part === 'start') setStart(next);
    else if (part === 'end') setEnd(next);
    else setStop(next);
  }
  const startStamp = parseLocal(start, zone);
  const defaultStop = localDate((Number.isFinite(startStamp) ? startStamp : Date.now()) + hour, zone);
  return <Sheet title={extending ? 'Modifica il rientro' : 'Orari e attività'} close={close}>
    {!extending && <>
      <Text variant="labelLarge">Partenza</Text>
      <View style={layout.row}>
        <ClockField mode="date" value={start} onChange={next => updateTime('start', next)} style={layout.grow} />
        <ClockField mode="time" value={start} onChange={next => updateTime('start', next)} />
      </View>
    </>}
    <Text variant="labelLarge">Rientro</Text>
    <View style={layout.row}>
      <ClockField mode="date" value={end} onChange={next => updateTime('end', next)} style={layout.grow} />
      <ClockField mode="time" value={end} onChange={next => updateTime('end', next)} />
    </View>
    <Text variant="bodySmall">Ora di {original.place.name}</Text>
    {extending ? <View style={layout.wrap}>{[30, 60, 120].map(value => <Chip key={value} onPress={() => setEnd(localDate(Math.max(original.end, Date.now()) + value * minute, zone))}>+{value} min</Chip>)}</View>
      : <>
        <Divider style={{ backgroundColor: colors.outlineVariant }} />
        <Text variant="labelLarge">Cosa farai?</Text>
        <View style={layout.wrap}>{(Object.keys(activityNames) as Activity[]).map(key =>
          <Chip key={key} selected={activity === key} onPress={() => setActivity(key)}>{activityNames[key]}</Chip>)}</View>
        {activity === 'inside' ? <>
          <Text variant="labelLarge">Tempo totale all’aperto (tragitto)</Text>
          <View style={[layout.row, { justifyContent: 'center' }]}>
            <DurationWheelColumn label="Ore" value={Math.floor(outdoorMinutes / 60)} count={24}
              onChange={hours => setOutdoorMinutes(hours * 60 + outdoorMinutes % 60)} />
            <DurationWheelColumn label="Minuti" value={(outdoorMinutes % 60) / 5} count={12} step={5}
              onChange={minutes => setOutdoorMinutes(Math.floor(outdoorMinutes / 60) * 60 + minutes * 5)} />
          </View>
        </>
          : <>
            <Text variant="labelLarge">Da quando starai fermo (facoltativo)</Text>
            {stop
              ? <View style={layout.row}>
                  <ClockField mode="date" value={stop} onChange={next => updateTime('stop', next)} style={layout.grow} />
                  <ClockField mode="time" value={stop} onChange={next => updateTime('stop', next)} />
                  <IconButton icon="close" accessibilityLabel="Rimuovi sosta" onPress={() => setStop('')} />
                </View>
              : <Button mode="contained-tonal" icon="clock-plus-outline" onPress={() => setStop(defaultStop)}>Aggiungi sosta</Button>}
          </>}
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
  const { colors } = useDesign();
  const slots = Object.keys(slotNames) as Slot[];
  const items = known.filter(g => g.slot === slot);
  const tab = (active: boolean) => ({ minHeight: 48, flexDirection: 'row' as const, alignItems: 'center' as const, gap: space.xs,
    paddingHorizontal: space.md, borderBottomWidth: 2, borderBottomColor: active ? colors.primary : 'transparent' });
  return <Sheet title="Scegli i vestiti" close={close}>
    {last && <Button mode="contained-tonal" icon="history" onPress={() => setOutfit(last)}>Come l’ultima volta</Button>}
    <View style={layout.wrap}>{(['worn', 'packed'] as const).map(key => {
      const active = target === key;
      return <Pressable key={key} onPress={() => setPacked(key === 'packed')} accessibilityRole="tab" accessibilityState={{ selected: active }}
        style={({ pressed }) => [tab(active), { opacity: pressed ? 0.65 : 1 }]}>
        <Icon source={key === 'worn' ? 'tshirt-crew-outline' : 'bag-personal-outline'} size={18} color={active ? colors.primary : colors.onSurfaceVariant} />
        <Text variant="labelLarge" style={{ color: active ? colors.primary : colors.onSurfaceVariant }}>{key === 'worn' ? 'Indosso' : 'Porto'} · {outfit[key].length}</Text>
      </Pressable>;
    })}</View>
    <View style={layout.wrap}>{outfit[target].map(g => <Chip key={g.id} onClose={() => toggle(g)}>{g.name}</Chip>)}</View>
    <Divider style={{ backgroundColor: colors.outlineVariant }} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.xs }}>
      {slots.map(key => {
        const active = key === slot;
        return <Pressable key={key} onPress={() => setSlot(key)} accessibilityRole="tab" accessibilityState={{ selected: active }}
          style={({ pressed }) => [tab(active), { opacity: pressed ? 0.65 : 1 }]}>
          <Icon source={icons[key]} size={18} color={active ? colors.primary : colors.onSurfaceVariant} />
          <Text variant="labelLarge" style={{ color: active ? colors.primary : colors.onSurfaceVariant }}>{slotNames[key]}</Text>
        </Pressable>;
      })}
    </ScrollView>
    <Text variant="labelLarge">{slotNames[slot]} · scegli cosa {target === 'worn' ? 'indossare' : 'portare'}</Text>
    <View style={layout.wrap}>{items.map(g => {
      const selected = outfit[target].some(item => item.id === g.id);
      return <TouchableRipple key={g.id} onPress={() => toggle(g)} accessibilityRole="checkbox" accessibilityState={{ checked: selected }}
        accessibilityLabel={g.name} borderless
        style={{ borderRadius: radius.lg, minHeight: 52, borderWidth: 1, backgroundColor: selected ? colors.primaryContainer : colors.surfaceContainer,
          borderColor: selected ? colors.primary : colors.outlineVariant }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md }}>
          <Icon source={selected ? 'check-circle' : icons[g.slot]} size={20} color={selected ? colors.primary : colors.onSurfaceVariant} />
          <Text variant="labelLarge" style={{ color: selected ? colors.onPrimaryContainer : colors.onSurface }}>{g.name}</Text>
        </View>
      </TouchableRipple>;
    })}</View>
    <Button mode="contained" disabled={!outfit.worn.length} onPress={() => save(outfit)}>{label}</Button>
  </Sheet>;
}

export function GarmentForm({ item, close, save, onDelete }: {
  item?: Garment; close: () => void; save: (fields: Omit<Garment, 'id'>) => void; onDelete?: () => void;
}) {
  const { colors } = useDesign();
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
    {item && onDelete && <Button icon="delete-outline" textColor={colors.error} onPress={onDelete}>Elimina capo</Button>}
  </Sheet>;
}

export function planSummary(plan: Plan) {
  const tz = plan.place.timezone;
  return `${date(plan.start, tz)} · ${time(plan.start, tz)}–${time(plan.end, tz)}`;
}
