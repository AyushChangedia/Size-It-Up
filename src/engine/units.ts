/** Every length is held in metres and every mass in kilograms. */
export const AU = 149_597_870_700;
export const LIGHT_YEAR = 9_460_730_472_580_800;

export const TO_METERS: Record<string, number> = {
  fm: 1e-15, pm: 1e-12, nm: 1e-9, µm: 1e-6, mm: 1e-3, cm: 1e-2, m: 1, km: 1e3,
  'million km': 1e9, 'billion km': 1e12, AU, ly: LIGHT_YEAR, 'million ly': LIGHT_YEAR * 1e6, 'billion ly': LIGHT_YEAR * 1e9,
  'solar radii': 6.957e8,
  in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, thou: 2.54e-5,
};
export const TO_KG: Record<string, number> = { µg: 1e-9, mg: 1e-6, g: 1e-3, kg: 1, t: 1e3, lb: 0.45359237, oz: 0.028349523125 };

export type System = 'metric' | 'imperial';

const METRIC: [min: number, factor: number, unit: string][] = [
  [0, 1e-15, 'fm'], [1e-12, 1e-12, 'pm'], [1e-9, 1e-9, 'nm'], [1e-6, 1e-6, 'µm'], [1e-3, 1e-3, 'mm'], [1e-2, 1e-2, 'cm'], [1, 1, 'm'], [1e3, 1e3, 'km'],
];
const IMPERIAL: [number, number, string][] = [
  [0, 1e-15, 'fm'], [1e-12, 1e-12, 'pm'], [1e-9, 1e-9, 'nm'], [1e-6, 1e-6, 'µm'], [1e-3, 1e-3, 'mm'], [2.54e-3, 0.0254, 'in'], [0.6096, 0.3048, 'ft'], [1609.344, 1609.344, 'mi'],
];
const COSMIC: [number, number, string][] = [
  [0.1 * LIGHT_YEAR, LIGHT_YEAR, 'light-years'],
  [1e6 * LIGHT_YEAR, 1e6 * LIGHT_YEAR, 'million light-years'],
  [1e9 * LIGHT_YEAR, 1e9 * LIGHT_YEAR, 'billion light-years'],
];
const BIG_METRIC: [number, number, string][] = [[1e9, 1e9, 'million km'], [2 * AU, AU, 'AU'], ...COSMIC];
const BIG_IMPERIAL: [number, number, string][] = [[1e6 * 1609.344, 1e6 * 1609.344, 'million mi'], [2 * AU, AU, 'AU'], ...COSMIC];

/** [smallest size shown in this unit, unit in metres, name] */
export type Step = [min: number, factor: number, unit: string];
export const ladder = (system: System): Step[] => (system === 'metric' ? [...METRIC, ...BIG_METRIC] : [...IMPERIAL, ...BIG_IMPERIAL]);

/** Round to significant digits without floating-point noise. */
export const sig = (x: number, digits = 3): number => (x === 0 || !Number.isFinite(x) ? 0 : Number(x.toPrecision(digits)));

const group = (x: number, digits: number): string => {
  const v = sig(x, digits);
  const decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(v) || 1)));
  return v.toLocaleString('en-US', { maximumFractionDigits: Math.min(20, decimals) });
};

export interface Shown {
  value: string;
  unit: string;
  text: string;
}
/** "1 tonne", but "2 tonnes" and "1 million tonnes" */
export const unitFor = (value: string, unit: string): string => (value === '1' && /^(tonnes|light-years|US tons)$/.test(unit) ? unit.slice(0, -1) : unit);
const shown = (value: string, unit: string): Shown => ({ value, unit, text: `${value} ${unitFor(value, unit)}` });

/** "24 m", "9.4 µm", "105,700 light-years": a friendly size with `digits` significant digits. */
export function formatLength(meters: number, system: System = 'metric', digits = 3): Shown {
  if (!(meters > 0)) return shown('0', 'm');
  const step = climb(ladder(system), meters, digits);
  return shown(group(meters / step[1], digits), step[2]);
}

/** The largest unit in which the rounded number is still big enough: 0.9996 m reads as 1 m, not 100 cm. */
function climb(steps: Step[], x: number, digits: number): Step {
  let step = steps[0];
  for (const s of steps) if (sig(x / s[1], digits) >= (s[0] / s[1]) * (1 - 1e-12)) step = s;
  return step;
}

