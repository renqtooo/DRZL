import { t } from './language';
import { garmentName, hour, minute, outdoorSchedule, time, type Advice, type Activity, type Change, type Comfort, type Garment, type Hour, type Outfit, type Outing, type Plan } from './model';

type Section = 'start' | 'middle' | 'end';
type Range = { start: number; end: number; activity: Activity; section?: Section };
type Block = { at: number; end: number; feels: number; wet: boolean; wind: boolean; activity: Activity; section?: Section };
type Example = { id: string; block: Block; garments: Garment[]; score: number; quality: number };

function rangesFor(plan: Plan): Range[] {
  if (plan.activity !== 'inside') {
    return plan.stopAt && plan.stopAt > plan.start && plan.stopAt < plan.end
      ? [{ start: plan.start, end: plan.stopAt, activity: plan.activity }, { start: plan.stopAt, end: plan.end, activity: 'still' }]
      : [{ start: plan.start, end: plan.end, activity: plan.activity }];
  }
  const schedule = outdoorSchedule(Math.min(plan.trip, (plan.end - plan.start) / (2 * minute)), plan.outdoor);
  if (!schedule.outbound && !schedule.inbound && !schedule.intervals.length) {
    return [{ start: plan.start, end: plan.end, activity: 'inside' }];
  }
  const outboundEnd = Math.min(plan.end, plan.start + schedule.outbound * minute);
  const inboundStart = Math.max(outboundEnd, plan.end - schedule.inbound * minute);
  const ranges: Range[] = [{ start: plan.start, end: outboundEnd, activity: 'walking', section: 'start' }];
  let cursor = outboundEnd;
  for (const interval of [...schedule.intervals].sort((a, b) => a.offset - b.offset)) {
    const start = Math.max(cursor, plan.start + interval.offset * minute);
    const end = Math.min(inboundStart, plan.start + (interval.offset + interval.minutes) * minute);
    if (end <= start) continue;
    ranges.push({ start, end, activity: interval.activity, section: 'middle' });
    cursor = end;
  }
  ranges.push({ start: inboundStart, end: plan.end, activity: 'walking', section: 'end' });
  return ranges.filter(r => r.end > r.start);
}

export function blocksFor(plan: Plan, samples: Hour[]): Block[] {
  return weatherBlocks(rangesFor(plan), samples);
}

function weatherBlocks(ranges: Range[], samples: Hour[]): Block[] {
  const timeline = new Map(samples.map(h => [h.at, h]));
  return ranges.flatMap<Block>(range => range.activity === 'inside'
    ? [{ at: range.start, end: range.end, feels: 21, wet: false, wind: false, activity: range.activity }]
    : samples.flatMap(h => {
    const at = Math.max(range.start, h.at);
    const end = Math.min(range.end, h.at + hour);
    const next = timeline.get(h.at + hour);
    if (end <= at || !next) return [];
    const position = ((at + end) / 2 - h.at) / hour;
    return [{
      at, end, feels: h.feels + (next.feels - h.feels) * position,
      wet: next.rain >= 0.3 || (next.chance ?? 0) >= 55, wind: h.wind >= 26 || next.gust >= 38, activity: range.activity, section: range.section,
    }];
  }));
}

export function wornAt(outfit: Outfit, changes: Change[], at: number) {
  const garments = new Map(outfit.worn.map(item => [item.id, item]));
  for (const change of changes.slice().sort((a, b) => a.at - b.at)) {
    if (change.at > at) break;
    if (change.wear) garments.set(change.item.id, change.item);
    else garments.delete(change.item.id);
  }
  return [...garments.values()];
}

const warmth = (items: Garment[]) => items.reduce((sum, item) => {
  if (item.slot === 'legs' || item.slot === 'feet') return sum + item.warmth * 0.45;
  return sum + item.warmth;
}, 0);

