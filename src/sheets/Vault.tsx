import { useMemo, useState, type CSSProperties } from 'react';
import { Sheet } from '../components/Chrome';
import { IconSearch } from '../components/Icons';
import { CATEGORY_LABEL } from '../game/categories';
import { PROMPT_BY_ID } from '../game/engine';
import { normalize } from '../game/text';
import { TIERS } from '../game/tiers';
import type { Result } from '../game/types';

/**
 * Your answers only. The bank holds every valid answer, but the game never
 * hands another player's answer to you — the only way to learn one is to guess
 * it yourself.
 */
export function Vault({
  open,
  onClose,
  result,
}: {
  open: boolean;
  onClose: () => void;
  result: Result;
}) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = normalize(query);
    return result.answers.flatMap((entry) => {
      const prompt = PROMPT_BY_ID.get(entry.promptId);
      if (!prompt) return [];
      const matches =
        !q ||
        normalize(prompt.text).includes(q) ||
        normalize(entry.label ?? '').includes(q);
      return matches ? [{ prompt, entry }] : [];
    });
  }, [query, result]);

  const answered = result.answers.filter((entry) => entry.label).length;

  return (
    <Sheet open={open} onClose={onClose} kicker="Only yours" title="Your answers">
      <p className="body" style={{ marginBottom: 16 }}>
        Every answer you gave this climb. The game only ever shows you your own.
      </p>

      <div className="field vault__search">
        <IconSearch size={17} style={{ color: 'var(--ink-3)' }} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search your answers"
          autoComplete="off"
          aria-label="Search your answers"
        />
      </div>
      <div className="caption" style={{ margin: '10px 0 0' }}>
        {answered} of {result.answers.length} answered
      </div>

      {rows.length === 0 ? (
        <div className="vault__empty">No answer of yours matches “{query}”.</div>
      ) : (
        rows.map(({ prompt, entry }) => (
          <div className="vault__group" key={entry.promptId}>
            <div className="vault__q">
              {prompt.text}
              <em>{CATEGORY_LABEL[prompt.category]}</em>
            </div>
            {entry.label && entry.tier ? (
              <div className="vault__chips">
                <span
                  className="chip"
                  style={{ '--tier': TIERS[entry.tier].color } as CSSProperties}
                >
                  <span className="chip__dot" />
                  {entry.label}
                </span>
                <span className="youranswer__pts">+{entry.points} pts</span>
              </div>
            ) : (
              <div className="youranswer__miss">No answer · out of time</div>
            )}
          </div>
        ))
      )}
    </Sheet>
  );
}