/** The published figure itself, with its own unit and precision, or its conversion. */
export function formatPublished(value: number, unit: string, meters: number, system: System, approx = false): Shown {
  const metric = ['mm', 'cm', 'm', 'km', 'million km'].includes(unit);
  if (!(unit in TO_METERS) || ['in', 'ft', 'yd', 'mi', 'thou', 'solar radii'].includes(unit) || (metric && system === 'imperial')) return convert(value, unit, meters, system, approx);
  const plain: Record<string, string> = { ly: 'light-years', 'million ly': 'million light-years', 'billion ly': 'billion light-years' };
  return shown(value.toLocaleString('en-US', { maximumFractionDigits: 6 }), plain[unit] ?? unit);
}

/** Conversions stay as precise as the published figure: 330 m reads as 1,083 ft, but about 25 m as about 82 ft. */
function convert(value: number, unit: string, meters: number, system: System, approx: boolean): Shown {
  const steps = ladder(system);
  // Heights and depths published in metres are always quoted in feet, never in miles.
  const step = (unit === 'm' && meters >= 0.6096 && steps.find((s) => s[2] === 'ft')) || climb(steps, meters, 4);
  const lead = Math.floor(Math.log10(meters / step[1]));
  const decimals = String(value).split('.')[1]?.length ?? 0;
  const finest = Math.floor(Math.log10(((TO_METERS[unit] ?? 1) * 10 ** -decimals) / step[1]));
  const digits = approx ? Math.min(5, digitsOf(value)) : Math.min(lead - finest + 1, lead >= 2 ? lead + 1 : 4);
  return inUnit(meters, step, Math.max(2, digits));
}
const inUnit = (meters: number, [, factor, unit]: Step, digits: number): Shown => shown(group(meters / factor, digits), unit);

/** A guess in the unit of the real figure beside it, unless the two are worlds apart. */
export function formatBeside(meters: number, unit: string, system: System): Shown {
  const step = ladder(system).find((s) => s[2] === unit);
  const x = step ? meters / step[1] : 0;
  return step && x >= 0.01 && x < 1e5 ? inUnit(meters, step, 3) : formatLength(meters, system);
}
export const digitsOf = (value: number): number => String(value).replace(/^0?\.0*/, '').replace('.', '').replace(/0+$/, '').length || 1;

const MASS_METRIC: Step[] = [[0, 1e-9, 'µg'], [1e-6, 1e-6, 'mg'], [1e-3, 1e-3, 'g'], [1, 1, 'kg'], [1e3, 1e3, 'tonnes'], [1e9, 1e9, 'million tonnes'], [1e12, 1e12, 'billion tonnes']];
const MASS_IMPERIAL: Step[] = [[0, 1e-9, 'µg'], [1e-6, 1e-6, 'mg'], [1e-3, 1e-3, 'g'], [0.0142, 0.028349523125, 'oz'], [0.45359237, 0.45359237, 'lb'], [1814.36948, 907.18474, 'US tons'], [907.18474e6, 907.18474e6, 'million US tons'], [907.18474e9, 907.18474e9, 'billion US tons']];
export const massLadder = (system: System): Step[] => (system === 'metric' ? MASS_METRIC : MASS_IMPERIAL);

export function formatMass(kg: number, system: System = 'metric', digits = 3): Shown {
  const step = climb(massLadder(system), kg, digits);
  return shown(group(kg / step[1], digits), step[2]);
}

/** Edge of a cube of water with this mass: how Weigh-In draws a weight. */
export const waterCubeEdge = (kg: number): number => Math.cbrt(kg / 1000);
export const waterCubeMass = (edge: number): number => 1000 * edge ** 3;

/** "4.6 times", "about 12,000 times" */
export function formatRatio(r: number): string {
  if (r < 1) return formatRatio(1 / r);
  if (r < 1.005) return '1';
  const named: [number, string][] = [[1e24, 'septillion'], [1e21, 'sextillion'], [1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
  for (const [n, word] of named) if (r >= n * 0.9995) return `${group(r / n, 2)} ${word}`;
  return group(r, 2);
}