function examples(outings: Outing[]): Example[] {
  return outings.flatMap(o => {
    if ((o.status !== 'done' && o.status !== 'active') || !o.ratings.length) return [];
    const plan = o.actualEnd ? { ...o.plan, end: o.actualEnd } : o.plan;
    const newer = new Map(o.recent?.map(h => [h.at, h]));
    const samples = [...new Map([...o.forecast, ...(o.recent ?? [])].map(h => [h.at, h])).values()].sort((a, b) => a.at - b.at);
    const blocks = blocksFor(plan, samples);
    if (!blocks.length) return [];
    return o.ratings.flatMap(r => {
      if (r.detail) return [];
      const { phase, at } = r;
      const point = at ?? (phase === 'start' ? plan.start : phase === 'end' ? plan.end - 1 : (plan.start + plan.end) / 2);
      const hits = at == null && phase === 'all' ? blocks
        : at == null && plan.activity === 'inside' && blocks.some(b => b.section)
          ? blocks.filter(b => b.section === phase)
          : blocks.filter(b => b.at <= point && b.end > point);
      if (at == null && phase === 'all' && r.comfort === 'good' && o.outfit.packed.length && !o.packedConfirmed) return [];
      return hits.map(b => ({
        id: o.id, block: { ...b, wet: o.weatherCorrection ? o.weatherCorrection === 'wet' : b.wet },
        garments: wornAt(o.outfit, o.changes, at ?? (b.at + b.end) / 2),
        score: r.comfort === 'good' ? 0 : r.comfort === 'cold' ? 1 : -1,
        quality: (newer.has(Math.floor(b.at / hour) * hour) && newer.has(Math.ceil(b.end / hour) * hour) ? 1 : 0.65)
          * (at == null && phase === 'all' && (hits.length > 2 || o.changes.length) ? 0.5 : 1),
      }));
    });
  });
}

type ComfortPattern = {
  id: string;
  activity: Activity;
  from: number;
  wet: boolean;
  wind: boolean;
  garments: Garment[];
  total: number;
  counts: Record<Comfort, number>;
};

export function comfortPatterns(outings: Outing[]): ComfortPattern[] {
  const groups = new Map<string, {
    conditions: Omit<ComfortPattern, 'total' | 'counts'>;
    visits: Map<string, Set<Comfort>>;
  }>();
  for (const { id, block, garments, score } of examples(outings.filter(outing => outing.status === 'done'))) {
    if (block.activity === 'inside' || garments.length === 0) continue;
    const from = Math.floor(Math.round(block.feels) / 5) * 5;
    const { activity, wet, wind } = block;
    const key = JSON.stringify([activity, from, wet, wind, garments.map(item => item.id).sort()]);
    let group = groups.get(key);
    if (!group) {
      group = { conditions: { id: key, activity, from, wet, wind, garments }, visits: new Map() };
      groups.set(key, group);
    }
    const votes = group.visits.get(id) ?? new Set<Comfort>();
    votes.add(score > 0 ? 'cold' : score < 0 ? 'hot' : 'good');
    group.visits.set(id, votes);
  }
  const patterns: ComfortPattern[] = [];
  for (const { conditions, visits } of groups.values()) {
    if (visits.size < 3) continue;
    const counts = { good: 0, cold: 0, hot: 0 };
    for (const votes of visits.values()) {
      if (votes.size === 1) votes.forEach(vote => { counts[vote]++; });
    }
    patterns.push({ ...conditions, total: visits.size, counts });
  }
  return patterns.sort((a, b) => b.total - a.total).slice(0, 3);
}

function similar(block: Block, history: Example[]) {
  const perOuting = new Map<string, { example: Example; weight: number }>();
  for (const example of history) {
    const other = example.block;
    const temperatureGap = Math.abs(other.feels - block.feels);
    if (temperatureGap > 5 || other.activity !== block.activity) continue;
    const weight = example.quality * Math.exp(-temperatureGap / 3)
      * (other.wet !== block.wet ? 0.45 : 1) * (other.wind !== block.wind ? 0.8 : 1)
      * (0.75 + 0.25 * Math.min(other.end - other.at, block.end - block.at) / Math.max(other.end - other.at, block.end - block.at));
    if (weight > (perOuting.get(example.id)?.weight ?? 0)) perOuting.set(example.id, { example, weight });
  }
  return [...perOuting.values()].sort((a, b) => b.weight - a.weight).slice(0, 8);
}

