import { formatLocale, t } from './language'
export type Place = { name: string; detail?: string; latitude: number; longitude: number; timezone: string }
export type Hour = {
  day?: boolean
  at: number
  temp: number
  feels: number
  chance: number | null
  rain: number
  wind: number
  gust: number
  code: number
}
export type Current = { at: number; temp: number; feels: number; code: number; day: boolean }
export type Weather = { fetched: number; timezone: string; hours: Hour[]; current: Current }
export type Activity = 'walking' | 'still' | 'sport' | 'inside'
export const activityNames: Record<Activity, string> = {
  walking: 'A piedi',
  still: 'Seduto',
  sport: 'Sport',
  inside: 'Al chiuso'
}
export type Comfort = 'cold' | 'good' | 'hot'
export const comfortNames: Record<Comfort, string> = { cold: 'Freddo', good: 'Bene', hot: 'Caldo' }
export type Phase = 'start' | 'middle' | 'end' | 'all'
export type Slot = 'base' | 'mid' | 'shell' | 'legs' | 'feet' | 'extra'
export const slotNames: Record<Slot, string> = {
  base: 'Parte superiore',
  mid: 'Strato intermedio',
  shell: 'Giacca',
  legs: 'Pantaloni',
  feet: 'Scarpe',
  extra: 'Accessori'
}
export type Garment = { id: string; name: string; slot: Slot; warmth: number; rain?: boolean; wind?: boolean }
export type Outfit = { worn: Garment[]; packed: Garment[] }
export type OutdoorInterval = { offset: number; minutes: number; activity: 'walking' | 'still' }
export type OutdoorSchedule = { outbound: number; inbound: number; intervals: OutdoorInterval[] }
export type Plan = { place: Place; start: number; end: number; activity: Activity; trip: number; outdoor?: OutdoorSchedule; stopAt?: number }
export type Change = { at: number; item: Garment; wear: boolean }
export type Rating = {
  comfort: Comfort
  phase: Phase
  at?: number
  detail?: 'bust' | 'legs' | 'feet' | 'wind' | 'rain'
}
export type Advice = { outfit: Outfit; changes: Change[]; cases: string[]; reason: string; personalReason?: string }
export type HomePlan = { duration: number; activity: Activity; trip?: number; outdoor?: OutdoorSchedule }
export type PresetTimes = { departure: string; return: string; returnDayOffset: number }
export type PlanPreset = HomePlan & { id: string; name: string; times?: PresetTimes; stopAfter?: number }
export type Outing = {
  id: string
  plan: Plan
  actualEnd?: number
  outfit: Outfit
  changes: Change[]
  ratings: Rating[]
  forecast: Hour[]
  recent?: Hour[]
  recentChecked?: boolean
  advice?: Advice
  status: 'planned' | 'active' | 'done' | 'cancelled'
  packedConfirmed?: boolean
  weatherCorrection?: 'dry' | 'wet'
}
export type Journal = {
  schema: 1
  outings: Outing[]
  custom: Garment[]
  hidden: string[]
  removed?: string[]
  homePlan?: HomePlan & { presetId?: string }
  presets?: PlanPreset[]
  place: Place
  locationMode?: 'automatic' | 'manual'
  sensitivity: number
  reminders: boolean
  reminderPromptSeen?: boolean
}

export const minute = 60_000
export const hour = 60 * minute
export function outdoorSchedule(trip: number, saved?: OutdoorSchedule): OutdoorSchedule {
  const minutes = Math.max(0, trip)
  return saved ?? { outbound: minutes, inbound: minutes, intervals: [] }
}

