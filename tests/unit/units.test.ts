import { describe, expect, it } from 'vitest';
import { AU, formatBeside, formatLength, formatMass, formatPublished, formatRatio, LIGHT_YEAR, sig, TO_KG, TO_METERS, waterCubeEdge, waterCubeMass } from '../../src/engine/units';

describe('conversion factors', () => {
  it('match their definitions', () => {
    expect(TO_METERS.in).toBe(0.0254);
    expect(TO_METERS.ft).toBeCloseTo(12 * 0.0254, 12);
    expect(TO_METERS.yd).toBeCloseTo(3 * 0.3048, 12);
    expect(TO_METERS.mi).toBeCloseTo(5280 * 0.3048, 9);
    expect(TO_METERS.AU).toBe(149_597_870_700); // IAU 2012
    expect(LIGHT_YEAR).toBe(299_792_458 * 365.25 * 86_400);
    expect(TO_METERS['million ly'] / TO_METERS.ly).toBeCloseTo(1e6, 3);
    expect(TO_KG.lb).toBe(0.45359237);
    expect(TO_KG.oz * 16).toBeCloseTo(TO_KG.lb, 12);
  });
});

describe('formatLength', () => {
  it.each([
    [1.7e-15, '1.7 fm'], [2.4e-10, '240 pm'], [2e-9, '2 nm'], [7.5e-6, '7.5 µm'], [0.004, '4 mm'], [0.22, '22 cm'], [1.71, '1.71 m'], [330, '330 m'],
    [8849, '8.85 km'], [12_742_000, '12,700 km'], [1.39e9, '1.39 million km'], [2 * AU, '2 AU'], [60.1 * AU, '60.1 AU'],
    [4.24 * LIGHT_YEAR, '4.24 light-years'], [1e5 * LIGHT_YEAR, '100,000 light-years'], [2.5e6 * LIGHT_YEAR, '2.5 million light-years'], [93e9 * LIGHT_YEAR, '93 billion light-years'],
  ])('writes %d m as %s', (m, text) => expect(formatLength(m).text).toBe(text));

  it('rounds before it picks a unit', () => {
    expect(formatLength(0.9996).text).toBe('1 m');
    expect(formatLength(999.7).text).toBe('1 km');
    expect(formatLength(0.0099996).text).toBe('1 cm');
  });
  it('speaks imperial', () => {
    expect(formatLength(1.7526, 'imperial').text).toBe('5.75 ft');
    expect(formatLength(0.0254, 'imperial').text).toBe('1 in');
    expect(formatLength(1609.344 * 26.2, 'imperial').text).toBe('26.2 mi');
  });
  it('never fails on odd input', () => {
    for (const x of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, 1e-40, 1e40]) expect(typeof formatLength(x).text).toBe('string');
  });
});

describe('formatPublished', () => {
  it('keeps the published figure and unit', () => {
    expect(formatPublished(12742, 'km', 12_742_000, 'metric').text).toBe('12,742 km');
    expect(formatPublished(93, 'billion ly', 93e9 * LIGHT_YEAR, 'metric').text).toBe('93 billion light-years');
    expect(formatPublished(42.67, 'mm', 0.04267, 'metric').text).toBe('42.67 mm');
  });
  it('converts for imperial readers and keeps the precision', () => {
    // The figures quoted for Everest, the Eiffel Tower, Burj Khalifa, Earth and a penny.
    expect(formatPublished(8849, 'm', 8849, 'imperial').text).toBe('29,032 ft');
    expect(formatPublished(330, 'm', 330, 'imperial').text).toBe('1,083 ft');
    expect(formatPublished(828, 'm', 828, 'imperial').text).toBe('2,717 ft');
    expect(formatPublished(12756, 'km', 12_756_000, 'imperial').text).toBe('7,926 mi');
    expect(formatPublished(19.05, 'mm', 0.01905, 'imperial').text).toBe('0.75 in');
    expect(formatPublished(1.71, 'm', 1.71, 'imperial').text).toBe('5.61 ft');
  });
  it('does not make rounded figures look exact', () => {
    expect(formatPublished(25, 'm', 25, 'imperial', true).text).toBe('82 ft');
    expect(formatPublished(1000, 'km', 1e6, 'imperial', true).text).toBe('620 mi');
    expect(formatPublished(8, 'cm', 0.08, 'imperial', true).text).toBe('3.1 in');
  });
  it('turns figures published in inches into metric ones', () => {
    expect(formatPublished(65, 'in', 1.651, 'metric').text).toBe('1.65 m');
    expect(formatPublished(9.5, 'in', 0.2413, 'metric').text).toBe('24.1 cm');
  });
  it('writes a guess in the unit of the real figure', () => {
    expect(formatBeside(8200, 'm', 'metric').text).toBe('8,200 m');
    expect(formatBeside(0.9, 'km', 'metric').text).toBe('90 cm');
    expect(formatBeside(900, 'km', 'metric').text).toBe('0.9 km');
    expect(formatBeside(LIGHT_YEAR * 1.2e5, 'light-years', 'metric').text).toBe('120,000 light-years');
  });
});

describe('mass', () => {
  it('is written in friendly units', () => {
    expect(formatMass(0.0025).text).toBe('2.5 g');
    expect(formatMass(130_000).text).toBe('130 tonnes');
    expect(formatMass(6e9).text).toBe('6 million tonnes');
    expect(formatMass(1e-6).text).toBe('1 mg');
    expect(formatMass(0.45359237, 'imperial').text).toBe('1 lb');
  });
  it('is drawn as a cube of water', () => {
    expect(waterCubeEdge(1000)).toBeCloseTo(1, 12);
    expect(waterCubeEdge(1)).toBeCloseTo(0.1, 12);
    expect(waterCubeMass(waterCubeEdge(37.5))).toBeCloseTo(37.5, 9);
  });
});

describe('formatRatio', () => {
  it('reads naturally in both directions', () => {
    expect(formatRatio(2.13)).toBe('2.1');
    expect(formatRatio(1 / 2.13)).toBe('2.1');
    expect(formatRatio(14_600)).toBe('15,000');
    expect(formatRatio(3.4e6)).toBe('3.4 million');
    expect(formatRatio(2e27)).toBe('2,000 septillion');
  });
  it('rounds to significant digits', () => expect(sig(1234.5, 2)).toBe(1200));
});