export function recommend(plan: Plan, samples: Hour[], garments: Garment[], outings: Outing[], sensitivity: number, fixed?: Outfit): Advice | undefined {
  const ranges = rangesFor(plan);
  const blocks = weatherBlocks(ranges, samples);
  const duration = blocks.reduce((sum, b) => sum + b.end - b.at, 0);
  const expected = ranges.reduce((sum, range) => sum + range.end - range.start, 0);
  if (!blocks.length || duration < expected - 1000) return undefined;
  const list = (slot: Garment['slot']) => garments.filter(g => g.slot === slot);
  const choose = (slot: Garment['slot'], heat: number, predicate = (_item: Garment) => true) =>
    list(slot).filter(predicate).sort((a, b) => Math.abs(a.warmth - heat) - Math.abs(b.warmth - heat))[0];
  const pick = (...items: (Garment | undefined)[]) => items.filter((g): g is Garment => !!g);
  const history = examples(outings.filter(o => o.plan.start < plan.start));
  const lifted = blocks.map(block => {
    const feels = block.feels - (block.activity === 'still' ? 3 : block.activity === 'sport' ? -4 : 0) - 2 * sensitivity;
    const preferred = [[26, 0.7], [21, 2.25], [17, 4], [11, 6], [5, 9], [-5, 13]] as const;
    let target: number = preferred[0][1];
    for (let i = 1; i < preferred.length; i++) {
      const [x0, y0] = preferred[i - 1]!;
      const [x1, y1] = preferred[i]!;
      if (feels < x0) target = y0 + (y1 - y0) * Math.min(1, (x0 - feels) / (x0 - x1));
    }
    return { block, feels, target, cases: similar(block, history) };
  });
  const options = new Map<string, Garment[]>();
  function add(items: Garment[]) {
    options.set(items.map(g => g.id).sort().join(','), items);
  }
  if (fixed) {
    const permanent = fixed.worn.filter(g => !['mid', 'shell', 'extra'].includes(g.slot));
    const removable = [...fixed.worn, ...fixed.packed].filter(g => !permanent.some(item => item.id === g.id));
    add(fixed.worn);
    add(permanent);
    for (const item of removable) add([...permanent, item]);
    add([...permanent, ...removable]);
  } else {
    for (const { block, feels, cases } of lifted) {
      const lower = pick(choose('legs', feels >= 25 ? 0 : feels >= 20 ? 1 : feels >= 7 ? 2 : 3),
        choose('feet', feels >= 28 ? 0 : 1, g => !block.wet || g.rain === true) ?? choose('feet', 1));
      const base = choose('base', feels > 29 ? 0 : feels > 11 ? 1 : feels > 3 ? 2 : 3);
      const mid = choose('mid', feels >= 10 ? 2 : 3);
      const shell = choose('shell', feels > 14 ? 1 : feels > 6 ? 3 : 5);
      const protection = choose('shell', 1, g => block.wet ? !!g.rain : !!g.wind) ?? choose('extra', 0, g => !!g.rain);
      const warmExtra = feels < 6 ? choose('extra', 1) : undefined;
      for (const middle of [undefined, mid]) {
        for (const outer of [undefined, shell, protection]) {
          add([...lower, ...pick(base, middle, outer)]);
          if (warmExtra) add([...lower, ...pick(base, middle, outer, warmExtra)]);
          if (block.wet && protection?.slot === 'extra') add([...lower, ...pick(base, middle, outer), ...(!outer?.rain && outer?.id !== protection.id ? [protection] : [])]);
        }
      }
      for (const { example } of cases) {
        const present = example.garments.map(g => garments.find(candidate => candidate.id === g.id));
        if (present.every((g): g is Garment => !!g)) add(present);
      }
    }
  }
  const variants = [...options.values()];
  const core = (items: Garment[]) => items.filter(g => ['base', 'legs', 'feet'].includes(g.slot)).map(g => g.id).sort().join(',');
  function cost(items: Garment[], input: typeof lifted[number]) {
    const heat = warmth(items);
    const missing = (input.block.wet && !items.some(g => g.rain && g.slot !== 'feet') ? 4 : 0)
      + (input.block.wind && !items.some(g => g.wind) ? 1 : 0);
    const generic = Math.abs(heat - input.target);
    let weighted = 0;
    let total = 0;
    for (const { example, weight } of input.cases) {
      const exact = items.length === example.garments.length && items.every(g => example.garments.some(item => item.id === g.id));
      const delta = heat - warmth(example.garments);
      const loss = example.score === 0 ? Math.abs(delta) + (exact ? 0 : 0.4) : Math.max(0, 1.8 - example.score * delta, example.score * delta - 3);
      const relevance = weight * (exact ? 1 : 0.65);
      total += relevance;
      weighted += loss * relevance;
    }
    return (3 * generic + weighted) / (3 + total) + missing;
  }
  const firstOptions = fixed ? [fixed.worn] : variants;
  const costsByBlock = lifted.map(input => new Map([...variants, ...firstOptions].map(items => [items, cost(items, input)])));
  const compare = (items: Garment[], index: number) => costsByBlock[index]!.get(items)!;
  const cores = new Map(variants.map(items => [items, core(items)]));
  let best: { score: number; path: Garment[][] } | undefined;
  for (const first of firstOptions) {
    const sameCore = variants.filter(v => cores.get(v) === core(first));
    for (const second of sameCore) {
      const pool = [...new Map([...first, ...second].map(g => [g.id, g])).values()];
      const availableIds = new Set(pool.map(g => g.id));
      const allowed = sameCore.filter(v => v.every(g => availableIds.has(g.id)));
      const path = lifted.map((_, i) => i === 0 && !fixed ? first : allowed.reduce((a, b) => compare(a, i) <= compare(b, i) ? a : b, first));
      const costs = path.map(compare);
      const average = costs.reduce((sum, c, i) => sum + c * (blocks[i]!.end - blocks[i]!.at) / duration, 0);
      const changes = path.slice(1).filter((items, i) => items.map(g => g.id).join() !== path[i]!.map(g => g.id).join()).length;
      const score = average + Math.max(...costs) * 0.25 + 0.2 * (pool.length - first.length) + changes * 0.16 + first.length * 0.035;
      if (!best || score < best.score) best = { score, path };
    }
  }
  if (!best) return undefined;
  const worn = best.path[0]!;
  const packed = [...new Map(best.path.flat().filter(g => !worn.some(item => item.id === g.id)).map(g => [g.id, g])).values()];
  const changes = best.path.flatMap((items, i) => {
    const previous = i ? best.path[i - 1]! : fixed?.worn ?? worn;
    const at = blocks[i]!.at;
    return [...previous.filter(g => !items.some(item => item.id === g.id)).map(item => ({ at, item, wear: false })),
      ...items.filter(g => !previous.some(item => item.id === g.id)).map(item => ({ at, item, wear: true }))];
  });
  const cases = [...new Set(lifted.flatMap(l => l.cases.filter(c => c.weight >= 0.25).map(c => c.example.id)))];
  const precedent = lifted.flatMap(input => input.cases)
    .filter(({ weight }) => weight >= 0.25)
    .sort((a, b) => b.weight - a.weight)[0]?.example;
  let personalReason: string | undefined;
  if (precedent) {
    const { block, garments, score } = precedent;
    const conditions = block.activity === 'inside'
      ? t("In un’uscita simile al chiuso")
      : t("In un’uscita simile, con {0} °C percepiti{1}", Math.round(block.feels), block.wind ? t(" e vento forte") : '');
    const sensation = score > 0 ? t("avevi freddo") : score < 0 ? t("avevi caldo") : t("stavi bene");
    const layers = garments.filter(g => g.slot === 'base' || g.slot === 'mid' || g.slot === 'shell');
    const clothing = (layers.length ? layers : garments).map(g => garmentName(g).toLowerCase()).join(', ');
    personalReason = `${conditions}, ${sensation}${clothing ? t(" con {0}", clothing) : ''}.`;
  }
  const firstChange = changes[0];
  const wet = blocks.find(b => b.wet);
  const tz = plan.place.timezone;
  const reason = firstChange
    ? t("Verso le {0} {1} {2}.", time(firstChange.at, tz), firstChange.wear ? t("indossa") : t("togli"), garmentName(firstChange.item).toLowerCase())
    : wet ? t("Possibili precipitazioni intorno alle {0}.", time(wet.at, tz)) : t("La stessa combinazione va bene per le ore all’aperto.");
  return { outfit: { worn, packed }, changes, cases, reason, personalReason };
}