export function outdoorFits(schedule: OutdoorSchedule, duration: number) {
  const returnStart = duration - schedule.inbound
  let end = schedule.outbound
  for (const interval of [...schedule.intervals].sort((a, b) => a.offset - b.offset)) {
    if (interval.offset < end - 0.00001) return false
    end = interval.offset + interval.minutes
  }
  return end <= returnStart + 0.00001
}
export const rome: Place = { name: 'Roma', detail: 'Italia', latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' }
export const emptyJournal: Journal = {
  schema: 1,
  outings: [],
  custom: [],
  hidden: [],
  removed: [],
  homePlan: { duration: 120, activity: 'walking', trip: 0 },
  place: rome,
  locationMode: 'automatic',
  sensitivity: 0,
  reminders: false,
  reminderPromptSeen: false
}
export const catalogue: Garment[] = [
  { id: 'tank', name: 'Canotta', slot: 'base', warmth: 0 },
  { id: 'tee', name: 'Maglietta', slot: 'base', warmth: 1 },
  { id: 'long', name: 'Manica lunga', slot: 'base', warmth: 2 },
  { id: 'thermal', name: 'Maglia termica', slot: 'base', warmth: 3 },
  { id: 'shirt', name: 'Camicia', slot: 'mid', warmth: 1 },
  { id: 'sweat', name: 'Felpa leggera', slot: 'mid', warmth: 2 },
  { id: 'sweater', name: 'Maglione', slot: 'mid', warmth: 3 },
  { id: 'shell', name: 'Impermeabile', slot: 'shell', warmth: 1, rain: true, wind: true },
  { id: 'jacket', name: 'Giacca leggera', slot: 'shell', warmth: 3, wind: true },
  { id: 'coat', name: 'Piumino', slot: 'shell', warmth: 5, wind: true },
  { id: 'shorts', name: 'Pantaloncini', slot: 'legs', warmth: 0 },
  { id: 'light', name: 'Pantaloni leggeri', slot: 'legs', warmth: 1 },
  { id: 'jeans', name: 'Jeans', slot: 'legs', warmth: 2 },
  { id: 'heavy', name: 'Pantaloni pesanti', slot: 'legs', warmth: 3 },
  { id: 'sandals', name: 'Sandali', slot: 'feet', warmth: 0 },
  { id: 'sneakers', name: 'Sneakers', slot: 'feet', warmth: 1 },
  { id: 'boots', name: 'Scarpe impermeabili', slot: 'feet', warmth: 2, rain: true },
  { id: 'umbrella', name: 'Ombrello', slot: 'extra', warmth: 0, rain: true },
  { id: 'scarf', name: 'Sciarpa', slot: 'extra', warmth: 1 },
  { id: 'gloves', name: 'Guanti', slot: 'extra', warmth: 1 }
]

export function time(at: number, zone: string) {
  return new Intl.DateTimeFormat(formatLocale(), { hour: '2-digit', minute: '2-digit', timeZone: zone, hourCycle: 'h23' }).format(at)
}
export function date(at: number, zone: string) {
  return new Intl.DateTimeFormat(formatLocale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone }).format(
    at
  )
}
const catalogueNames = new Map(catalogue.map(item => [item.id, item.name]))

export function garmentName(item: Garment) {
  return catalogueNames.get(item.id) === item.name ? t(item.name) : item.name
}

export function placeName(place: Place) {
  return place.name === rome.name || place.name === 'La mia zona' ? t(place.name) : place.name
}
export function weatherLabel(
  code: number,
  day = true
): { label: string; icon: string; kind: 'sun' | 'cloud' | 'rain' | 'snow' | 'night' } {
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: t("Neve"), icon: 'weather-snowy', kind: 'snow' }
  if (code >= 95) return { label: t("Temporale"), icon: 'weather-lightning-rainy', kind: 'rain' }
  if (code >= 51) return { label: code < 60 ? t("Pioviggine") : t("Pioggia"), icon: 'weather-rainy', kind: 'rain' }
  if (code >= 45) return { label: t("Nebbia"), icon: 'weather-fog', kind: 'cloud' }
  if (code >= 3) return { label: t("Coperto"), icon: 'weather-cloudy', kind: 'cloud' }
  if (!day)
    return {
      label: code === 0 ? t("Sereno") : t("Poco nuvoloso"),
      icon: code === 0 ? 'weather-night' : 'weather-night-partly-cloudy',
      kind: 'night'
    }
  return code === 0
    ? { label: t("Sereno"), icon: 'weather-sunny', kind: 'sun' }
    : { label: t("Poco nuvoloso"), icon: 'weather-partly-cloudy', kind: 'cloud' }
}

