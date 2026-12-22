import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, AppState, Image, Linking, RefreshControl, ScrollView, View, useWindowDimensions } from 'react-native'
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons'
import {
  ActivityIndicator,
  Button,
  Divider,
  SegmentedButtons,
  TouchableRipple,
  Icon,
  IconButton,
  List,
  PaperProvider,
  Snackbar,
  Switch,
  Text,
  TextInput
} from 'react-native-paper'
import { randomUUID } from 'expo-crypto'
import {
  allowReminders,
  cancelReminder,
  deviceStore,
  exportFile,
  importFile,
  listenForRating,
  remindersSupported,
  scheduleReminder
} from './device'
import { CityForm, GarmentForm, OutfitForm, PlanForm, localDate, parseLocal, planSummary } from './forms'
import { Chip, HoldToDepart, ItemTile, Look, Panel, Reveal, Sheet, Timeline, WeatherHero, layout } from './ui'
import { ClockField } from './clock'
import { appearances, motion, radius, space, weatherTheme, type Appearance } from './theme'
import { confirmTouch, usePreferences } from './preferences'
import { useJournal } from './useJournal'
import { useDevicePlace } from './useDevicePlace'
import { useReleaseUpdate } from './useReleaseUpdate'
import { getWeather, placeKey, readingForWindow } from './weather'
import { recommend, wornAt } from './advice'
import {
  activityNames,
  catalogue,
  comfortNames,
  hour,
  minute,
  rome,
  outdoorFits,
  outdoorSchedule,
  parseJournal,
  slotNames,
  time,
  weatherLabel,
  type Activity,
  type Comfort,
  type Garment,
  type Outfit,
  type Outing,
  type OutdoorSchedule,
  type Phase,
  type Place,
  type Plan,
  type PlanPreset,
  type Rating,
  type Weather
} from './model'

function presetDuration(duration: number) {
  const total = Math.round(duration)
  const hours = Math.floor(total / 60)
  const remaining = total % 60
  if (!hours) return `${total} min`
  if (remaining) return `${hours}h ${remaining} min`
  return hours === 1 ? '1 ora' : `${hours} ore`
}

type Dialog =
  | 'city'
  | 'settings'
  | 'plan'
  | 'presets'
  | 'outfit'
  | 'history'
  | 'why'
  | 'return'
  | 'change'
  | 'extend'
  | 'garment'
  | 'garmentDelete'
  | 'delete'
  | 'import'
  | 'mixed'
  | 'correctPlan'
  | 'correctOutfit'
  | 'reminderPrompt'
  | 'update'
const tabs = [
  { key: 'today', title: 'Oggi', focusedIcon: 'weather-partly-cloudy' },
  { key: 'history', title: 'Storico', focusedIcon: 'history' },
  { key: 'closet', title: 'Armadio', focusedIcon: 'hanger' }
]
const activityIcons: Record<Activity, string> = {
  walking: 'walk',
  still: 'seat-outline',
  sport: 'run',
  inside: 'home-outline'
}
const comfortIcons: Record<Comfort, string> = { cold: 'snowflake', good: 'emoticon-happy-outline', hot: 'fire' }
const emptyOutfit: Outfit = { worn: [], packed: [] }
const cacheDuration = 30 * minute

function useForecast(place: Place, enabled: boolean) {
  const key = placeKey(place)
  const [record, setRecord] = useState<{ key: string; weather: Weather }>()
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const force = useRef(false)
  const reload = useCallback((ignoreCache = true) => {
    force.current = ignoreCache
    setRefresh((n) => n + 1)
  }, [])
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const ignoreCache = force.current
    force.current = false
    const cacheKey = `drzl.weather.${key}`
    setLoading(true)
    setFailed(false)
    void (async () => {
      try {
        const raw = await deviceStore.getItem(cacheKey).catch(() => null)
        const cached = raw ? (JSON.parse(raw) as Weather) : undefined
        if (controller.signal.aborted) return
        if (cached) setRecord({ key, weather: cached })
        if (!ignoreCache && cached && Date.now() - cached.fetched < cacheDuration) return
        const weather = await getWeather(place, 0, controller.signal)
        if (controller.signal.aborted) return
        setRecord({ key, weather })
        void deviceStore.setItem(cacheKey, JSON.stringify(weather)).catch(() => {})
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    })()
    return () => controller.abort()
    // The rounded coordinates are the cache key and all the API uses.
  }, [key, refresh, enabled])
  return { weather: record?.key === key ? record.weather : undefined, loading, failed, reload }
}

