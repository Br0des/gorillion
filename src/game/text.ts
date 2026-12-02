/**
 * Answer matching. Three passes, in the order Krillion describes:
 * exact (including plurals and alternate names), then a whole-word
 * containment pass, then a spelling suggestion the player must confirm.
 */

import type { Answer, Prompt, Resolution } from './types';
import { commonAnswer } from './bank/common';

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

/**
 * Verb forms score the same as their base word: "climbing" is "climb",
 * "running" is "run", "sliding" is "slide". Every plausible base is kept so
 * the index and the query meet on whichever spelling the bank uses.
 */
/** Words that change tense without -ed, so "did" and "does" still meet. */
const IRREGULAR: Record<string, string[]> = {
  does: ['do'],
  did: ['do'],
  doing: ['do'],
  done: ['do'],
  goes: ['go'],
  went: ['go'],
  gone: ['go'],
  has: ['have'],
  had: ['have'],
  is: ['be'],
  are: ['be'],
  was: ['be'],
  were: ['be'],
};

function wordForms(word: string): string[] {
  const forms = new Set<string>([word, singularWord(word)]);
  for (const irregular of IRREGULAR[word] ?? []) forms.add(irregular);
  for (const base of [...forms]) {
    // "flopped" and "flops" both meet "flop".
    if (base.length > 4 && base.endsWith('ed')) {
      const stem = base.slice(0, -2);
      forms.add(stem);
      forms.add(`${stem}e`);
      if (/([bdfgklmnprstvz])\1$/.test(stem)) forms.add(stem.slice(0, -1));
    }
    if (base.length <= 5 || !base.endsWith('ing')) continue;
    const stem = base.slice(0, -3);
    forms.add(stem);
    forms.add(`${stem}e`);
    if (/([bdfgklmnprstvz])\1$/.test(stem)) forms.add(stem.slice(0, -1));
  }
  return [...forms];
}

/** Every loose spelling of a phrase, capped so long queries stay cheap. */
export function looseForms(raw: string): string[] {
  let results = [''];
  for (const word of raw.split(' ')) {
    const next: string[] = [];
    for (const prefix of results) {
      for (const form of wordForms(word)) next.push(prefix ? `${prefix} ${form}` : form);
    }
    results = next.slice(0, 16);
  }
  return [...new Set(results)];
}

/** Comparison key with spaces removed, for "quest3 controller" style joins. */
function squash(text: string): string {
  return text.replace(/ /g, '');
}

/**
 * Index keys for one answer form: loose word forms plus the space-free spelling
 * when it is long enough to be unambiguous.
 */
function keysFor(raw: string): string[] {
  const keys = new Set<string>();
  for (const form of looseForms(raw)) {
    keys.add(form);
    const joined = squash(form);
    if (form.includes(' ') && joined.length >= 8) keys.add(joined);
    // "A bee" should answer to "bee", and "The mall" to "mall": players type
    // the noun, not the article the bank happens to use.
    const bare = form.replace(/^(a|an|the) /, '');
    if (bare !== form && bare.length >= 3 && !bare.includes(' ')) keys.add(bare);
  }
  return [...keys];
}

function distance(a: string, b: string, cap: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;

  let prevPrev: number[] = [];
  let prev = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    const cur = new Array<number>(b.length + 1);
    cur[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
      // A swapped pair ("gohst") is one mistake, not two.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, prevPrev[j - 2]! + 1);
      }
      cur[j] = value;
      if (value < rowMin) rowMin = value;
    }
    if (rowMin > cap) return cap + 1;
    prevPrev = prev;
    prev = cur;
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
  snowglobe: ['snow globe'],
  snowglobes: ['snow globe'],
  windowpane: ['window'],
  windowpanes: ['window'],
  lenses: ['lens'],
  'hour glass': ['hourglass'],
  hourglasses: ['hourglass'],
  'supporter pack': ['early access supporter pack'],
  shinyrock: ['shiny rocks'],
  'shiny rocks': ['shinyrock'],
};

type PromptIndex = Map<string, Answer>;

const indexCache = new WeakMap<Prompt, PromptIndex>();
const realFormCache = new WeakMap<Prompt, Set<string>>();

function realFormSet(prompt: Prompt): Set<string> {
  const cached = realFormCache.get(prompt);
  if (cached) return cached;
  const forms = new Set<string>();
  for (const answer of prompt.answers) {
    for (const form of [answer.label, ...answer.alts]) {
      const key = normalize(form);
      if (!key) continue;
      forms.add(key);
      forms.add(squash(key));
    }
  }
  realFormCache.set(prompt, forms);
  return forms;
}

