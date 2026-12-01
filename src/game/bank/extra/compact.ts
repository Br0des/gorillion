import { normalize } from '../../text';
import type { Category, Prompt } from '../../types';
import type { TierKey } from '../../tiers';

const TIER_CODE: Record<string, TierKey> = {
  g: 'gorillion',
  d: 'deepcut',
  r: 'rare',
  l: 'lobby',
  c: 'clever',
  m: 'moss',
};

/**
 * The 180-day bank is too large for the multi-line `p()`/`a()` form, so the
 * expansion writes one prompt per line:
 *
 *   q('id', 'Prompt text.', 'Answer:tier|Answer:tier|Answer:tier:alias,alias')
 *
 * Tiers are one letter: g gorillion, d deep cut, r rare, l lobby, c clever,
 * m moss. Labels cannot contain `|`, `:` or `,`; aliases follow a second `:`.
 * Invalid rows throw while the module loads instead of shipping a broken bank.
 */
export function makeExtra(category: Category) {
  return (id: string, text: string, spec: string): Prompt => {
    const answers = spec.split('|').map((chunk) => {
      const [rawLabel, rawCode, rawAlts] = chunk.split(':');
      const label = rawLabel?.trim() ?? '';
      const tier = TIER_CODE[rawCode?.trim() ?? ''];
      if (!label || !tier) throw new Error(`Bad answer "${chunk}" in ${id}`);
      return {
        key: normalize(label),
        label,
        tier,
        alts: rawAlts
          ? rawAlts
              .split(',')
              .map((alt) => alt.trim())
              .filter(Boolean)
          : [],
      };
    });
    if (answers.length < 7) throw new Error(`${id} has only ${answers.length} answers`);
    return { id, text, category, answers };
  };
}