function AppContent() {
  const insets = useSafeAreaInsets()
  const { journal, ready, edit, storageError } = useJournal()
  const { available: releaseUpdate, offer: offerUpdate, markPrompted } = useReleaseUpdate()
  const { weather, loading, failed, reload } = useForecast(journal.place, ready)
  const { width } = useWindowDimensions()
  const [tab, setTab] = useState(0)
  const [dialog, setDialog] = useState<Dialog>()
  useEffect(() => {
    if (offerUpdate && releaseUpdate && !dialog) {
      markPrompted()
      setDialog('update')
    }
  }, [offerUpdate, releaseUpdate, dialog])
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(Date.now)
  const [startTime, setStart] = useState<number>()
  const [duration, setDuration] = useState(120)
  const [activity, setActivity] = useState<Activity>('walking')
  const [trip, setTrip] = useState(0)
  const [outdoor, setOutdoor] = useState<OutdoorSchedule>()
  const [stopAt, setStopAt] = useState<number>()
  const [editing, setEditing] = useState<Garment>()
  const [selectedId, setSelectedId] = useState<string>()
  const [filter, setFilter] = useState<Garment['slot']>('base')
  const [pastPlan, setPastPlan] = useState<Plan>()
  const [laterPlan, setLaterPlan] = useState<Plan>()
  const [imported, setImported] = useState<typeof journal>()
  const [showPlan, setShowPlan] = useState(false)
  const automaticLocation = (journal.locationMode ?? (journal.place.name === rome.name && placeKey(journal.place) === placeKey(rome)
    ? 'automatic' : 'manual')) === 'automatic'
  const updateDevicePlace = useCallback((place: Place) => {
    edit(j => ({ ...j, place, locationMode: 'automatic' }))
  }, [edit])
  const devicePlace = useDevicePlace(ready && automaticLocation && !showPlan, updateDevicePlace)
  const [useSavedLook, setUseSavedLook] = useState(false)
  const [planningOpen, setPlanningOpen] = useState(false)
  const [planningHeight, setPlanningHeight] = useState(0)
  const planningProgress = useRef(new Animated.Value(0)).current
  const togglePlanning = () => setPlanningOpen((open) => !open)
  const [draftRating, setDraftRating] = useState<Rating>()
  const [layerAfterRating, setLayerAfterRating] = useState<Rating>()
  const [presetName, setPresetName] = useState('')
  const [firstSensation, setFirstSensation] = useState<Comfort>('hot')
  const [lastSensation, setLastSensation] = useState<Comfort>('cold')
  const [heroHeight, setHeroHeight] = useState(0)
  const [headerSummary, setHeaderSummary] = useState(false)
  const attempts = useRef(new Map<string, number>())
  const lastReminder = useRef<string | undefined>(undefined)
  const { appearance, chooseAppearance, dark, loaded, reduced } = usePreferences()
  useEffect(() => {
    if (!ready) return
    setDuration(journal.homePlan?.duration ?? 120)
    setActivity(journal.homePlan?.activity ?? 'walking')
    setTrip(journal.homePlan?.trip ?? 0)
    setOutdoor(journal.homePlan?.outdoor)
  }, [ready, journal.homePlan])
  function rememberHomePlan(
    nextDuration: number,
    nextActivity: Activity,
    route: Pick<Plan, 'trip' | 'outdoor'> = { trip, outdoor },
    presetId: string | null | undefined = journal.homePlan?.presetId
  ) {
    setDuration(nextDuration)
    setActivity(nextActivity)
    setTrip(route.trip)
    setOutdoor(route.outdoor)
    edit((j) => ({
      ...j,
      homePlan: { duration: nextDuration, activity: nextActivity, trip: route.trip, outdoor: route.outdoor, presetId: presetId ?? undefined }
    }))
  }
  useEffect(() => {
    const target = planningOpen ? planningHeight : 0
    if (reduced) {
      planningProgress.setValue(target)
      return
    }
    const animation = Animated.timing(planningProgress, {
      toValue: target,
      duration: motion.expand,
      useNativeDriver: false
    })
    animation.start()
    return () => animation.stop()
  }, [planningOpen, planningHeight, reduced, planningProgress])
  const theme = useMemo(
    () => weatherTheme(weather?.current, dark, loaded, reduced),
    [weather?.current, dark, loaded, reduced]
  )
  const { colors } = theme
  const currentPlace = useMemo(
    () => ({ ...journal.place, timezone: weather?.timezone ?? journal.place.timezone }),
    [journal.place, weather]
  )
  const start = startTime ?? now
  const end = start + duration * minute
  const presets = journal.presets ?? []
  const appliedPreset = presets.find(preset => preset.id === journal.homePlan?.presetId)
  const active = journal.outings.find((o) => o.status === 'active')
  const planned = journal.outings.find((o) => o.status === 'planned')
  const selected = journal.outings.find((o) => o.id === selectedId)
  const last = journal.outings.find((o) => o.status === 'done')
  const garments = useMemo(
    () =>
      [...catalogue, ...journal.custom].filter(
        (g) => !journal.hidden.includes(g.id) && !journal.removed?.includes(g.id)
      ),
    [journal.custom, journal.hidden, journal.removed]
  )
  const lastAvailableOutfit = useMemo(() => {
    if (!last) return undefined
    const available = new Set(garments.map((g) => g.id))
    return {
      worn: last.outfit.worn.filter((g) => available.has(g.id)),
      packed: last.outfit.packed.filter((g) => available.has(g.id))
    }
  }, [last, garments])
  const plan = useMemo<Plan>(
    () => ({ place: currentPlace, start, end, activity, trip, outdoor, stopAt }),
    [currentPlace, start, end, activity, trip, outdoor, stopAt]
  )
  const route = outdoorSchedule(trip, outdoor)
  const future = start > now + minute
  const hours = useMemo(() => weather?.hours ?? [], [weather])
  const advice = useMemo(
    () =>
      !active
        ? recommend(plan, readingForWindow(hours, start, end), garments, journal.outings, journal.sensitivity)
        : undefined,
    [active, plan, hours, start, end, garments, journal.outings, journal.sensitivity]
  )
  const activeWeather = useForecast(
    active?.plan.place ?? journal.place,
    ready && !!active && placeKey(active.plan.place) !== placeKey(journal.place)
  )
  const activeHours =
    active && placeKey(active.plan.place) === placeKey(journal.place) ? hours : (activeWeather.weather?.hours ?? [])
  const remainingAdvice = useMemo(() => {
    if (!active || now >= active.plan.end || active.plan.activity === 'inside') return undefined
    const worn = wornAt(active.outfit, active.changes, now)
    const all = [...active.outfit.worn, ...active.outfit.packed, ...active.changes.map((c) => c.item)]
    const available = [...new Map(all.map((g) => [g.id, g])).values()]
    const remaining = {
      ...active.plan,
      start: now,
      activity: active.plan.stopAt && active.plan.stopAt < now ? ('still' as const) : active.plan.activity
    }
    return recommend(
      remaining,
      readingForWindow(activeHours, now, remaining.end),
      available,
      journal.outings,
      journal.sensitivity,
      { worn, packed: available.filter((g) => !worn.some((item) => item.id === g.id)) }
    )
  }, [active, activeHours, now, journal.outings, journal.sensitivity])

  const patchOuting = useCallback(
    (id: string, fn: (value: Outing) => Outing) => {
      edit((j) => ({ ...j, outings: j.outings.map((o) => (o.id === id ? fn(o) : o)) }))
    },
    [edit]
  )
  const close = () => {
    setDialog(undefined)
    setDraftRating(undefined)
    setLayerAfterRating(undefined)
    setPresetName('')
    setPastPlan(undefined)
    setLaterPlan(undefined)
    setUseSavedLook(false)
  }

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), minute)
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(Date.now())
        reload(false)
        activeWeather.reload(false)
      }
    })
    return () => {
      clearInterval(timer)
      sub.remove()
    }
  }, [reload, activeWeather.reload])

  useEffect(() => {
    if (!ready) return
    const id = active?.id
    const previous = lastReminder.current
    lastReminder.current = journal.reminders ? id : undefined
    if (previous && (previous !== id || !journal.reminders)) void cancelReminder(previous).catch(() => {})
    if (journal.reminders && id && active) {
      void scheduleReminder(id, active.plan.end).catch(() => setMessage('Impossibile programmare il promemoria.'))
    }
  }, [ready, active?.id, active?.plan.end, journal.reminders])

  useEffect(() => {
    if (!ready) return
    return listenForRating((id, action) => {
      if (active?.id !== id) return
      if (action === 'cold' || action === 'good' || action === 'hot') {
        patchOuting(id, (o) => ({
          ...o,
          status: 'done',
          actualEnd: Math.max(o.plan.start + minute, Math.min(Date.now(), o.plan.end)),
          ratings: [...o.ratings.filter((r) => r.at !== undefined), { phase: 'all', comfort: action }]
        }))
        setSelectedId(id)
        setDraftRating({ phase: 'all', comfort: action })
        setDialog('return')
        setMessage('Valutazione salvata')
      } else {
        setTab(0)
        setDialog(undefined)
      }
    })
  }, [ready, active?.id, patchOuting])

  useEffect(() => {
    if (!ready) return
    const candidate = journal.outings.find(
      (o) => o.status === 'done' && !o.recentChecked && (attempts.current.get(o.id) ?? 0) <= now - 30 * minute
    )
    if (!candidate) return
    const finish = candidate.actualEnd ?? candidate.plan.end
    if (now < finish + hour) return
    const days = Math.ceil((now - candidate.plan.start) / (24 * hour)) + 1
    if (days > 7) {
      patchOuting(candidate.id, (o) => ({ ...o, recentChecked: true }))
      return
    }
    attempts.current.set(candidate.id, now)
    void getWeather(candidate.plan.place, days).then(
      (w) =>
        patchOuting(candidate.id, (o) => ({
          ...o,
          recent: readingForWindow(w.hours, o.plan.start, o.actualEnd ?? o.plan.end),
          recentChecked: true
        })),
      () => {}
    )
  }, [journal.outings, ready, now, patchOuting])

  function choosePlace(place: Place) {
    devicePlace.cancel()
    setShowPlan(false)
    edit((j) => ({ ...j, place, locationMode: 'manual' }))
    close()
  }
  function setPlan(value: Plan) {
    setStart(value.start)
    rememberHomePlan((value.end - value.start) / minute, value.activity, value)
    setStopAt(value.stopAt)
    setPlanningOpen(false)
    close()
  }
  function selectDuration(nextDuration: number) {
    if (activity === 'inside' && !outdoorFits(outdoorSchedule(trip, outdoor), nextDuration)) {
      setLaterPlan({ ...plan, end: start + nextDuration * minute })
      setDialog('plan')
      return
    }
    rememberHomePlan(nextDuration, activity)
    setStopAt(undefined)
  }
  function savePreset() {
    const name = presetName.trim()
    if (!name) return
    const preset: PlanPreset = {
      id: randomUUID(), name, duration, activity, trip, outdoor,
      stopAfter: stopAt && stopAt > start && stopAt < end ? (stopAt - start) / minute : undefined
    }
    edit(j => ({
      ...j,
      presets: [...(j.presets ?? []), preset],
      homePlan: { duration, activity, trip, outdoor, presetId: preset.id }
    }))
    setPresetName('')
  }
  function applyPreset(preset: PlanPreset) {
    const at = Date.now()
    const departure = startTime ?? at
    setNow(at)
    setShowPlan(false)
    rememberHomePlan(preset.duration, preset.activity, { trip: preset.trip ?? 0, outdoor: preset.outdoor }, preset.id)
    setStopAt(preset.stopAfter === undefined ? undefined : departure + preset.stopAfter * minute)
    close()
  }
  function begin(outfit: Outfit, backfill = pastPlan, fromSaved?: Outing) {
    const at = Date.now()
    const value = backfill ?? (future ? plan : {
      ...plan, start: at, end: at + duration * minute,
      stopAt: plan.stopAt && plan.stopAt > start && plan.stopAt < end ? at + plan.stopAt - start : undefined
    })
    const isPlanned = !backfill && future
    const firstDeparture =
      !backfill &&
      !isPlanned &&
      !journal.reminderPromptSeen &&
      !journal.outings.some((o) => o.status === 'active' || o.status === 'done')
    const showReminderPrompt = firstDeparture && remindersSupported && !journal.reminders
    confirmTouch()
    const saved: Outing = {
      id: fromSaved?.id ?? randomUUID(),
      plan: value,
      status: backfill ? 'done' : isPlanned ? 'planned' : 'active',
      actualEnd: backfill?.end,
      outfit,
      changes: [],
      ratings: [],
      forecast: readingForWindow(hours, value.start, value.end),
      advice: backfill ? undefined : advice
    }
    edit((j) => ({
      ...j,
      reminderPromptSeen: firstDeparture ? true : j.reminderPromptSeen,
      outings: [saved, ...j.outings.filter((o) => o.id !== fromSaved?.id && !(isPlanned && o.status === 'planned'))]
    }))
    close()
    setNow(at)
    setPlanningOpen(false)
    setShowPlan(false)
    if (backfill) {
      setSelectedId(saved.id)
      setDialog('history')
    } else {
      setTab(0)
      setMessage(isPlanned ? 'Piano salvato' : '')
      if (showReminderPrompt) setDialog('reminderPrompt')
    }
  }

  function finish(rating?: Rating, paired?: Rating[]) {
    if (!active) return
    confirmTouch()
    const left = Date.now()
    patchOuting(active.id, (o) => ({
      ...o,
      status: 'done',
      actualEnd: Math.max(o.plan.start + minute, left),
      ratings: paired
        ? [...o.ratings.filter((r) => r.at !== undefined), ...paired]
        : rating
          ? [...o.ratings.filter((r) => r.at !== undefined), rating]
          : o.ratings
    }))
    setSelectedId(active.id)
    if (rating) {
      setDraftRating(rating)
      setDialog('return')
    } else {
      setDraftRating(undefined)
      setDialog('history')
    }
    setStart(undefined)
    setMessage(rating || paired ? 'Valutazione salvata' : 'Uscita salvata')
  }
  function adjustRating(rating: Rating) {
    if (!selected) return
    patchOuting(selected.id, (o) => ({ ...o, ratings: [...o.ratings.filter((r) => r.at !== undefined), rating] }))
    setDraftRating(rating)
  }
  async function toggleReminders(value: boolean) {
    try {
      if (value && !(await allowReminders())) {
        setMessage('Abilita le notifiche nelle impostazioni del telefono.')
        return
      }
      edit((j) => ({ ...j, reminders: value }))
    } catch {
      setMessage('Promemoria non disponibili su questo dispositivo.')
    }
  }
  function viewOuting(id: string) {
    setSelectedId(id)
    setDialog('history')
  }
  const isWide = width >= 820
  const displayHours = hours
    .filter((h) => h.at >= Math.floor((active?.plan.start ?? start) / hour) * hour)
    .slice(0, Math.min(24, Math.max(8, Math.ceil(duration / 60) + 1)))
  const recent = weather && Date.now() - weather.fetched > cacheDuration
  const persistedHeader = { maxWidth: 1050, width: '100%' as const, alignSelf: 'center' as const }

  const ratingButtons = (action: (comfort: Comfort) => void) => (
    <View style={layout.row}>
      {(Object.keys(comfortNames) as Comfort[]).map((comfort) => (
        <TouchableRipple
          key={comfort}
          accessibilityRole='button'
          accessibilityLabel={comfortNames[comfort]}
          onPress={() => action(comfort)}
          borderless
          style={{
            flex: 1,
            backgroundColor: comfort === 'good' ? colors.tertiaryContainer : colors.surfaceContainer,
            borderRadius: radius.lg
          }}
        >
          <View style={{ alignItems: 'center', paddingVertical: space.md, gap: space.xs }}>
            <Icon
              size={28}
              source={comfortIcons[comfort]}
              color={comfort === 'cold' ? colors.primary : comfort === 'good' ? colors.success : colors.warning}
            />
            <Text variant='labelLarge'>{comfortNames[comfort]}</Text>
          </View>
        </TouchableRipple>
      ))}
    </View>
  )

  const weatherColumn = (
    <View style={[layout.column, { flex: isWide ? 0.9 : undefined }]}>
      <View onLayout={(event) => setHeroHeight(Math.round(event.nativeEvent.layout.height))}>
        <WeatherHero
          place={currentPlace}
          current={weather?.current}
          loading={loading}
          onPlace={() => setDialog('city')}
          updated={recent ? `Agg. ${time(weather.fetched, currentPlace.timezone)}` : undefined}
        />
      </View>
      {automaticLocation && !!devicePlace.locationError && !showPlan && <Button compact icon='map-marker-outline' onPress={() => setDialog('city')}>
        Posizione non disponibile · Cambia città
      </Button>}
      {failed && (
        <Panel>
          <Text>
            {weather
              ? 'Connessione assente o servizio non disponibile. Mostro gli ultimi dati salvati.'
              : 'Il meteo è temporaneamente irraggiungibile.'}
          </Text>
          <Button icon='refresh' onPress={() => reload()}>
            Riprova
          </Button>
        </Panel>
      )}
      {isWide && <Timeline hours={displayHours} timezone={currentPlace.timezone} />}
    </View>
  )

  const planPanel = (
    <View style={{ backgroundColor: colors.surfaceContainer, borderRadius: radius.lg, overflow: 'hidden' }}>
      {!planningOpen ? (
        <TouchableRipple
          accessibilityRole='button'
          accessibilityLabel='Modifica orari e attività'
          accessibilityState={{ expanded: false }}
          onPress={togglePlanning}
          borderless
        >
          <View style={[layout.between, { padding: space.lg }]}>
            <Icon source='clock-outline' size={20} color={colors.primary} />
            <View style={[layout.grow, layout.row, { gap: space.xs }]}>
              <Text variant='labelLarge' style={{ flexShrink: 1 }}>
                {future ? planSummary(plan) : `Ora – ${time(end, currentPlace.timezone)}`}
              </Text>
              {appliedPreset && (
                <View style={[layout.grow, { flexDirection: 'row', alignItems: 'center', minWidth: space.lg }]}>
                  <Text variant='labelLarge'>(</Text>
                  <Text variant='labelLarge' style={{ flexShrink: 1, minWidth: 0 }}
                    numberOfLines={1} ellipsizeMode='tail'>
                    {appliedPreset.name}
                  </Text>
                  <Text variant='labelLarge'>)</Text>
                </View>
              )}
            </View>
            <Icon source={activityIcons[activity]} size={20} color={colors.primary} />
            <Text variant='labelLarge'>{activityNames[activity]}</Text>
            <Icon source='chevron-down' size={20} color={colors.onSurfaceVariant} />
          </View>
        </TouchableRipple>
      ) : (
        <View style={[layout.between, { paddingHorizontal: space.lg, paddingTop: space.lg }]}>
          <TouchableRipple
            accessibilityRole='button'
            accessibilityLabel='Comprimi piano'
            accessibilityState={{ expanded: true }}
            onPress={togglePlanning}
            style={{ ...layout.grow, minHeight: space.touch, justifyContent: 'center', borderRadius: radius.md }}
          >
            <Text variant='titleLarge' style={layout.title} numberOfLines={1} ellipsizeMode='tail'>
              {appliedPreset?.name ?? 'La tua uscita'}
            </Text>
          </TouchableRipple>
          <View style={layout.row}>
            <IconButton icon='tune-variant' accessibilityLabel='Orari e attività' onPress={() => setDialog('plan')} />
            <IconButton
              icon='chevron-up'
              accessibilityLabel='Comprimi piano'
              accessibilityState={{ expanded: true }}
              onPress={togglePlanning}
            />
          </View>
        </View>
      )}
      <Animated.View
        style={{ height: planningProgress, overflow: 'hidden' }}
        pointerEvents={planningOpen ? 'auto' : 'none'}
        accessibilityElementsHidden={!planningOpen}
        importantForAccessibility={planningOpen ? 'auto' : 'no-hide-descendants'}
      >
        <View
          onLayout={(event) => setPlanningHeight(Math.ceil(event.nativeEvent.layout.height))}
          style={[layout.section, { position: 'absolute', top: 0, left: 0, right: 0, padding: space.lg }]}
        >
          <Button mode='contained-tonal' icon='bookmark-outline' onPress={() => setDialog('presets')}>
            Presets
          </Button>
          <View style={layout.between}>
            <Text variant='labelLarge'>Partenza</Text>
            <Text variant='labelMedium'>{future ? planSummary(plan) : 'Adesso'}</Text>
          </View>
          <View style={layout.wrap}>
            <Chip
              selected={startTime === undefined}
              onPress={() => {
                setNow(Date.now())
                setStart(undefined)
                setStopAt(undefined)
              }}
            >
              Adesso
            </Chip>
            <Chip
              selected={future}
              icon='calendar-clock-outline'
              onPress={() => {
                if (!future)
                  setLaterPlan({ ...plan, start: now + hour, end: now + hour + duration * minute, stopAt: undefined })
                setDialog('plan')
              }}
            >
              Più tardi
            </Chip>
          </View>
          <Text variant='labelLarge'>Quanto starai fuori?</Text>
          <SegmentedButtons
            value={String(duration)}
            onValueChange={(value) => selectDuration(Number(value))}
            buttons={[30, 60, 120, 240].map((n) => ({ value: String(n), label: n === 30 ? '30 min' : n / 60 + ' h' }))}
          />
          <ClockField
            variant='action'
            mode='time'
            selected={![30, 60, 120, 240].includes(duration)}
            value={localDate(end, currentPlace.timezone)}
            onChange={(next) => {
              const picked = parseLocal(next, currentPlace.timezone)
              if (!Number.isFinite(picked)) return
              let target = picked
              while (target <= start) target += 24 * hour
              if (target - start > 48 * hour) {
                setMessage('L’uscita può durare fino a 48 ore.')
                return
              }
              selectDuration((target - start) / minute)
            }}
            label={
              ![30, 60, 120, 240].includes(duration)
                ? `Fino a ${time(end, currentPlace.timezone)}`
                : 'Scegli orario di rientro'
            }
          />
          <Text variant='labelLarge'>Cosa farai?</Text>
          <View style={layout.wrap}>
            {(Object.keys(activityNames) as Activity[]).map((key) => (
              <Chip
                key={key}
                icon={activityIcons[key]}
                selected={activity === key}
                onPress={() => {
                  if (key === 'inside' && activity !== 'inside') {
                    setLaterPlan({ ...plan, activity: key, stopAt: undefined })
                    setDialog('plan')
                    return
                  }
                  rememberHomePlan(duration, key)
                  setStopAt(undefined)
                }}
              >
                {activityNames[key]}
              </Chip>
            ))}
          </View>
          {activity === 'inside' && (
            <View style={layout.section}>
              <Text variant='bodySmall'>
                {['Andata ' + route.outbound + ' min', 'Ritorno ' + route.inbound + ' min',
                  ...(route.intervals.length ? [route.intervals.length + ' in mezzo'] : [])].join(' · ')}
              </Text>
              <Button compact icon='clock-outline' onPress={() => setDialog('plan')}>Orari all’aperto</Button>
            </View>
          )}
          {stopAt !== undefined && activity !== 'inside' && (
            <Text variant='bodySmall'>Sosta dalle {time(stopAt, currentPlace.timezone)}</Text>
          )}
        </View>
      </Animated.View>
    </View>
  )

  const suggestionPanel = (
    <Panel>
      <View style={layout.between}>
        <Text variant='titleLarge' style={layout.title}>
          Come vestirti
        </Text>
        {advice && (
          <Button
            compact
            icon='pencil-outline'
            onPress={() => {
              setSelectedId(undefined)
              setDialog('outfit')
            }}
          >
            Modifica
          </Button>
        )}
      </View>
      {advice?.outfit.worn.length ? (
        <>
          <Look
            items={advice.outfit.worn}
            onPress={() => {
              setSelectedId(undefined)
              setDialog('outfit')
            }}
          />
          {advice.outfit.packed.length > 0 && (
            <View style={layout.row}>
              <Icon source='bag-personal-outline' color={colors.secondary} size={20} />
              <Text style={layout.grow} variant='bodyMedium'>
                Porta con te · {advice.outfit.packed.map((g) => g.name).join(', ')}
              </Text>
            </View>
          )}
          <TouchableRipple
            onPress={() => setDialog('why')}
            accessibilityLabel='Perché questo consiglio'
            accessibilityRole='button'
            borderless
            style={{ borderRadius: radius.lg, backgroundColor: colors.tertiaryContainer }}
          >
            <View style={layout.note}>
              <Icon source='lightbulb-on-outline' size={22} color={colors.tertiary} />
              <View style={[layout.grow, { gap: space.xs }]}>
                <Text variant='bodyMedium' style={{ color: colors.onTertiaryContainer }}>
                  {advice.reason}
                </Text>
                <Text variant='bodySmall' style={{ color: colors.onTertiaryContainer }}>
                  {advice.personalReason ?? 'Consiglio basato sul meteo'}
                </Text>
              </View>
              <Icon source='chevron-right' size={20} color={colors.tertiary} />
            </View>
          </TouchableRipple>
          {isWide &&
            (future ? (
              <Button
                mode='contained'
                icon='calendar-check-outline'
                contentStyle={layout.action}
                onPress={() => begin(advice.outfit, undefined, showPlan ? planned : undefined)}
              >
                Salva piano
              </Button>
            ) : (
              <HoldToDepart onShortPress={() => setMessage('Tieni premuto per partire.')}
                onConfirm={() => begin(advice.outfit, undefined, showPlan ? planned : undefined)} />
            ))}
        </>
      ) : (
        <>
          <Text variant='bodyMedium'>
            {loading
              ? 'Sto verificando il meteo per tutta l’uscita.'
              : 'Consiglio non disponibile per questo intervallo. Puoi registrare comunque i tuoi vestiti.'}
          </Text>
          <Button mode='contained' icon='plus' onPress={() => setDialog('outfit')}>
            Scegli i vestiti
          </Button>
        </>
      )}
    </Panel>
  )

  const activePanel = active && (
    <Panel>
      <View style={layout.between}>
        <Text variant='titleLarge' style={layout.title}>
          Sei fuori
        </Text>
        <Icon size={25} color={colors.primary} source='walk' />
      </View>
      <Text>
        {active.plan.place.name} · Rientro previsto {time(active.plan.end, active.plan.place.timezone)}
      </Text>
      {!!active.ratings.length && (
        <Text variant='bodySmall'>
          Ultimo voto · {comfortNames[active.ratings[active.ratings.length - 1]!.comfort]}
        </Text>
      )}
      {now < active.plan.end && (
        <>
          <Text variant='labelLarge'>Come va adesso?</Text>
          {ratingButtons((comfort) => {
            const rating: Rating = { comfort, at: Date.now(), phase: 'all' }
            patchOuting(active.id, (o) => ({
              ...o,
              ratings: [...o.ratings, rating]
            }))
            setLayerAfterRating(rating)
            setDialog('change')
          })}
        </>
      )}
      <View style={layout.wrap}>
        <Button onPress={() => setDialog('change')}>Cambia strato</Button>
        <Button onPress={() => setDialog('extend')}>{active.plan.activity === 'inside' ? 'Rientro e tragitti' : 'Prolunga'}</Button>
      </View>
      <Button
        mode='contained'
        icon='home-outline'
        contentStyle={layout.action}
        onPress={() => {
          setDraftRating(undefined)
          setDialog('return')
        }}
      >
        Sono rientrato
      </Button>
      <Button
        compact
        textColor={colors.error}
        onPress={() => {
          setSelectedId(active.id)
          setDialog('delete')
        }}
      >
        Annulla uscita
      </Button>
      <Text variant='labelLarge'>Vestiti indossati</Text>
      <Look items={wornAt(active.outfit, active.changes, now)} onPress={() => setDialog('change')} />
      {remainingAdvice?.changes.length ? <Text>{remainingAdvice.reason}</Text> : null}
    </Panel>
  )

  const savedPanel = !active && planned && (
    <Panel>
      <Text variant='titleMedium' style={layout.title}>
        Uscita programmata
      </Text>
      <Text>
        {planned.plan.place.name} · {planSummary(planned.plan)}
      </Text>
      <Text>{planned.outfit.worn.map((g) => g.name).join(', ')}</Text>
      <View style={layout.wrap}>
        <Button
          mode='contained-tonal'
          icon='refresh'
          onPress={() => {
            devicePlace.cancel()
            edit((j) => ({ ...j, place: planned.plan.place, locationMode: j.locationMode ?? (automaticLocation ? 'automatic' : 'manual') }))
            setStart(undefined)
            rememberHomePlan((planned.plan.end - planned.plan.start) / minute, planned.plan.activity, planned.plan, null)
            setStopAt(planned.plan.stopAt ? Date.now() + planned.plan.stopAt - planned.plan.start : undefined)
            setShowPlan(true)
            reload()
          }}
        >
          Aggiorna per uscire ora
        </Button>
        {showPlan && (
          <Button
            onPress={() => {
              setUseSavedLook(true)
              setDialog('outfit')
            }}
          >
            Usa i vestiti salvati
          </Button>
        )}
        <IconButton
          icon='close'
          accessibilityLabel='Rimuovi piano'
          onPress={() => {
            setSelectedId(planned.id)
            setDialog('delete')
          }}
        />
      </View>
    </Panel>
  )

  const headerTop = insets.top + space.sm
  const headerHeight = 68
  const contentTop = headerTop + headerHeight + space.md
  const showAction = ready && !isWide && tab === 0 && !active && !!advice?.outfit.worn.length
  const summary = weather?.current ? weatherLabel(weather.current.code, weather.current.day).label : ''
  const showSummary = !!weather?.current && (tab !== 0 || headerSummary)
  return (
    <PaperProvider
      theme={theme}
      settings={{
        icon: (props) => <MaterialIcon {...props} name={props.name as keyof typeof MaterialIcon.glyphMap} />
      }}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['left', 'right']}>
        <View
          pointerEvents='box-none'
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            paddingTop: headerTop,
            paddingHorizontal: space.xl,
            alignItems: 'center'
          }}
        >
          <View
            style={[
              layout.between,
              {
                position: 'relative',
                width: '100%',
                maxWidth: 1050,
                minHeight: headerHeight,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                paddingLeft: space.md,
                paddingRight: space.xs,
                elevation: 4,
                shadowColor: '#000',
                shadowOpacity: 0.12,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 3 }
              }
            ]}
          >
            <View style={[layout.row, { flexShrink: 1 }]}>
              <Image source={require('../assets/logo.png')} style={layout.brand} accessible={false} />
              {!showSummary && (
                <Text variant='titleLarge' style={[layout.brandName, { fontFamily: loaded ? 'Righteous' : undefined }]}>
                  DRZL
                </Text>
              )}
            </View>
            {showSummary && (
              <View
                pointerEvents='none'
                style={{
                  position: 'absolute',
                  left: 56,
                  right: releaseUpdate ? 2 * space.touch + space.sm : 56,
                  top: 0,
                  bottom: 0,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <View style={[layout.row, { justifyContent: 'center' }]}>
                  <Text
                    variant='titleLarge'
                    style={[
                      layout.title,
                      { fontFamily: loaded ? 'Righteous' : undefined, fontSize: 28, lineHeight: 32 }
                    ]}
                  >
                    {Math.round(weather!.current!.temp)}°
                  </Text>
                  <Text
                    variant='titleMedium'
                    numberOfLines={1}
                    style={[
                      layout.title,
                      {
                        color: colors.onSurfaceVariant,
                        fontFamily: loaded ? 'DMBold' : undefined,
                        fontWeight: loaded ? 'normal' : '700'
                      }
                    ]}
                  >
                    {summary}
                  </Text>
                </View>
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {releaseUpdate && (
                <IconButton
                  icon='download-circle-outline'
                  iconColor={colors.success}
                  style={{ marginHorizontal: 0, width: space.touch, height: space.touch }}
                  accessibilityLabel={`Aggiornamento ${releaseUpdate.version} disponibile`}
                  onPress={() => setDialog('update')}
                />
              )}
              <IconButton
                icon='cog-outline'
                style={releaseUpdate ? { marginHorizontal: 0, width: space.touch, height: space.touch } : undefined}
                accessibilityLabel='Impostazioni'
                onPress={() => setDialog('settings')}
              />
            </View>
          </View>
        </View>
        {!ready ? (
          <View style={{ padding: 24, paddingTop: contentTop }}>
            {storageError ? (
              <Text>Impossibile aprire il diario locale. Riavvia l’app per riprovare.</Text>
            ) : (
              <ActivityIndicator />
            )}
          </View>
        ) : (
          <ScrollView
            key={tab}
            style={{ flex: 1 }}
            scrollEventThrottle={16}
            onScroll={(event) =>
              setHeaderSummary(tab === 0 && heroHeight > 0 && event.nativeEvent.contentOffset.y >= heroHeight * 0.45)
            }
            contentContainerStyle={[
              persistedHeader,
              layout.content,
              {
                paddingTop: contentTop + (tab === 0 ? 0 : space.xxl),
                paddingBottom: insets.bottom + space.sm + 64 + space.lg + (showAction ? 64 : 0)
              }
            ]}
            refreshControl={
              tab === 0 ? (
                <RefreshControl refreshing={loading} onRefresh={() => reload()} progressViewOffset={contentTop} />
              ) : undefined
            }
          >
            {storageError && <Text>Il salvataggio non è riuscito. Esporta il diario dalle impostazioni.</Text>}
            <Reveal>
              {tab === 0 && (
                <>
                  <View
                    style={{
                      flexDirection: isWide ? 'row' : 'column',
                      gap: space.lg,
                      alignItems: isWide ? 'flex-start' : 'stretch'
                    }}
                  >
                    {weatherColumn}
                    <View style={[layout.column, { flex: isWide ? 1 : undefined }]}>
                      {activePanel ?? (
                        <>
                          {savedPanel}
                          {planPanel}
                          {suggestionPanel}
                        </>
                      )}
                    </View>
                  </View>
                  {!isWide && <Timeline hours={displayHours} timezone={currentPlace.timezone} />}
                </>
              )}
              {tab === 1 && (
                <>
                  <View style={layout.between}>
                    <Text variant='headlineMedium' style={layout.title}>
                      Storico
                    </Text>
                    <Button
                      icon='plus'
                      onPress={() => {
                        setPastPlan({ ...plan, start: now - 2 * hour, end: now - minute, stopAt: undefined })
                        setDialog('plan')
                      }}
                    >
                      Aggiungi
                    </Button>
                  </View>
                  {!journal.outings.some((o) => o.status === 'done') && (
                    <View style={{ alignItems: 'center', paddingVertical: space.touch, gap: space.lg }}>
                      <View
                        style={{
                          borderRadius: radius.full,
                          padding: space.xxl,
                          backgroundColor: colors.tertiaryContainer
                        }}
                      >
                        <Icon source='notebook-edit-outline' size={48} color={colors.tertiary} />
                      </View>
                      <Text variant='titleLarge'>Il tuo diario</Text>
                      <Text
                        variant='bodyLarge'
                        style={{ textAlign: 'center', maxWidth: 300, color: colors.onSurfaceVariant }}
                      >
                        Qui ritroverai i vestiti che hai scelto e come ti sei sentito in ogni uscita.
                      </Text>
                    </View>
                  )}
                  {journal.outings
                    .filter((o) => o.status === 'done')
                    .sort((a, b) => b.plan.start - a.plan.start)
                    .map((o) => {
                      const comfort = o.ratings.at(-1)?.comfort
                      return (
                        <List.Item
                          key={o.id}
                          style={{
                            backgroundColor: colors.surfaceContainer,
                            borderRadius: radius.lg,
                            padding: space.sm
                          }}
                          title={`${o.plan.place.name} · ${activityNames[o.plan.activity]}`}
                          description={`${planSummary({ ...o.plan, end: o.actualEnd ?? o.plan.end })}\n${o.outfit.worn.map((g) => g.name).join(', ')}`}
                          descriptionNumberOfLines={3}
                          onPress={() => viewOuting(o.id)}
                          left={(props) => (
                            <List.Icon {...props} icon={comfort ? comfortIcons[comfort] : 'note-outline'} />
                          )}
                          right={(props) => <List.Icon {...props} icon='chevron-right' />}
                        />
                      )
                    })}
                </>
              )}
              {tab === 2 && (
                <>
                  <View style={layout.between}>
                    <Text variant='headlineMedium' style={layout.title}>
                      Armadio
                    </Text>
                    <Button
                      icon='plus'
                      mode='contained-tonal'
                      onPress={() => {
                        setEditing(undefined)
                        setDialog('garment')
                      }}
                    >
                      Aggiungi
                    </Button>
                  </View>
                  <View style={layout.wrap}>
                    {(Object.keys(slotNames) as Garment['slot'][]).map((slot) => (
                      <Chip key={slot} selected={filter === slot} onPress={() => setFilter(slot)}>
                        {slotNames[slot]}
                      </Chip>
                    ))}
                  </View>
                  <Panel>
                    {[...catalogue, ...journal.custom]
                      .filter((g) => g.slot === filter && !journal.removed?.includes(g.id))
                      .map((item) => {
                        const hidden = journal.hidden.includes(item.id)
                        return (
                          <View style={layout.between} key={item.id}>
                            <ItemTile
                              item={item}
                              onPress={() => {
                                setEditing(item)
                                setDialog('garment')
                              }}
                            />
                            <Switch
                              value={!hidden}
                              accessibilityLabel={`Disponibilità di ${item.name}`}
                              onValueChange={(available) =>
                                edit((j) => ({
                                  ...j,
                                  hidden: available ? j.hidden.filter((id) => id !== item.id) : [...j.hidden, item.id]
                                }))
                              }
                            />
                          </View>
                        )
                      })}
                  </Panel>
                  {!!journal.removed?.length && (
                    <Button
                      icon='restore'
                      onPress={() => {
                        edit((j) => ({ ...j, removed: [] }))
                        setMessage('Capi predefiniti ripristinati')
                      }}
                    >
                      Ripristina capi predefiniti eliminati
                    </Button>
                  )}
                </>
              )}
            </Reveal>
          </ScrollView>
        )}
        {ready && (
          <View
            pointerEvents='box-none'
            style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + space.sm, gap: space.sm }}
          >
            {showAction && (
              <View style={{ paddingHorizontal: space.xl }}>
                {future ? (
                  <Button
                    mode='contained'
                    icon='calendar-check-outline'
                    contentStyle={layout.action}
                    onPress={() => begin(advice!.outfit, undefined, showPlan ? planned : undefined)}
                  >
                    Salva piano
                  </Button>
                ) : (
                  <HoldToDepart onShortPress={() => setMessage('Tieni premuto per partire.')}
                    onConfirm={() => begin(advice!.outfit, undefined, showPlan ? planned : undefined)} />
                )}
              </View>
            )}
            <View style={{ paddingHorizontal: space.xl, alignItems: 'center' }}>
              <View
                style={[
                  layout.between,
                  {
                    width: '100%',
                    maxWidth: 420,
                    height: 64,
                    borderRadius: radius.full,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.outlineVariant,
                    paddingHorizontal: space.sm,
                    elevation: 5,
                    shadowColor: '#000',
                    shadowOpacity: 0.14,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 4 }
                  }
                ]}
              >
                {tabs.map((item, index) => {
                  const focused = tab === index
                  return (
                    <TouchableRipple
                      key={item.key}
                      borderless
                      accessibilityRole='tab'
                      accessibilityLabel={item.title}
                      accessibilityState={{ selected: focused }}
                      onPress={() => {
                        setMessage('')
                        setTab(index)
                        setHeaderSummary(false)
                      }}
                      style={{
                        flex: 1,
                        height: 52,
                        borderRadius: radius.full,
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <View
                        style={{
                          width: 56,
                          height: 36,
                          borderRadius: radius.full,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: focused ? colors.primaryContainer : 'transparent'
                        }}
                      >
                        <Icon
                          source={item.focusedIcon}
                          size={24}
                          color={focused ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                        />
                      </View>
                    </TouchableRipple>
                  )
                })}
              </View>
            </View>
          </View>
        )}
      </SafeAreaView>
      {dialog === 'city' && <CityForm close={close} choose={choosePlace} automatic={automaticLocation}
        locating={devicePlace.locating} locationError={devicePlace.locationError} useLocation={() => {
          setShowPlan(false)
          void devicePlace.locate('explicit')
        }} />}
      {dialog === 'plan' && (
        <PlanForm
          original={pastPlan ?? laterPlan ?? plan}
          close={close}
          past={!!pastPlan}
          save={(value) => {
            if (pastPlan) {
              setPastPlan(value)
              setDialog('outfit')
            } else setPlan(value)
          }}
        />
      )}
      {dialog === 'presets' && (
        <Sheet title='Preset uscita' close={close}>
          {presets.length > 0 && (
            <View>
              {presets.map((preset, index) => {
                const route = outdoorSchedule(preset.trip ?? 0, preset.outdoor)
                const summary = [activityNames[preset.activity], presetDuration(preset.duration)]
                if (preset.activity === 'inside') {
                  summary.push(`Andata ${presetDuration(route.outbound)} · Ritorno ${presetDuration(route.inbound)}`)
                  if (route.intervals.length) summary.push(`Momenti all’aperto: ${route.intervals.length}`)
                }
                return (
                  <View key={preset.id}>
                    {index > 0 && <Divider style={{ backgroundColor: colors.outlineVariant }} />}
                    <View style={layout.between}>
                      <List.Item
                        style={layout.grow}
                        title={preset.name}
                        description={summary.join(' · ')}
                        descriptionNumberOfLines={3}
                        onPress={() => applyPreset(preset)}
                      />
                      <IconButton icon='delete-outline' accessibilityLabel={`Elimina preset ${preset.name}`}
                        onPress={() => edit(j => ({
                          ...j,
                          presets: j.presets?.filter(p => p.id !== preset.id),
                          homePlan: j.homePlan?.presetId === preset.id
                            ? { ...j.homePlan, presetId: undefined }
                            : j.homePlan
                        }))} />
                    </View>
                  </View>
                )
              })}
            </View>
          )}
          <TextInput mode='outlined' label='Nome del preset' accessibilityLabel='Nome del preset'
            value={presetName} onChangeText={setPresetName} maxLength={60} />
          <Button mode='contained-tonal' icon='bookmark-plus-outline' disabled={!presetName.trim()} onPress={savePreset}>
            Salva il piano attuale come preset
          </Button>
        </Sheet>
      )}
      {dialog === 'extend' && active && (
        <PlanForm
          original={active.plan}
          close={close}
          extending
          save={(value) => {
            patchOuting(active.id, (o) => ({
              ...o,
              plan: value,
              forecast: readingForWindow(
                [...new Map([...activeHours, ...o.forecast].map((h) => [h.at, h])).values()].sort(
                  (a, b) => a.at - b.at
                ),
                value.start,
                value.end
              )
            }))
            reload(false)
            activeWeather.reload(false)
            close()
          }}
        />
      )}
      {dialog === 'correctPlan' && selected && (
        <PlanForm
          original={{ ...selected.plan, end: selected.actualEnd ?? selected.plan.end }}
          close={close}
          past
          save={(value) => {
            attempts.current.delete(selected.id)
            patchOuting(selected.id, (o) => ({
              ...o,
              plan: value,
              actualEnd: value.end,
              recentChecked: false,
              recent: undefined
            }))
            setDialog('history')
          }}
        />
      )}
      {dialog === 'outfit' && (
        <OutfitForm
          initial={
            useSavedLook && planned
              ? planned.outfit
              : pastPlan
                ? (lastAvailableOutfit ?? emptyOutfit)
                : (advice?.outfit ?? lastAvailableOutfit ?? emptyOutfit)
          }
          garments={garments}
          last={lastAvailableOutfit}
          close={close}
          label={pastPlan ? 'Registra uscita' : future ? 'Salva piano' : 'Esco'}
          save={(outfit) => begin(outfit, pastPlan, showPlan && !pastPlan ? planned : undefined)}
        />
      )}
      {dialog === 'correctOutfit' && selected && (
        <OutfitForm
          initial={selected.outfit}
          garments={garments}
          close={close}
          label='Aggiorna vestiti'
          save={(outfit) => {
            patchOuting(selected.id, (o) => ({ ...o, outfit, packedConfirmed: false }))
            setDialog('history')
          }}
        />
      )}
      {dialog === 'why' && advice && (
        <Sheet title='Perché questo consiglio' close={close}>
          <Text>{advice.reason}</Text>
          {advice.personalReason && <Text>{advice.personalReason}</Text>}
          {advice.changes.slice(0, 7).map((change, i) => (
            <Text key={i}>
              {time(change.at, currentPlace.timezone)} · {change.wear ? 'Metti' : 'Togli'}{' '}
              {change.item.name.toLowerCase()}
            </Text>
          ))}
          {advice.cases.length === 0 ? (
            <Text>Per ora uso il meteo e l’attività. Le uscite che valuti guideranno i prossimi consigli.</Text>
          ) : (
            advice.cases.map((id) => {
              const o = journal.outings.find((item) => item.id === id)
              return (
                o && (
                  <List.Item
                    key={id}
                    title={planSummary(o.plan)}
                    description={`${activityNames[o.plan.activity]} · ${o.ratings.map((r) => comfortNames[r.comfort]).join(', ')}`}
                    onPress={() => viewOuting(id)}
                  />
                )
              )
            })
          )}
        </Sheet>
      )}
      {dialog === 'change' && active && (
        <Sheet title={layerAfterRating ? 'Voto salvato. Cambi uno strato?' : 'Cambia uno strato'} close={close}>
          {[
            ...new Map(
              [...active.outfit.worn, ...active.outfit.packed, ...active.changes.map((c) => c.item)].map((g) => [
                g.id,
                g
              ])
            ).values()
          ].map((item) => {
            const worn = wornAt(active.outfit, active.changes, Date.now()).some((g) => g.id === item.id)
            return (
              <Button
                key={item.id}
                mode='contained-tonal'
                icon={worn ? 'minus' : 'plus'}
                onPress={() => {
                  const at = Math.max(Date.now(), (layerAfterRating?.at ?? 0) + 1)
                  setNow(at)
                  patchOuting(active.id, (o) => ({ ...o, changes: [...o.changes, { item, at, wear: !worn }] }))
                  close()
                  setMessage('Cambio strato salvato')
                }}
              >
                {worn ? 'Tolgo' : 'Metto'} {item.name.toLowerCase()}
              </Button>
            )
          })}
          {layerAfterRating && <Button onPress={close}>Nessun cambio</Button>}
        </Sheet>
      )}
      {dialog === 'return' && (
        <Sheet title={draftRating ? 'Valutazione salvata' : 'Com’è andata?'} close={close}>
          {!draftRating ? (
            <>
              {active?.ratings.length ? (
                <Button mode='contained-tonal' icon='check' onPress={() => finish()}>
                  Concludi con i voti registrati
                </Button>
              ) : null}
              {ratingButtons((comfort) => finish({ phase: 'all', comfort }))}
              <Button
                onPress={() => {
                  setSelectedId(active?.id)
                  setDialog('mixed')
                }}
              >
                È cambiato durante l’uscita
              </Button>
              {!active?.ratings.length && <Button onPress={() => finish()}>Valuto più tardi</Button>}
            </>
          ) : (
            selected && (
              <>
                {draftRating.comfort !== 'good' && (
                  <>
                    <Text variant='titleSmall'>Quando?</Text>
                    <View style={layout.wrap}>
                      {(
                        [
                          ['start', 'Inizio'],
                          ['middle', 'Metà'],
                          ['end', 'Ritorno'],
                          ['all', 'Sempre']
                        ] as [Phase, string][]
                      ).map(([phase, label]) => (
                        <Chip
                          key={phase}
                          selected={draftRating.phase === phase}
                          onPress={() => adjustRating({ ...draftRating, phase })}
                        >
                          {label}
                        </Chip>
                      ))}
                    </View>
                    <Text variant='titleSmall'>Dove o per quale motivo?</Text>
                    <View style={layout.wrap}>
                      {(
                        [
                          ['bust', 'Busto'],
                          ['legs', 'Gambe'],
                          ['feet', 'Piedi'],
                          ['wind', 'Vento'],
                          ['rain', 'Pioggia']
                        ] as const
                      ).map(([detail, label]) => (
                        <Chip
                          key={detail}
                          selected={draftRating.detail === detail}
                          onPress={() =>
                            adjustRating({ ...draftRating, detail: draftRating.detail === detail ? undefined : detail })
                          }
                        >
                          {label}
                        </Chip>
                      ))}
                    </View>
                  </>
                )}
                {!!selected.outfit.packed.length && !selected.packedConfirmed && (
                  <>
                    <Text variant='titleSmall'>Hai usato i capi di riserva?</Text>
                    <View style={layout.wrap}>
                      <Chip onPress={() => patchOuting(selected.id, (o) => ({ ...o, packedConfirmed: true }))}>
                        Tutto come registrato
                      </Chip>
                      {selected.outfit.packed
                        .filter((g) => !selected.changes.some((c) => c.item.id === g.id && c.wear))
                        .map((item) => (
                          <Chip
                            key={item.id}
                            onPress={() =>
                              patchOuting(selected.id, (o) => ({
                                ...o,
                                changes: [
                                  ...o.changes,
                                  { item, wear: true, at: (o.plan.start + (o.actualEnd ?? o.plan.end)) / 2 }
                                ]
                              }))
                            }
                          >
                            Ho messo {item.name.toLowerCase()} a metà
                          </Chip>
                        ))}
                    </View>
                  </>
                )}
                <Button mode='contained' onPress={close}>
                  Fatto
                </Button>
              </>
            )
          )}
        </Sheet>
      )}
      {dialog === 'mixed' && (
        <Sheet title='Quando è cambiato?' close={close}>
          <Text variant='labelLarge'>All’inizio</Text>
          <View style={layout.wrap}>
            {(Object.keys(comfortNames) as Comfort[]).map((comfort) => (
              <Chip key={comfort} selected={firstSensation === comfort} onPress={() => setFirstSensation(comfort)}>
                {comfortNames[comfort]}
              </Chip>
            ))}
          </View>
          <Text variant='labelLarge'>Al ritorno</Text>
          <View style={layout.wrap}>
            {(Object.keys(comfortNames) as Comfort[]).map((comfort) => (
              <Chip key={comfort} selected={lastSensation === comfort} onPress={() => setLastSensation(comfort)}>
                {comfortNames[comfort]}
              </Chip>
            ))}
          </View>
          <Button
            mode='contained'
            onPress={() => {
              const paired: Rating[] = [
                { phase: 'start', comfort: firstSensation },
                { phase: 'end', comfort: lastSensation }
              ]
              if (selected?.status === 'active') finish(undefined, paired)
              else if (selected) {
                patchOuting(selected.id, (o) => ({
                  ...o,
                  ratings: [...o.ratings.filter((r) => r.at !== undefined), ...paired]
                }))
                setDialog('history')
                setMessage('Valutazione salvata')
              }
            }}
          >
            Salva
          </Button>
        </Sheet>
      )}
      {dialog === 'history' && selected && (
        <Sheet title={selected.plan.place.name} close={close}>
          <Text>
            {planSummary({ ...selected.plan, end: selected.actualEnd ?? selected.plan.end })} ·{' '}
            {activityNames[selected.plan.activity]}
          </Text>
          <View style={layout.wrap}>
            <Button compact onPress={() => setDialog('correctPlan')}>
              Correggi orari
            </Button>
            <Button compact onPress={() => setDialog('correctOutfit')}>
              Correggi vestiti
            </Button>
          </View>
          <Text variant='labelLarge'>Indossavi alla partenza</Text>
          {selected.outfit.worn.map((item) => (
            <ItemTile key={item.id} item={item} />
          ))}
          {!!selected.outfit.packed.length && (
            <Text>Con te · {selected.outfit.packed.map((g) => g.name).join(', ')}</Text>
          )}
          {selected.changes.map((c, i) => (
            <View style={layout.between} key={i}>
              <Text>
                {time(c.at, selected.plan.place.timezone)} · {c.wear ? 'Hai messo' : 'Hai tolto'}{' '}
                {c.item.name.toLowerCase()}
              </Text>
              <IconButton
                icon='undo'
                accessibilityLabel='Annulla cambio registrato'
                onPress={() =>
                  patchOuting(selected.id, (o) => ({
                    ...o,
                    changes: o.changes.filter((_, n) => n !== i),
                    packedConfirmed: false
                  }))
                }
              />
            </View>
          ))}
          <Text variant='labelLarge'>Valutazioni</Text>
          {selected.ratings.map((r, i) => (
            <View style={layout.between} key={i}>
              <Text>
                {comfortNames[r.comfort]} ·{' '}
                {r.at
                  ? time(r.at, selected.plan.place.timezone)
                  : { start: 'Inizio', middle: 'Metà', end: 'Ritorno', all: 'Uscita' }[r.phase]}
              </Text>
              <IconButton
                icon='close'
                accessibilityLabel='Elimina valutazione'
                onPress={() =>
                  patchOuting(selected.id, (o) => ({ ...o, ratings: o.ratings.filter((_, n) => n !== i) }))
                }
              />
            </View>
          ))}
          {ratingButtons((comfort) => {
            adjustRating({ phase: 'all', comfort })
            setDialog('return')
          })}
          <Button onPress={() => setDialog('mixed')}>È cambiato durante l’uscita</Button>
          <View style={layout.wrap}>
            <Chip
              selected={selected.weatherCorrection === 'dry'}
              onPress={() =>
                patchOuting(selected.id, (o) => ({
                  ...o,
                  weatherCorrection: o.weatherCorrection === 'dry' ? undefined : 'dry'
                }))
              }
            >
              Non ha piovuto
            </Chip>
            <Chip
              selected={selected.weatherCorrection === 'wet'}
              onPress={() =>
                patchOuting(selected.id, (o) => ({
                  ...o,
                  weatherCorrection: o.weatherCorrection === 'wet' ? undefined : 'wet'
                }))
              }
            >
              Ha piovuto
            </Chip>
          </View>
          <Button textColor={colors.error} onPress={() => setDialog('delete')}>
            Elimina uscita
          </Button>
        </Sheet>
      )}
      {dialog === 'garment' && (
        <GarmentForm
          item={editing}
          close={close}
          onDelete={editing ? () => setDialog('garmentDelete') : undefined}
          save={(fields) => {
            const personal = editing && journal.custom.some((item) => item.id === editing.id)
            const garment = { ...fields, id: personal && editing ? editing.id : randomUUID() }
            edit((j) => ({ ...j, custom: [...j.custom.filter((item) => item.id !== garment.id), garment] }))
            setFilter(garment.slot)
            close()
            setMessage('Capo salvato')
          }}
        />
      )}
      {dialog === 'garmentDelete' && editing && (
        <Sheet title={`Eliminare ${editing.name}?`} close={close}>
          <Text>
            Il capo sparirà dall’armadio e dai consigli futuri. Le uscite già salvate conserveranno il capo e le
            valutazioni.
          </Text>
          <Button mode='outlined' onPress={() => setDialog('garment')}>
            Annulla
          </Button>
          <Button
            mode='contained'
            buttonColor={colors.error}
            onPress={() => {
              const id = editing.id
              edit((j) => ({
                ...j,
                custom: j.custom.filter((item) => item.id !== id),
                removed: catalogue.some((item) => item.id === id)
                  ? [...new Set([...(j.removed ?? []), id])]
                  : j.removed,
                hidden: j.hidden.filter((itemId) => itemId !== id)
              }))
              close()
              setEditing(undefined)
              setMessage('Capo eliminato')
            }}
          >
            Elimina capo
          </Button>
        </Sheet>
      )}
      {dialog === 'delete' && selected && (
        <Sheet title={selected.status === 'active' ? 'Eliminare l’uscita?' : 'Eliminare questa uscita?'} close={close}>
          <Button mode='outlined' onPress={close}>
            Annulla
          </Button>
          <Button
            mode='contained'
            buttonColor={colors.error}
            onPress={() => {
              edit((j) => ({ ...j, outings: j.outings.filter((o) => o.id !== selected.id) }))
              void cancelReminder(selected.id).catch(() => {})
              close()
            }}
          >
            Elimina
          </Button>
        </Sheet>
      )}
      {dialog === 'reminderPrompt' && (
        <Sheet title='Promemoria al rientro' close={close}>
          <Text>
            Vuoi ricevere una notifica quando sarà ora di rientrare? Puoi cambiare idea in qualsiasi momento dalle
            Impostazioni.
          </Text>
          <Button mode='outlined' onPress={close}>
            Non ora
          </Button>
          <Button
            mode='contained'
            icon='bell-outline'
            onPress={() => {
              close()
              void toggleReminders(true)
            }}
          >
            Attiva promemoria
          </Button>
        </Sheet>
      )}
      {dialog === 'update' && releaseUpdate && (
        <Sheet title={`DRZL ${releaseUpdate.version} disponibile`}>
          <Text>
            È disponibile una nuova versione. Scarica l’APK da GitHub e, al termine, apri il file scaricato per
            installare l’aggiornamento.
          </Text>
          <Button mode='outlined' onPress={close}>
            Più tardi
          </Button>
          <Button
            mode='contained'
            icon='download'
            onPress={() => {
              close()
              void Linking.openURL(releaseUpdate.apkUrl).catch(() =>
                setMessage('Impossibile aprire il download. Riprova dalle impostazioni.')
              )
            }}
          >
            Scarica aggiornamento
          </Button>
        </Sheet>
      )}
      {dialog === 'settings' && (
        <Sheet title='Impostazioni' close={close}>
          <Button mode='contained-tonal' icon='map-marker-outline' onPress={() => setDialog('city')}>
            {currentPlace.name}
          </Button>
          <Divider style={{ backgroundColor: colors.outlineVariant }} />
          <Text variant='titleMedium'>Aspetto</Text>
          <SegmentedButtons
            value={appearance}
            onValueChange={(mode) => chooseAppearance(mode as Appearance)}
            buttons={Object.entries(appearances).map(([value, label]) => ({ value, label }))}
          />
          <Divider style={{ backgroundColor: colors.outlineVariant }} />
          <Text variant='labelLarge'>Sei più caloroso o freddoloso?</Text>
          <View style={layout.wrap}>
            {([-1, 0, 1] as const).map((value) => (
              <Chip
                key={value}
                selected={journal.sensitivity === value}
                onPress={() => edit((j) => ({ ...j, sensitivity: value }))}
              >
                {value === -1 ? 'Caloroso' : value === 0 ? 'Neutro' : 'Freddoloso'}
              </Chip>
            ))}
          </View>
          <Divider style={{ backgroundColor: colors.outlineVariant }} />
          {remindersSupported && (
            <View style={layout.between}>
              <View style={[layout.row, layout.grow]}>
                <Icon source='bell-outline' size={20} color={colors.primary} />
                <Text>Promemoria al rientro</Text>
              </View>
              <Switch
                accessibilityLabel='Promemoria al rientro'
                value={journal.reminders}
                onValueChange={(value) => void toggleReminders(value)}
              />
            </View>
          )}
          {remindersSupported && <Divider style={{ backgroundColor: colors.outlineVariant }} />}
          <Text variant='labelLarge'>Diario sul dispositivo</Text>
          <Button
            icon='export-variant'
            onPress={() =>
              void exportFile(JSON.stringify(journal, null, 2)).catch(() => setMessage('Esportazione non riuscita.'))
            }
          >
            Backup del diario
          </Button>
          <Button
            icon='import'
            onPress={() =>
              void importFile()
                .then((raw) => {
                  if (raw) {
                    setImported(parseJournal(JSON.parse(raw)))
                    setDialog('import')
                  }
                })
                .catch(() => setMessage('File del diario non valido.'))
            }
          >
            Importa storico
          </Button>
        </Sheet>
      )}
      {dialog === 'import' && imported && (
        <Sheet title='Sostituire il diario?' close={close}>
          <Text>
            Il file contiene {imported.outings.length} uscite. Puoi esportare prima una copia del diario attuale dalle
            impostazioni.
          </Text>
          <Button mode='outlined' onPress={() => setDialog('settings')}>
            Torna alle impostazioni
          </Button>
          <Button
            mode='contained'
            onPress={() => {
              devicePlace.cancel()
              edit(() => imported)
              close()
              setMessage('Diario importato')
            }}
          >
            Sostituisci diario
          </Button>
        </Sheet>
      )}
      <Snackbar
        visible={!!message && !dialog}
        wrapperStyle={{ bottom: tab === 0 && !active && !isWide ? 156 : 88 }}
        style={{ borderRadius: radius.md }}
        onDismiss={() => setMessage('')}
        duration={2000}
      >
        {message}
      </Snackbar>
    </PaperProvider>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  )
}
