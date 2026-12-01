import { useMemo, type ReactNode } from 'react';
import { AltitudeRail } from '../components/AltitudeRail';
import { TierTable } from '../components/Chrome';
import { IconArrowUp, IconClock, IconInfinity, IconList, IconLock } from '../components/Icons';
import {
  ANSWER_MS,
  PROMPTS_PER_DIVE,
  diveCeiling,
  diveDateLabel,
  formatCountdown,
  resultCeiling,
} from '../game/engine';
import { PROMPT_COUNT } from '../game/prompts';
import { CATEGORIES } from '../game/categories';
import { bandFor, metresOf } from '../game/tiers';
import type { Appearance, Result, Run } from '../game/types';

type HomeProps = {
  dive: number;
  nextIn: number;
  dailyResult?: Result;
  run: Run | null;
  best: number;
  streak: number;
  crowd: number | null;
  appearance: Appearance;
  onStartDaily: () => void;
  onResume: () => void;
  onUnlimited: () => void;
  onViewResult: () => void;
  onHowTo: () => void;
  onOpenLog: () => void;
  onAppearance: (appearance: Appearance) => void;
};

export function Home({
  dive,
  nextIn,
  dailyResult,
  run,
  best,
  streak,
  crowd,
  appearance,
  onStartDaily,
  onResume,
  onUnlimited,
  onViewResult,
  onHowTo,
  onOpenLog,
  onAppearance,
}: HomeProps) {
  const resumable = Boolean(run && run.mode === 'daily' && run.dive === dive && !dailyResult);
  const ceiling = useMemo(
    () => (dailyResult ? resultCeiling(dailyResult) : diveCeiling(dive)),
    [dailyResult, dive],
  );

  let primaryLabel = 'Begin climb';
  let primaryAction = onStartDaily;
  if (dailyResult) {
    primaryLabel = 'See your climb';
    primaryAction = onViewResult;
  } else if (resumable) {
    primaryLabel = 'Resume climb';
    primaryAction = onResume;
  }

  let status: ReactNode;
  if (dailyResult) {
    status = (
      <>
        <span className="status-dot status-dot--done" />
        <span>
          <strong>Climb complete</strong> · {metresOf(dailyResult.score)} m ·{' '}
          {bandFor(dailyResult.score, dailyResult.answers).name} · next climb in{' '}
          <span className="num">{formatCountdown(nextIn)}</span>
        </span>
      </>
    );
  } else if (resumable) {
    status = (
      <>
        <span className="status-dot" />
        <span>
          <strong>Climb in progress</strong> · prompt {(run?.index ?? 0) + 1} of{' '}
          {PROMPTS_PER_DIVE}
        </span>
      </>
    );
  } else {
    status = (
      <>
        <span className="status-dot" />
        <span>
          Next climb in <strong className="num">{formatCountdown(nextIn)}</strong>
        </span>
      </>
    );
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero__copy">
          <div className="eyebrow reveal">
            Climb #{dive} · {diveDateLabel(dive)}
          </div>
          <h1 className="hero__title reveal reveal--1">GORILLION</h1>
          <p className="hero__tag reveal reveal--1">the daily climb</p>

          <div className="hero__metrics reveal reveal--2">
            <span>
              <b>{PROMPTS_PER_DIVE}</b> prompts
            </span>
            <span className="hero__sep" />
            <span>
              <b>{ANSWER_MS / 1000}</b> seconds each
            </span>
            <span className="hero__sep" />
            <span>rarer answers climb higher</span>
          </div>

          <div className="hero__cta reveal reveal--3">
            <button className="btn btn--primary btn--lg" onClick={primaryAction}>
              {primaryLabel}
              <span className="btn__glyph btn__glyph--lift">
                <IconArrowUp size={18} />
              </span>
            </button>
            <button className="btn btn--secondary btn--lg" onClick={onHowTo}>
              How to play
            </button>
          </div>

          <div className="hero__note reveal reveal--3">
            {status}
            {streak > 1 ? (
              <>
                <span className="hero__sep" />
                <span>
                  <strong>{streak}</strong>-day streak
                </span>
              </>
            ) : null}
            {crowd !== null ? (
              <>
                <span className="hero__sep" />
                <span>
                  <strong className="num">{crowd.toLocaleString('en-US')}</strong> climbed
                  today
                </span>
              </>
            ) : null}
          </div>

          {dailyResult ? (
            <button className="btn btn--plain" onClick={onUnlimited} style={{ marginLeft: -14 }}>
              <IconInfinity size={16} />
              Climb again in unlimited
            </button>
          ) : resumable ? null : (
            <button
              className="btn btn--plain btn--sm"
              onClick={onUnlimited}
              style={{ marginLeft: -14, marginTop: 2 }}
            >
              <IconInfinity size={16} />
              Practice in unlimited
            </button>
          )}
        </div>

        <aside className="ladder glass reveal reveal--2" aria-label="The climb">
          <div className="ladder__head">
            <div>
              <div className="eyebrow">The climb</div>
              <div className="caption" style={{ marginTop: 4 }}>
                Every point is ten metres.
              </div>
            </div>
            <div className="ladder__best">
              <div className="ladder__bestval">{metresOf(best)} m</div>
              <div className="ladder__bestkey">your best</div>
            </div>
          </div>

          <AltitudeRail score={best} showYou={best > 0} />
        </aside>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="title-sm">How a climb works</h2>
          <button className="btn btn--plain btn--sm" onClick={onOpenLog}>
            <IconList size={15} />
            Logbook
          </button>
        </div>

        <div className="bento">
          <article className="bento__card glass reveal reveal--1">
            <span className="bento__icon">
              <IconList size={17} />
            </span>
            <h3 className="bento__title">Seven prompts</h3>
            <p className="bento__text">
              The same seven for everyone, every day. No account, no download — just one climb.
            </p>
          </article>

          <article className="bento__card glass reveal reveal--2">
            <span className="bento__icon">
              <IconClock size={17} />
            </span>
            <h3 className="bento__title">25 seconds each</h3>
            <p className="bento__text">
              Three seconds to read, twenty-five to type one answer. The clock does not wait for you.
            </p>
          </article>

          <article className="bento__card glass reveal reveal--3">
            <span className="bento__icon">
              <IconLock size={17} />
            </span>
            <h3 className="bento__title">One climb a day</h3>
            <p className="bento__text">
              A new climb opens at 05:00 UTC. Unlimited mode is practice: it never touches your streak.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="title-sm">Scoring</h2>
          <span className="caption">Rarest at the top · today’s ceiling is {ceiling} pts</span>
        </div>
        <div className="glass" style={{ overflow: 'hidden' }}>
          <TierTable />
        </div>
      </section>

      <footer className="footer">
        <p className="footer__legal">
          Gorillion is a fan-made daily game for the Gorilla Tag community. Not affiliated with
          Another Axiom. Answer tiers are editorial judgments, not live statistics.
        </p>
        <div className="footer__right">
          <a
            className="footer__made"
            href="https://brodes.net"
            target="_blank"
            rel="noreferrer"
          >
            made by brodes
          </a>
          <span className="footer__meta">
            {PROMPT_COUNT.toLocaleString('en-US')} prompts · {CATEGORIES.length} categories · climb #{dive}
          </span>
          <div className="seg" role="group" aria-label="Appearance">
            {(['auto', 'light', 'dark'] as const).map((option) => (
              <button
                key={option}
                aria-pressed={appearance === option}
                onClick={() => onAppearance(option)}
              >
                {option === 'auto' ? 'Auto' : option === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
