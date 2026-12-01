export type TierKey = 'gorillion' | 'deepcut' | 'rare' | 'lobby' | 'clever' | 'moss';

export type Tier = {
  key: TierKey;
  name: string;
  points: number;
  color: string;
  glyph: string;
  note: string;
  line: string;
};

export const TIERS: Record<TierKey, Tier> = {
  gorillion: {
    key: 'gorillion',
    name: 'Gorillion Answer',
    points: 100,
    color: 'var(--t-100)',
    glyph: '🟨',
    note: 'The answer nobody else finds',
    line: 'A gorillion answer. Nobody else in the tree saw that.',
  },
  deepcut: {
    key: 'deepcut',
    name: 'Deep Cut',
    points: 85,
    color: 'var(--t-85)',
    glyph: '🟧',
    note: 'Old-update knowledge',
    line: 'Proper OG knowledge. That one lives in an old update.',
  },
  rare: {
    key: 'rare',
    name: 'Rare',
    points: 60,
    color: 'var(--t-60)',
    glyph: '🟦',
    note: 'One step past the obvious',
    line: 'Sharp. Most lobbies never get there.',
  },
  lobby: {
    key: 'lobby',
    name: 'Lobby',
    points: 30,
    color: 'var(--t-30)',
    glyph: '⬜',
    note: 'What everyone says first',
    line: 'The lobby said this one before you did.',
  },
  clever: {
    key: 'clever',
    name: 'Too Clever',
    points: 15,
    color: 'var(--t-15)',
    glyph: '🟪',
    note: 'Feels rare, is not',
    line: 'Clever — it just is not as rare as it feels.',
  },
  moss: {
    key: 'moss',
    name: 'Moss',
    points: 10,
    color: 'var(--t-10)',
    glyph: '🟩',
    note: 'Floor of the Forest',
    line: 'You touched the ground. It still counts.',
  },
};

export const TIER_ORDER: TierKey[] = ['gorillion', 'deepcut', 'rare', 'lobby', 'clever', 'moss'];

export type Band = {
  name: string;
  min: number;
  max: number;
  tier: TierKey;
  color: string;
  /** The band is only eligible with this many gorillion answers. */
  minGorillions?: number;
};

export const MAX_SCORE = 700;
export const METRES_PER_POINT = 10;

/**
 * The top band begins at 625, the first score two gorillion answers can reach
 * (2 × 100 + 5 × 85). The gate is also encoded in `minGorillions`, so a future
 * point change cannot quietly make the name cheaper.
 */
export const BANDS: Band[] = [
  { name: 'Moss', min: 0, max: 150, tier: 'moss', color: 'var(--t-10)' },
  { name: 'Lobby', min: 151, max: 250, tier: 'lobby', color: 'var(--t-30)' },
  { name: 'Rare', min: 251, max: 350, tier: 'rare', color: 'var(--t-60)' },
  { name: 'Deep Cut', min: 351, max: 449, tier: 'deepcut', color: 'var(--t-85)' },
  { name: 'Canopy', min: 450, max: 624, tier: 'deepcut', color: 'var(--band-canopy)' },
  {
    name: 'One in a Gorillion',
    min: 625,
    max: MAX_SCORE,
    tier: 'gorillion',
    color: 'var(--t-100)',
    minGorillions: 2,
  },
];

type TierEntry = { tier: TierKey | null };

export function bandFor(score: number, entries: readonly TierEntry[]): Band {
  const clamped = Math.max(0, Math.min(MAX_SCORE, score));
  const gorillions = entries.filter((entry) => entry.tier === 'gorillion').length;
  const inRange = BANDS.filter((band) => clamped >= band.min && clamped <= band.max);

  for (let index = inRange.length - 1; index >= 0; index -= 1) {
    const band = inRange[index]!;
    if (band.minGorillions === undefined || gorillions >= band.minGorillions) {
      return band;
    }
  }

  // The score fits the top band but the gorillion requirement does not; drop to
  // the highest band below it instead of mislabelling the result.
  return (
    BANDS.filter((band) => band.minGorillions === undefined && clamped >= band.min).at(-1) ?? BANDS[0]!
  );
}

const metresFormat = new Intl.NumberFormat('en-US');

export function formatMetres(metres: number): string {
  return metresFormat.format(metres);
}

export function metresOf(score: number): string {
  return formatMetres(score * METRES_PER_POINT);
}

export type AltitudeMark = { m: number; name: string; note: string };

export const ALTITUDE_MARKS: AltitudeMark[] = [
  { m: 0, name: 'Forest floor', note: 'moss, stumps, and one rock' },
  { m: 700, name: 'First branch', note: 'most lobbies stop here' },
  { m: 1400, name: 'Treetops', note: 'you can see the whole forest' },
  { m: 2100, name: 'Canyon rim', note: 'the ropes keep going' },
  { m: 2800, name: 'Snow line', note: 'Mountain is under you now' },
  { m: 3500, name: 'Cloud layer', note: 'the map with no floor' },
  { m: 4200, name: 'City roofline', note: 'above every tower' },
  { m: 4900, name: 'Skybox seam', note: 'the world starts to flicker' },
  { m: 5600, name: 'Space', note: 'if you can get there' },
  { m: 6300, name: 'Top band', note: '625 points and two gorillion answers' },
  { m: 7000, name: 'Bank maximum', note: 'not reachable on the daily climb' },
];

/** Bands for the results ladder, in score space. */
export function bandWidth(band: Band): number {
  return band.max - band.min + 1;
}

export function pctOfScore(score: number): number {
  return Math.max(0, Math.min(1, score / MAX_SCORE));
}
