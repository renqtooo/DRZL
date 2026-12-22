import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ActivityIndicator, Button, Divider, Icon, IconButton, List, Switch, Text, TextInput, TouchableRipple } from 'react-native-paper';
import { searchPlaces } from './weather';
import { Chip, Sheet, icons, layout } from './ui';
import { ClockField } from './clock';
import { radius, space, useDesign } from './theme';
import { activityNames, date, hour, minute, outdoorFits, outdoorSchedule, slotNames, time, type Activity, type Garment, type OutdoorInterval, type Outfit, type Place, type Plan, type Slot } from './model';

export function CityForm({ close, choose, useLocation, automatic, locating, locationError }: {
  close: () => void; choose: (place: Place) => void; useLocation: () => void;
  automatic: boolean; locating: boolean; locationError: string;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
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
  return <Sheet title="Cambia città" close={close}>
    <Button mode="contained-tonal" icon="crosshairs-gps" onPress={useLocation} loading={locating} disabled={locating}>
      {automatic && !locationError && !locating ? 'Aggiorna posizione automatica' : 'Usa la mia posizione'}
    </Button>
    {!!locationError && <Text variant="bodySmall" accessibilityLiveRegion="polite">{locationError}</Text>}
    <TextInput mode="outlined" label="Cerca una città" accessibilityLabel="Cerca una città" placeholder="Es. Torino" value={query} onChangeText={setQuery} left={<TextInput.Icon icon="magnify" />} />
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

type OutdoorDraft = { id: number; start: string; originalStart?: number; minutes: string; activity: OutdoorInterval['activity'] };

function enteredMinutes(value: string) {
  return /^\d+(?:[.,]\d{1,2})?$/.test(value.trim()) ? Number(value.replace(',', '.')) : NaN;
}

export function PlanForm({ original, close, save, past, extending }: {
  original: Plan; close: () => void; save: (plan: Plan) => void; past?: boolean; extending?: boolean;
}) {
  const { colors } = useDesign();
  const zone = original.place.timezone;
  const [start, setStart] = useState(localDate(original.start, zone));
  const [end, setEnd] = useState(localDate(original.end, zone));
  const [activity, setActivity] = useState(original.activity);
  const initialOutdoor = outdoorSchedule(original.trip, original.outdoor);
  const [outbound, setOutbound] = useState(String(initialOutdoor.outbound));
  const [inbound, setInbound] = useState(String(initialOutdoor.inbound));
  const [intervals, setIntervals] = useState<OutdoorDraft[]>(() => initialOutdoor.intervals.map((item, id) => ({
    id, start: localDate(original.start + item.offset * minute, zone), originalStart: original.start + item.offset * minute,
    minutes: String(item.minutes), activity: item.activity,
  })));
  const [stop, setStop] = useState(original.stopAt ? localDate(original.stopAt, zone) : '');
  const [error, setError] = useState('');
  function submit() {
    const a = extending || start === localDate(original.start, zone) ? original.start : parseLocal(start, zone);
    const b = end === localDate(original.end, zone) ? original.end : parseLocal(end, zone);
    const c = activity !== 'inside' && stop.trim() ? parseLocal(stop, zone) : undefined;
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || b - a > 48 * hour ||
      (c !== undefined && (!Number.isFinite(c) || c <= a || c >= b))) {
      setError('Controlla gli orari. Il rientro deve seguire la partenza e l’uscita può durare fino a 48 ore.'); return;
    }
    if (past && b > Date.now() + minute) { setError('Per un’uscita già fatta scegli orari passati.'); return; }
    if (activity !== 'inside') {
      save({ ...original, start: a, end: b, activity, stopAt: c });
      return;
    }
    const outdoor = {
      outbound: enteredMinutes(outbound),
      inbound: enteredMinutes(inbound),
      intervals: intervals.map(draft => ({
        offset: ((draft.originalStart ?? (draft.start === start ? a : parseLocal(draft.start, zone))) - a) / minute,
        minutes: enteredMinutes(draft.minutes),
        activity: draft.activity,
      })),
    };
    if (![outdoor.outbound, outdoor.inbound].every(Number.isFinite) || outdoor.intervals.some(i =>
      !Number.isFinite(i.offset) || !Number.isFinite(i.minutes) || i.minutes <= 0)) {
      setError('Inserisci i minuti di andata e ritorno. Ogni intervallo aggiunto deve durare più di zero minuti.'); return;
    }
    if (!outdoorFits(outdoor, (b - a) / minute)) {
      setError('I momenti all’aperto devono rientrare negli orari dell’uscita e non sovrapporsi.'); return;
    }
    save({ ...original, start: a, end: b, activity, trip: 0,
      outdoor: { ...outdoor, intervals: outdoor.intervals.sort((a, b) => a.offset - b.offset) }, stopAt: undefined });
  }
  function updateTime(part: 'start' | 'end' | 'stop', next: string) {
    setError('');
    if (part === 'start') setStart(next);
    else if (part === 'end') setEnd(next);
    else setStop(next);
  }
  function updateInterval(id: number, patch: Partial<OutdoorDraft>) {
    setError('');
    setIntervals(prev => prev.map(item => item.id === id ? { ...item, ...patch } : item));
  }
  function addInterval() {
    const initial = parseLocal(start, zone) + (enteredMinutes(outbound) || 0) * minute;
    const final = parseLocal(end, zone) - (enteredMinutes(inbound) || 0) * minute;
    let at = Math.ceil((initial + 1000) / minute) * minute;
    for (const item of [...intervals].sort((a, b) => a.start.localeCompare(b.start))) {
      const starts = parseLocal(item.start, zone);
      if (starts > at) break;
      at = Math.max(at, Math.ceil(starts / minute + (enteredMinutes(item.minutes) || 0)) * minute);
    }
    const next = Math.min(final, ...intervals.map(i => parseLocal(i.start, zone)).filter(value => value > at));
    const duration = Math.min(15, Math.floor((next - at) / minute));
    if (!(duration > 0)) {
      setError('Fai spazio tra andata e ritorno per aggiungere un altro momento all’aperto.'); return;
    }
    setError('');
    setIntervals(prev => [...prev, { id: Math.max(-1, ...prev.map(i => i.id)) + 1,
      start: localDate(at, zone), minutes: String(duration), activity: 'still' }]);
  }
  const startStamp = parseLocal(start, zone);
  const defaultStop = localDate((Number.isFinite(startStamp) ? startStamp : Date.now()) + hour, zone);
  return <Sheet title={extending && activity !== 'inside' ? 'Modifica il rientro' : 'Orari e attività'} close={close}>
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
    {extending && <View style={layout.wrap}>{[30, 60, 120].map(value => <Chip key={value} onPress={() => setEnd(localDate(Math.max(original.end, Date.now()) + value * minute, zone))}>+{value} min</Chip>)}</View>}
    {!extending && <>
        <Divider style={{ backgroundColor: colors.outlineVariant }} />
        <Text variant="labelLarge">Cosa farai?</Text>
        <View style={layout.wrap}>{(Object.keys(activityNames) as Activity[]).map(key =>
          <Chip key={key} selected={activity === key} onPress={() => setActivity(key)}>{activityNames[key]}</Chip>)}</View>
      </>}
    {activity === 'inside' ? <>
      <Text variant="titleMedium">Tempo all’aperto</Text>
      <View style={layout.row}>
        <TextInput style={layout.grow} mode="outlined" label="Andata (minuti)" accessibilityLabel="Andata (minuti)" keyboardType="decimal-pad" maxLength={7}
          value={outbound} onChangeText={value => { setError(''); setOutbound(value); }} />
        <TextInput style={layout.grow} mode="outlined" label="Ritorno (minuti)" accessibilityLabel="Ritorno (minuti)" keyboardType="decimal-pad" maxLength={7}
          value={inbound} onChangeText={value => { setError(''); setInbound(value); }} />
      </View>
      <Text variant="bodySmall">L’andata parte all’inizio dell’uscita. Il ritorno termina all’ora di rientro.</Text>
      {intervals.map((item, index) => <View key={item.id} style={[layout.section, { padding: space.md, borderRadius: radius.md, backgroundColor: colors.surfaceContainer }]}>
        <View style={layout.between}>
          <Text variant="labelLarge">Momento all’aperto {index + 1}</Text>
          <IconButton icon="close" accessibilityLabel={`Rimuovi momento ${index + 1}`}
            onPress={() => { setError(''); setIntervals(prev => prev.filter(i => i.id !== item.id)); }} />
        </View>
        <View style={layout.row}>
          <ClockField mode="date" value={item.start} onChange={value => updateInterval(item.id, { start: value, originalStart: undefined })} style={layout.grow} />
          <ClockField mode="time" value={item.start} onChange={value => updateInterval(item.id, { start: value, originalStart: undefined })} />
        </View>
        <TextInput mode="outlined" label="Durata (minuti)" accessibilityLabel={`Durata (minuti), momento ${index + 1}`} keyboardType="decimal-pad" maxLength={7}
          value={item.minutes} onChangeText={value => updateInterval(item.id, { minutes: value })} />
        <View style={layout.wrap}>
          <Chip selected={item.activity === 'still'} onPress={() => updateInterval(item.id, { activity: 'still' })}>Fermo</Chip>
          <Chip selected={item.activity === 'walking'} onPress={() => updateInterval(item.id, { activity: 'walking' })}>A piedi</Chip>
        </View>
      </View>)}
      <Button mode="contained-tonal" icon="plus" onPress={addInterval}>Aggiungi momento all’aperto</Button>
    </> : !extending && <>
            <Text variant="labelLarge">Da quando starai fermo (facoltativo)</Text>
            {stop
              ? <View style={layout.row}>
                  <ClockField mode="date" value={stop} onChange={next => updateTime('stop', next)} style={layout.grow} />
                  <ClockField mode="time" value={stop} onChange={next => updateTime('stop', next)} />
                  <IconButton icon="close" accessibilityLabel="Rimuovi sosta" onPress={() => setStop('')} />
                </View>
              : <Button mode="contained-tonal" icon="clock-plus-outline" onPress={() => setStop(defaultStop)}>Aggiungi sosta</Button>}
    </>}
    {!!error && <Text accessibilityLiveRegion="polite" style={{ color: colors.error }}>{error}</Text>}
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