export function indexFor(prompt: Prompt): PromptIndex {
  const cached = indexCache.get(prompt);
  if (cached) return cached;

  const index: PromptIndex = new Map();
  for (const answer of prompt.answers) {
    const forms = [answer.label, ...answer.alts];
    for (const form of forms) {
      const key = normalize(form);
      if (!key) continue;
      for (const candidate of keysFor(key)) {
        if (candidate && !index.has(candidate)) index.set(candidate, answer);
      }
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
  const queries = new Set<string>([query]);
  for (const alias of QUERY_ALIASES[query] ?? []) queries.add(normalize(alias));

  // Every loose spelling of the query, so "climbing" finds Climb and
  // "quest3controller" finds "quest 3 controller".
  const variants: string[] = [];
  for (const candidateQuery of queries) {
    for (const form of looseForms(candidateQuery)) variants.push(form);
  }

  for (const candidateQuery of variants) {
    const exact = index.get(candidateQuery) ?? index.get(squash(candidateQuery));
    if (exact) return { status: 'hit', answer: exact };
  }

  // "the forest map" should still score Forest, but "treehousez" must not
  // score Tree — so the match has to sit on whole-word boundaries.
  let contained: Answer | null = null;
  let containedPhrase = '';
  for (const candidateQuery of variants) {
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
      if (found && phrase.length > containedPhrase.length) {
        contained = answer;
        containedPhrase = phrase;
      }
    }
  }

  // A Gorilla Tag keyword inside a longer answer ("squeaker" in "They are a
  // squeaker", "shiny rocks" in "They beg for shiny rocks") should score, not
  // be rejected for not matching the whole sentence.
  let inside: Answer | null = null;
  let insidePhrase = '';
  for (const candidateQuery of variants) {
    const queryTokens = candidateQuery.split(' ');
    if (queryTokens.length === 0 || queryTokens.length > 3) continue;
    if (candidateQuery.length < 4) continue;
    for (const [phrase, answer] of index) {
      const phraseTokens = phrase.split(' ');
      if (phraseTokens.length <= queryTokens.length) continue;
      let found = false;
      for (let start = 0; start + queryTokens.length <= phraseTokens.length && !found; start += 1) {
        let matches = true;
        for (let offset = 0; offset < queryTokens.length; offset += 1) {
          if (phraseTokens[start + offset] !== queryTokens[offset]) {
            matches = false;
            break;
          }
        }
        found = matches;
      }
      if (found && (!inside || phrase.length < insidePhrase.length)) {
        inside = answer;
        insidePhrase = phrase;
      }
    }
  }

  // Common answers from the prompt's topic pool: every question accepts about
  // forty answers, and the extra ones span Moss through Rare.
  const bankHit = contained ?? inside;
  if (!bankHit) {
    const common = commonAnswer(prompt, variants);
    if (common) return { status: 'hit', answer: common };
  }

  // Spelling. The player still has to send the suggestion themselves. Aliases
  // count too, so "freezetagg" can still find Freeze Tag. When the query has
  // extra words, dropping one is allowed so "forst map" still reaches Forest.
  let best: { answer: Answer; phrase: string } | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  // Match the whole query first. Dropping a word costs one point, so a clean
  // one-edit match on the full query ("ghost tagg") always beats a one-edit
  // match on a fragment ("tagg" → Tag). On a tie, the longer phrase wins.
  const fuzzyQueries: Array<{ text: string; dropped: number }> = variants.map((text) => ({
    text,
    dropped: 0,
  }));
  for (const candidateQuery of variants) {
    const tokens = candidateQuery.split(' ');
    if (tokens.length < 2 || tokens.length > 5) continue;
    for (let drop = 0; drop < tokens.length; drop += 1) {
      const subset = tokens.filter((_, index) => index !== drop).join(' ');
      if (subset.length >= 4) fuzzyQueries.push({ text: subset, dropped: 1 });
    }
  }

  // Only real labels and aliases may be suggested. The index also holds built
  // word forms ("cheate" for Cheating), and suggesting one of those used to
  // beat a bank hit that the player had actually typed.
  const realForms = realFormSet(prompt);
  for (const { text: candidateQuery, dropped } of fuzzyQueries) {
    if (!candidateQuery) continue;
    for (const [phrase, answer] of index) {
      if (!realForms.has(phrase) && !realForms.has(squash(phrase))) continue;
      const cap = suggestionThreshold(phrase.length);
      const d = distance(candidateQuery, phrase, cap);
      if (d > cap) continue;
      if (d === 0) continue;
      if (phrase[0] !== candidateQuery[0] && d > 1) continue;
      const score = d + dropped;
      if (
        score < bestScore ||
        (score === bestScore && phrase.length > (best?.phrase.length ?? 0))
      ) {
        best = { answer, phrase };
        bestScore = score;
      }
    }
  }

  // A near-miss on a longer phrase ("gohst tag") is a better answer than the
  // short word that happened to be contained in the query ("tag").
  const hitPhrase = contained ? containedPhrase : insidePhrase;
  // Suggesting the bank answer the player already reached is pointless: the
  // containment hit is the same answer, and hits score more than suggestions.
  if (
    best &&
    best.answer !== bankHit &&
    (!bankHit || best.phrase.length > hitPhrase.length)
  ) {
    return { status: 'suggest', answer: best.answer, matched: best.phrase };
  }
  if (bankHit) {
    return { status: 'hit', answer: bankHit };
  }
  return { status: 'miss' };
}
