/**
 * The dive engine: the clock, the daily selection and the share card.
 * A dive resets at 05:00 UTC, like the original.
 */

import { PROMPTS } from './prompts';
import type { Prompt, Result } from './types';
import { bandFor, metresOf, TIERS } from './tiers';

export const READ_MS = 3000;
export const ANSWER_MS = 25000;
export const QUESTION_MS = READ_MS + ANSWER_MS;
export const PROMPTS_PER_DIVE = 7;

/** Day boundaries are 05:00 UTC. Launch day is 1 October 2026. */
export const RESET_OFFSET_MS = 5 * 60 * 60 * 1000;
export const LAUNCH_DAY = Date.UTC(2026, 9, 1);
const DAY_MS = 24 * 60 * 60 * 1000;

export const PROMPT_BY_ID: ReadonlyMap<string, Prompt> = new Map(
  PROMPTS.map((prompt) => [prompt.id, prompt]),
);

export function diveNumberAt(now: number = Date.now()): number {
  const shifted = now - RESET_OFFSET_MS;
  return Math.floor((shifted - LAUNCH_DAY) / DAY_MS) + 1;
}

export function nextResetAt(now: number = Date.now()): number {
  const shifted = now - RESET_OFFSET_MS;
  const dayStart = Math.floor(shifted / DAY_MS) * DAY_MS;
  return dayStart + DAY_MS + RESET_OFFSET_MS;
}

export function msUntilReset(now: number = Date.now()): number {
  return Math.max(0, nextResetAt(now) - now);
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const random = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i] as T;
    const b = out[j] as T;
    out[i] = b;
    out[j] = a;
  }
  return out;
}

/** A full bank cycle: every prompt appears once before any repeats. */
export const BANK_CYCLE_DAYS = Math.max(1, Math.ceil(PROMPTS.length / PROMPTS_PER_DIVE));

function cycleOrder(cycle: number): Prompt[] {
  const seed = (Math.imul(cycle + 1, 0x9e3779b1) ^ 0x85ebca6b) >>> 0;
  return seededShuffle(PROMPTS, seed);
}

export function divePrompts(dive: number): Prompt[] {
  const cycle = Math.floor((dive - 1) / BANK_CYCLE_DAYS);
  const day = (dive - 1) % BANK_CYCLE_DAYS;
  const order = cycleOrder(cycle);
  const next = cycleOrder(cycle + 1);
  const out: Prompt[] = [];
  const used = new Set<string>();
  const add = (prompt: Prompt | undefined) => {
    if (!prompt || used.has(prompt.id) || out.length >= PROMPTS_PER_DIVE) return;
    used.add(prompt.id);
    out.push(prompt);
  };

  for (let i = 0; i < PROMPTS_PER_DIVE; i += 1) {
    const index = day * PROMPTS_PER_DIVE + i;
    add(index < order.length ? order[index] : next[index - order.length]);
  }
  // Never repeat a prompt inside one dive if the bank does not divide evenly.
  for (const prompt of next) add(prompt);
  return out;
}

export function unlimitedPrompts(seed: number = Date.now()): Prompt[] {
  return seededShuffle(PROMPTS, seed >>> 0).slice(0, PROMPTS_PER_DIVE);
}

export function promptsForRun(promptIds: string[]): Prompt[] {
  const prompts: Prompt[] = [];
  for (const id of promptIds) {
    const prompt = PROMPT_BY_ID.get(id);
    if (prompt) prompts.push(prompt);
  }
  return prompts;
}

/** The highest score a specific set of prompts can produce. */
export function ceilingOf(prompts: readonly Prompt[]): number {
  return prompts.reduce(
    (total, prompt) =>
      total + Math.max(...prompt.answers.map((answer) => TIERS[answer.tier].points)),
    0,
  );
}

export function ceilingOfPromptIds(promptIds: readonly string[]): number {
  return ceilingOf(promptsForRun([...promptIds]));
}

export function resultCeiling(result: Result): number {
  const played = ceilingOf(promptsForRun(result.answers.map((entry) => entry.promptId)));
  // A legacy or partial daily result may not have all seven entries; fall back
  // to the full dive so the results screen never divides by zero.
  if (result.mode === 'daily' && result.answers.length < PROMPTS_PER_DIVE) {
    return Math.max(played, diveCeiling(result.dive));
  }
  return Math.max(played, result.score, 1);
}

export function diveCeiling(dive: number): number {
  return ceilingOf(divePrompts(dive));
}

const dayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
export function diveDateLabel(dive: number): string {
  return dayFormat.format(new Date(LAUNCH_DAY + (dive - 1) * DAY_MS + RESET_OFFSET_MS));
}

export function shareText(result: Result): string {
  const glyphs = result.answers
    .map((entry) => (!entry.timedOut && entry.tier ? TIERS[entry.tier].glyph : '⬛'))
    .join('');
  const band = bandFor(result.score, result.answers).name;
  const head = result.mode === 'daily' ? `GORILLION #${result.dive}` : 'GORILLION · unlimited';
  return `${head} — ${metresOf(result.score)} m\n${band} · ${result.score} pts\n${glyphs}`;
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