export function parseJournal(raw: unknown): Journal {
  const j = raw as Journal
  const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
  const place = (p: Place) =>
    p &&
    typeof p.name === 'string' &&
    number(p.latitude) &&
    Math.abs(p.latitude) <= 90 &&
    number(p.longitude) &&
    Math.abs(p.longitude) <= 180 &&
    typeof p.timezone === 'string' &&
    Boolean(time(0, p.timezone))
  const garment = (g: Garment) =>
    g && typeof g.name === 'string' && typeof g.id === 'string' && Object.hasOwn(slotNames, g.slot) && number(g.warmth)
  const outfit = (o: Outfit) =>
    o && Array.isArray(o.worn) && Array.isArray(o.packed) && o.worn.every(garment) && o.packed.every(garment)
  const sample = (h: Hour) =>
    h &&
    [h.at, h.temp, h.feels, h.rain, h.wind, h.gust, h.code].every(number) &&
    (h.chance === null || number(h.chance))
  const change = (c: Change) => c && number(c.at) && garment(c.item) && typeof c.wear === 'boolean'
  const minutes = (value: number) => number(value) && value >= 0 && value <= 48 * 60
  const schedule = (value: OutdoorSchedule | undefined) => value === undefined || (
    value && minutes(value.outbound) && minutes(value.inbound) && Array.isArray(value.intervals) &&
    value.intervals.every(i => i && minutes(i.offset) && minutes(i.minutes) && i.minutes > 0 &&
      (i.activity === 'walking' || i.activity === 'still'))
  )
  const homePlan = (p: HomePlan) => p &&
    minutes(p.duration) && p.duration > 0 && Object.hasOwn(activityNames, p.activity) &&
    (p.trip === undefined || (minutes(p.trip) && p.trip <= (23 * 60 + 55) / 2)) &&
    schedule(p.outdoor)
  const clock = (value: string) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
  const presetTimes = (value: PresetTimes) => value && clock(value.departure) && clock(value.return) &&
    Number.isInteger(value.returnDayOffset) && value.returnDayOffset >= 0 && value.returnDayOffset <= 3

  if (
    j?.schema !== 1 ||
    !place(j.place) ||
    (j.locationMode !== undefined && j.locationMode !== 'automatic' && j.locationMode !== 'manual') ||
    !Array.isArray(j.outings) ||
    !Array.isArray(j.custom) ||
    !j.custom.every(garment) ||
    !Array.isArray(j.hidden) ||
    !j.hidden.every((id) => typeof id === 'string') ||
    (j.removed !== undefined &&
      (!Array.isArray(j.removed) ||
        !j.removed.every((id) => typeof id === 'string' && (id === 'wind' || catalogue.some((g) => g.id === id))))) ||
    (j.homePlan !== undefined && !homePlan(j.homePlan)) ||
    (j.homePlan?.presetId !== undefined && typeof j.homePlan.presetId !== 'string') ||
    (j.presets !== undefined && (!Array.isArray(j.presets) || !j.presets.every(p =>
      homePlan(p) && typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim().length > 0 &&
      (p.times === undefined || presetTimes(p.times)) &&
      (p.stopAfter === undefined || (minutes(p.stopAfter) && p.stopAfter > 0 && p.stopAfter < p.duration)) &&
      (p.activity !== 'inside' || outdoorFits(outdoorSchedule(p.trip ?? 0, p.outdoor), p.duration))
    ))) ||
    ![-1, 0, 1].includes(j.sensitivity) ||
    typeof j.reminders !== 'boolean' ||
    (j.reminderPromptSeen !== undefined && typeof j.reminderPromptSeen !== 'boolean') ||
    !j.outings.every(
      (o) =>
        o &&
        typeof o.id === 'string' &&
        ['planned', 'active', 'done', 'cancelled'].includes(o.status) &&
        o.plan &&
        place(o.plan.place) &&
        number(o.plan.start) &&
        number(o.plan.end) &&
        o.plan.end > o.plan.start &&
        number(o.plan.trip) &&
        schedule(o.plan.outdoor) &&
        (o.plan.stopAt === undefined || number(o.plan.stopAt)) &&
        (o.actualEnd === undefined || number(o.actualEnd)) &&
        Object.hasOwn(activityNames, o.plan.activity) &&
        outfit(o.outfit) &&
        Array.isArray(o.forecast) &&
        o.forecast.every(sample) &&
        (!o.recent || (Array.isArray(o.recent) && o.recent.every(sample))) &&
        Array.isArray(o.changes) &&
        o.changes.every(change) &&
        Array.isArray(o.ratings) &&
        o.ratings.every(
          (r) =>
            r &&
            Object.hasOwn(comfortNames, r.comfort) &&
            ['start', 'middle', 'end', 'all'].includes(r.phase) &&
            (r.at === undefined || number(r.at))
        ) &&
        (!o.advice ||
          (outfit(o.advice.outfit) &&
            Array.isArray(o.advice.changes) &&
            o.advice.changes.every(change) &&
            Array.isArray(o.advice.cases) &&
            typeof o.advice.reason === 'string' &&
            (o.advice.personalReason === undefined || typeof o.advice.personalReason === 'string')))
    )
  ) {
    throw new Error(t("Il file non contiene un diario DRZL valido."))
  }
  return j
}
