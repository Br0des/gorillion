/**
 * Persistence. The daily game has no accounts, so a climb, its result and the
 * logbook live in this browser — the same bargain the original makes.
 */

import type { Entry, Profile, Result, Run } from './types';
import { TIER_ORDER, type TierKey } from './tiers';

const PROFILE_KEY = 'gorillion.profile.v1';
const RUN_KEY = 'gorillion.run.v1';
const UNLIMITED_RUN_TTL = 24 * 60 * 60 * 1000;

const EMPTY_PROFILE: Profile = { results: [], appearance: 'auto' };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function sanitiseEntry(value: unknown): Entry | null {
  if (!isObject(value)) return null;
  if (typeof value.promptId !== 'string' || value.promptId === '') return null;

  const tier = value.tier;
  const safeTier: TierKey | null =
    typeof tier === 'string' && TIER_ORDER.includes(tier as TierKey) ? (tier as TierKey) : null;

  return {
    promptId: value.promptId,
    key: typeof value.key === 'string' ? value.key : null,
    label: typeof value.label === 'string' ? value.label : null,
    tier: safeTier,
    points: typeof value.points === 'number' ? value.points : 0,
    timedOut: value.timedOut === true,
  };
}

function sanitiseResult(value: unknown): Result | null {
  if (!isObject(value)) return null;
  const { id, mode, dive, at, score, answers } = value;
  if (typeof id !== 'string' || (mode !== 'daily' && mode !== 'unlimited')) return null;
  if (typeof dive !== 'number' || typeof at !== 'number' || typeof score !== 'number') return null;
  if (!Array.isArray(answers)) return null;

  return {
    id,
    mode,
    dive,
    at,
    score,
    answers: answers.flatMap((entry) => {
      const clean = sanitiseEntry(entry);
      return clean ? [clean] : [];
    }),
  };
}

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return EMPTY_PROFILE;
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return EMPTY_PROFILE;

    const results = Array.isArray(parsed.results)
      ? parsed.results.flatMap((entry) => {
          const clean = sanitiseResult(entry);
          return clean ? [clean] : [];
        })
      : [];

    const appearance =
      parsed.appearance === 'light' || parsed.appearance === 'dark' ? parsed.appearance : 'auto';

    return { results, appearance };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* storage can be full or blocked; the game still plays */
  }
}

export function loadRun(): Run | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return null;
    if (parsed.mode !== 'daily' && parsed.mode !== 'unlimited') return null;
    if (!Array.isArray(parsed.promptIds) || parsed.promptIds.length === 0) return null;
    if (typeof parsed.index !== 'number' || typeof parsed.startedAt !== 'number') return null;
    if (!Array.isArray(parsed.entries)) return null;

    const phase = parsed.phase;
    if (phase !== 'read' && phase !== 'answer' && phase !== 'feedback') return null;

    return {
      mode: parsed.mode,
      dive: typeof parsed.dive === 'number' ? parsed.dive : 1,
      promptIds: parsed.promptIds.filter((id): id is string => typeof id === 'string'),
      index: parsed.index,
      phase,
      startedAt: parsed.startedAt,
      entries: parsed.entries.flatMap((entry) => {
        const clean = sanitiseEntry(entry);
        return clean ? [clean] : [];
      }),
      input: typeof parsed.input === 'string' ? parsed.input : '',
      suggestion: isObject(parsed.suggestion)
        ? {
            key: typeof parsed.suggestion.key === 'string' ? parsed.suggestion.key : '',
            label: typeof parsed.suggestion.label === 'string' ? parsed.suggestion.label : '',
          }
        : null,
      pausedRemaining:
        typeof parsed.pausedRemaining === 'number' && Number.isFinite(parsed.pausedRemaining)
          ? Math.max(0, parsed.pausedRemaining)
          : null,
      error: typeof parsed.error === 'string' ? parsed.error : null,
    };
  } catch {
    return null;
  }
}

export function saveRun(run: Run | null): void {
  try {
    if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run));
    else localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}

/** Unlimited practice runs go stale; a daily climb stays resumable all day. */
export function isStaleRun(run: Run, now: number = Date.now()): boolean {
  return run.mode === 'unlimited' && now - run.startedAt > UNLIMITED_RUN_TTL;
}

export function dailyResultFor(results: Result[], dive: number): Result | undefined {
  return results.find((result) => result.mode === 'daily' && result.dive === dive);
}

export function dailyResults(results: Result[]): Result[] {
  return results.filter((result) => result.mode === 'daily').sort((a, b) => b.dive - a.dive);
}

export function streakOf(results: Result[], todayDive: number): number {
  const played = new Set(dailyResults(results).map((result) => result.dive));
  let day = played.has(todayDive) ? todayDive : todayDive - 1;
  let streak = 0;
  while (played.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

export function statsOf(results: Result[]): { played: number; best: number; average: number } {
  const dailies = dailyResults(results);
  const best = dailies.reduce((top, result) => Math.max(top, result.score), 0);
  const total = dailies.reduce((sum, result) => sum + result.score, 0);
  return {
    played: dailies.length,
    best,
    average: dailies.length ? Math.round(total / dailies.length) : 0,
  };
}
