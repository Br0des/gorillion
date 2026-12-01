import { normalize } from '../text';
import type { Answer, Category, Prompt } from '../types';
import type { TierKey } from '../tiers';

export function a(label: string, tier: TierKey, ...alts: string[]): Answer {
  return { key: normalize(label), label, tier, alts };
}

/** Bind a category once, then write prompts with `p(id, text, answers)`. */
export function makePrompt(category: Category) {
  return (id: string, text: string, answers: Answer[]): Prompt => ({
    id,
    text,
    category,
    answers,
  });
}
