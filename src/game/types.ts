import type { TierKey } from './tiers';

export type Answer = {
  /** Normalised canonical answer, used for matching. */
  key: string;
  label: string;
  tier: TierKey;
  /** Alternate names that should score the same answer. */
  alts: string[];
};

export type Category =
  | 'maps'
  | 'movement'
  | 'cosmetics'
  | 'modes'
  | 'community'
  | 'world'
  | 'dev'
  | 'vr'
  | 'play'
  | 'skill';

export type Prompt = {
  id: string;
  text: string;
  category: Category;
  answers: Answer[];
};

export type Resolution =
  | { status: 'hit'; answer: Answer }
  | { status: 'suggest'; answer: Answer; matched: string }
  | { status: 'miss' };

export type Mode = 'daily' | 'unlimited';

export type Phase = 'read' | 'answer' | 'feedback';

export type Entry = {
  promptId: string;
  key: string | null;
  label: string | null;
  tier: TierKey | null;
  points: number;
  timedOut: boolean;
};

export type Suggestion = { key: string; label: string };

export type Run = {
  mode: Mode;
  dive: number;
  promptIds: string[];
  index: number;
  phase: Phase;
  /** Epoch milliseconds when the current prompt appeared. */
  startedAt: number;
  entries: Entry[];
  input: string;
  suggestion: Suggestion | null;
  /** Remaining answer-window milliseconds while a suggestion is open. */
  pausedRemaining: number | null;
  error: string | null;
};

export type Result = {
  id: string;
  mode: Mode;
  dive: number;
  at: number;
  score: number;
  answers: Entry[];
};

export type Appearance = 'auto' | 'light' | 'dark';

export type Profile = {
  results: Result[];
  appearance: Appearance;
};
