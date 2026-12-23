import { hour, minute, outdoorFits, outdoorSchedule, type Plan, type PlanPreset, type PresetTimes } from './model'

const day = 24 * hour

export function localDate(at: number, zone: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(at)
}

export function parseLocal(input: string, zone: string) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(input)) return NaN
  const stamp = (value: string) => Date.parse(value.replace(' ', 'T') + ':00Z')
  const naive = stamp(input)
  if (!Number.isFinite(naive)) return NaN
  let at = naive
  for (let i = 0; i < 3; i++) at += naive - stamp(localDate(at, zone))
  return localDate(at, zone) === input ? at : NaN
}

export function timesForPreset(plan: Plan): PresetTimes {
  const zone = plan.place.timezone
  const start = localDate(plan.start, zone)
  const end = localDate(plan.end, zone)
  return {
    departure: start.slice(11),
    return: end.slice(11),
    returnDayOffset: (Date.parse(end.slice(0, 10)) - Date.parse(start.slice(0, 10))) / day
  }
}

export function nextPresetWindow(preset: PlanPreset, now: number, zone: string) {
  const { times } = preset
  if (!times) return undefined
  // Use UTC for calendar arithmetic only, then resolve each clock time in the selected city.
  const today = Date.parse(localDate(now, zone).slice(0, 10))
  const localDay = (offset: number) => new Date(today + offset * day).toISOString().slice(0, 10)
  for (let offset = 0; offset <= 2; offset++) {
    const start = parseLocal(`${localDay(offset)} ${times.departure}`, zone)
    if (!Number.isFinite(start) || start < Math.floor(now / minute) * minute) continue
    const end = parseLocal(`${localDay(offset + times.returnDayOffset)} ${times.return}`, zone)
    const duration = (end - start) / minute
    if (!Number.isFinite(duration) || duration <= 0 || duration > 48 * 60) continue
    if (preset.activity === 'inside' && !outdoorFits(outdoorSchedule(preset.trip ?? 0, preset.outdoor), duration)) continue
    return { start, end }
  }
  return undefined
}
