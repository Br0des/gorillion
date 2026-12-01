import type { CSSProperties } from 'react';
import { BandPill, useCountUp } from '../components/Chrome';
import { IconClock, IconInfinity, IconArrowUp, IconShare, IconLock } from '../components/Icons';
import { PROMPTS_PER_DIVE, PROMPT_BY_ID, formatCountdown, resultCeiling } from '../game/engine';
import {
  BANDS,
  MAX_SCORE,
  TIERS,
  bandFor,
  bandWidth,
  metresOf,
  pctOfScore,
} from '../game/tiers';
import type { Result } from '../game/types';

type ResultsProps = {
  result: Result;
  nextIn: number;
  onShare: () => void;
  onVault: () => void;
  onUnlimited: () => void;
  onHome: () => void;
};

export function Results({ result, nextIn, onShare, onVault, onUnlimited, onHome }: ResultsProps) {
  const band = bandFor(result.score, result.answers);
  const ceiling = resultCeiling(result);
  const metres = useCountUp(result.score * 10, 920);
  const answered = result.answers.filter((entry) => entry.label).length;
  const perfects = result.answers.filter((entry) => entry.tier === 'gorillion').length;
  const missed = result.answers.filter((entry) => !entry.tier).length;
  const potential = Math.max(0, ceiling - result.score);

  return (
    <main className="page">
      <div className="result">
        <header className="result__hero">
          <div className="eyebrow reveal">
            {result.mode === 'daily' ? `Climb #${result.dive} · complete` : 'Unlimited climb'}
          </div>
          <div className="result__alt num reveal reveal--1">
            {Math.round(metres).toLocaleString('en-US')}
            <span className="result__unit">m</span>
          </div>
          <div className="result__sub reveal reveal--2">
            <BandPill band={band} size="lg" />
            <span>
              <b className="num">{result.score}</b> of {ceiling} points
            </span>
            <span className="hero__sep" />
            <span>
              <b className="num">{answered}</b> of {PROMPTS_PER_DIVE} answered
            </span>
            {perfects > 0 ? (
              <>
                <span className="hero__sep" />
                <span>
                  <b className="num">{perfects}</b> gorillion {perfects === 1 ? 'answer' : 'answers'}
                </span>
              </>
            ) : null}
          </div>
        </header>

        <section className="glass result__panel reveal reveal--2" aria-label="The ladder">
          <div className="spread">
            <span className="eyebrow">The ladder</span>
            <span className="caption">
              you at {metresOf(result.score)} m · {band.name}
            </span>
          </div>
          <div className="bands">
            {BANDS.map((item) => (
              <span
                key={item.name}
                className="bands__seg"
                style={
                  {
                    flexGrow: bandWidth(item),
                    '--tier': item.color,
                  } as CSSProperties
                }
                title={`${item.name} · ${item.min}–${item.max} pts`}
              />
            ))}
            <span className="bands__mark" style={{ left: `${pctOfScore(result.score) * 100}%` }} />
          </div>
          <div className="bands__legend">
            <span>0 m</span>
            <span>{band.min}–{band.max} pts</span>
            <span>bank max {metresOf(MAX_SCORE)} m</span>
          </div>
          <p className="caption" style={{ marginTop: 10 }}>
            This climb’s ceiling is {ceiling} points ({metresOf(ceiling)} m) from its seven prompts.
          </p>
        </section>

        <section className="stack reveal reveal--3" aria-label="Your climb log">
          <div className="spread">
            <h2 className="title-sm">Your climb</h2>
            <span className="caption">
              {potential > 0 ? `${potential} points left in the tree` : 'nothing left above you'}
            </span>
          </div>

          <div className="glass log">
            {result.answers.map((entry, index) => {
              const prompt = PROMPT_BY_ID.get(entry.promptId);
              const tier = entry.tier ? TIERS[entry.tier] : null;
              return (
                <div className="log__row" key={`${entry.promptId}-${index}`}>
                  <div className="log__q">{prompt?.text ?? 'Prompt'}</div>
                  <div className="log__pts num">{entry.points > 0 ? `+${entry.points}` : '0'}</div>
                  <div
                    className={entry.label ? 'log__a' : 'log__a log__a--miss'}
                    style={tier ? ({ '--tier': tier.color } as CSSProperties) : undefined}
                  >
                    {entry.label ? (
                      <>
                        <i />
                        <span>{entry.label}</span>
                      </>
                    ) : (
                      'no answer'
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="result__actions reveal reveal--3">
          <button className="btn btn--primary" onClick={onShare}>
            <IconShare size={17} />
            Share result
          </button>
          <button className="btn btn--secondary" onClick={onVault}>
            <IconLock size={16} />
            Your answers
          </button>
          {result.mode === 'daily' ? (
            <button className="btn btn--plain" onClick={onUnlimited}>
              <IconInfinity size={16} />
              Unlimited climb
            </button>
          ) : (
            <button className="btn btn--plain" onClick={onUnlimited}>
              <IconArrowUp size={16} />
              Climb again
            </button>
          )}
          <button className="btn btn--plain" onClick={onHome} style={{ marginLeft: 'auto' }}>
            Done
          </button>
        </div>

        <div className="result__meta reveal reveal--3">
          <IconClock size={14} />
          {result.mode === 'daily' ? (
            <span>
              Next climb in <span className="num">{formatCountdown(nextIn)}</span>
              {missed > 0 ? ' · one more climb tomorrow' : ''}
            </span>
          ) : (
            <span>Unlimited climbs are practice. Your streak only counts the daily climb.</span>
          )}
        </div>
      </div>
    </main>
  );
}
