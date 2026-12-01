/**
 * Answer matching. Three passes, in the order Krillion describes:
 * exact (including plurals and alternate names), then a whole-word
 * containment pass, then a spelling suggestion the player must confirm.
 */

import type { Answer, Prompt, Resolution } from './types';

export function normalize(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^the /, '')
    .replace(/\s+/g, ' ');
}

function singularWord(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (/(ches|shes|xes|sses|zes)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/** Plurals score the same as the singular, per the rules. */
export function loose(raw: string): string {
  return raw
    .split(' ')
    .map(singularWord)
    .join(' ');
}

function distance(a: string, b: string, cap: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;

  let prev = new Array<number>(b.length + 1);
  let cur = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    cur[0] = i;
    let rowMin = cur[0]!;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
      cur[j] = value;
      if (value < rowMin) rowMin = value;
    }
    if (rowMin > cap) return cap + 1;
    const swap = prev;
    prev = cur;
    cur = swap;
  }

  return prev[b.length]!;
}

/**
 * Gorilla Tag shorthand. These expand the query, not the bank, so a player can
 * type "valve index", "freezetag" or "ctf" and still hit the stored answer.
 */
const QUERY_ALIASES: Record<string, string[]> = {
  gt: ['gorilla tag'],
  gtag: ['gorilla tag'],
  gorillatag: ['gorilla tag'],
  'gorilla tag': ['gt'],
  gorilla: ['gorilla tag'],
  monke: ['monkey'],
  monkey: ['monke'],
  'monke blocks': ['monkey blocks'],
  'monkey blocks': ['monke blocks'],
  'monke block': ['monkey block'],
  'monkey block': ['monke block'],
  blocks: ['monke blocks'],
  mall: ['good monke mall'],
  ghost: ['ghost tag', 'ghost reactor'],
  'monke ball': ['monkey ball'],
  'monkey ball': ['monke ball'],
  freezetag: ['freeze tag'],
  'freeze tag': ['freezetag'],
  prophunt: ['prop hunt'],
  'prop hunt': ['prophunt'],
  prophaunt: ['prop haunt'],
  'prop haunt': ['prophaunt'],
  paintbrawl: ['paint brawl'],
  'paint brawl': ['paintbrawl'],
  huntdown: ['hunt'],
  hunt: ['huntdown'],
  superinfection: ['super infection'],
  'super infection': ['superinfection'],
  hoverboardracing: ['hoverboard racing'],
  'hoverboard racing': ['hoverboardracing'],
  'hide n seek': ['hide and seek'],
  'hide and seek': ['hide n seek'],
  ctf: ['capture the flag'],
  'capture the flag': ['ctf'],
  wallboost: ['wall boost'],
  'wall boost': ['wallboost'],
  chainjump: ['chain jump'],
  'chain jump': ['chainjump'],
  wallrun: ['wall run'],
  'wall run': ['wallrun'],
  'valve index': ['index', 'index controller', 'knuckles'],
  index: ['index controller'],
  knuckles: ['index controller'],
  quest: ['quest controller', 'quest 2'],
  quest3: ['quest 3'],
  quest2: ['quest 2'],
  'quest 3': ['quest3', 'quest 3 controller'],
  'quest 2': ['quest2', 'quest 2 controller'],
  'quest 3s': ['quest 3 s'],
  'quest 3 s': ['quest 3s'],
  psvr2: ['psvr 2', 'psvr2 sense'],
  'psvr 2': ['psvr2'],
  pico: ['pico controller'],
  wmr: ['wmr controller'],
  steam: ['steam controller', 'steamvr'],
  ghostreactor: ['ghost reactor'],
  'ghost reactor': ['ghostreactor'],
  hoverpark: ['hover park'],
  'hover park': ['hoverpark'],
  critter: ['critters'],
  critters: ['critter'],
  'share my blocks': ['share my block'],
  'share my block': ['share my blocks'],
  'good monke mall': ['good monkey mall', 'monke mall'],
  'good monkey mall': ['good monke mall', 'monkey mall'],
  'monke mall': ['good monke mall'],
  'monkey mall': ['good monkey mall'],
  mountain: ['mountains'],
  mountains: ['mountain'],
  'supporter pack': ['early access supporter pack'],
  shinyrock: ['shiny rocks'],
  'shiny rocks': ['shinyrock'],
};

type PromptIndex = Map<string, Answer>;

const indexCache = new WeakMap<Prompt, PromptIndex>();

export function indexFor(prompt: Prompt): PromptIndex {
  const cached = indexCache.get(prompt);
  if (cached) return cached;

  const index: PromptIndex = new Map();
  for (const answer of prompt.answers) {
    const forms = [answer.label, ...answer.alts];
    for (const form of forms) {
      const key = normalize(form);
      if (key && !index.has(key)) index.set(key, answer);
      const looseKey = loose(key);
      if (looseKey && !index.has(looseKey)) index.set(looseKey, answer);
    }
  }
  indexCache.set(prompt, index);
  return index;
}

function suggestionThreshold(length: number): number {
  if (length <= 4) return 1;
  if (length <= 8) return 2;
  return 3;
}

export function resolveAnswer(prompt: Prompt, raw: string): Resolution {
  const query = normalize(raw);
  if (!query) return { status: 'miss' };

  const index = indexFor(prompt);
  const queries = [
    query,
    ...(QUERY_ALIASES[query] ?? []).map((alias) => normalize(alias)),
  ];

  for (const candidateQuery of queries) {
    const exact = index.get(candidateQuery) ?? index.get(loose(candidateQuery));
    if (exact) return { status: 'hit', answer: exact };
  }

  // "the forest map" should still score Forest, but "treehousez" must not
  // score Tree — so the match has to sit on whole-word boundaries.
  let contained: Answer | null = null;
  let containedLength = 0;
  for (const candidateQuery of queries) {
    const queryTokens = candidateQuery.split(' ');
    for (const [phrase, answer] of index) {
      const phraseTokens = phrase.split(' ');
      if (phraseTokens.length === 0 || phraseTokens.length >= queryTokens.length) continue;
      let found = false;
      for (let start = 0; start + phraseTokens.length <= queryTokens.length && !found; start += 1) {
        let matches = true;
        for (let offset = 0; offset < phraseTokens.length; offset += 1) {
          if (queryTokens[start + offset] !== phraseTokens[offset]) {
            matches = false;
            break;
          }
        }
        found = matches;
      }
      // Prefer the longest phrase, not merely the one with the most words:
      // "index controller" should beat "index" for the same query.
      if (found && phrase.length > containedLength) {
        contained = answer;
        containedLength = phrase.length;
      }
    }
  }
  if (contained) {
    return { status: 'hit', answer: contained };
  }

  // Spelling. The player still has to send the suggestion themselves. Aliases
  // count too, so "freezetagg" can still find Freeze Tag.
  let best: { answer: Answer; phrase: string } | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidateQuery of queries) {
    const looseQuery = loose(candidateQuery);
    for (const [phrase, answer] of index) {
      for (const candidate of new Set([phrase, loose(phrase)])) {
        const cap = suggestionThreshold(candidate.length);
        const d = distance(looseQuery, candidate, cap);
        if (d > cap) continue;
        if (d === 0) continue;
        if (candidate[0] !== looseQuery[0] && d > 1) continue;
        if (d < bestDistance || (d === bestDistance && phrase.length < (best?.phrase.length ?? 99))) {
          best = { answer, phrase };
          bestDistance = d;
        }
      }
    }
  }

  if (best) {
    return { status: 'suggest', answer: best.answer, matched: best.phrase };
  }
  return { status: 'miss' };
}
