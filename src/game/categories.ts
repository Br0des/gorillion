import type { Category } from './types';

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'maps', label: 'Maps' },
  { key: 'movement', label: 'Movement' },
  { key: 'cosmetics', label: 'Cosmetics' },
  { key: 'modes', label: 'Modes' },
  { key: 'community', label: 'Community' },
  { key: 'world', label: 'World' },
  { key: 'dev', label: 'Dev & history' },
  { key: 'vr', label: 'VR & setup' },
  { key: 'play', label: 'Playground' },
  { key: 'skill', label: 'Skill' },
];

export const CATEGORY_LABEL = Object.fromEntries(
  CATEGORIES.map((category) => [category.key, category.label]),
) as Record<Category, string>;
