import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { Mark, MissPill, TierPill, useNow } from '../components/Chrome';
import { CATEGORY_LABEL } from '../game/categories';
import { IconArrowRight, IconArrowUp, IconClose } from '../components/Icons';
import { ANSWER_MS, QUESTION_MS, READ_MS } from '../game/engine';
import { resolveAnswer } from '../game/text';
import { TIERS, metresOf } from '../game/tiers';
import type { Answer, Entry, Prompt, Run } from '../game/types';

type PlayProps = {
  run: Run;
  prompts: Prompt[];
  onChange: (run: Run) => void;
  onFinish: (entries: Entry[]) => void;
  onExit: () => void;
};

export function Play({ run, prompts, onChange, onFinish, onExit }: PlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestButtonRef = useRef<HTMLButtonElement>(null);
  const suggestDialogRef = useRef<HTMLDivElement>(null);
  const prompt = prompts[run.index];
  const now = useNow(80, run.phase !== 'feedback');

  const score = useMemo(
    () => run.entries.reduce((total, entry) => total + entry.points, 0),
    [run.entries],
  );

  const [timeNote, setTimeNote] = useState('');
  const committedRef = useRef<number | null>(null);
  const warnedRef = useRef(false);

  const questionEnd = run.startedAt + QUESTION_MS;
  const liveRemaining = Math.max(0, questionEnd - now);
  const remaining = run.suggestion
    ? Math.max(0, run.pausedRemaining ?? liveRemaining)
    : liveRemaining;
  const remainingSeconds = Math.ceil(remaining / 1000);
  const answerWindow = Math.max(1, QUESTION_MS - READ_MS);

  const commit = useCallback(
    (answer: Answer | null, timedOut: boolean) => {
      if (!prompt || run.phase !== 'answer') return;
      // A submit and the timeout tick can land together; only the first counts.
      if (committedRef.current === run.index) return;
      committedRef.current = run.index;
      const entry: Entry = {
        promptId: prompt.id,
        key: answer?.key ?? null,
        label: answer?.label ?? null,
        tier: answer?.tier ?? null,
        points: answer ? TIERS[answer.tier].points : 0,
        timedOut,
      };
      onChange({
        ...run,
        entries: [...run.entries, entry],
        phase: 'feedback',
        input: '',
        suggestion: null,
        pausedRemaining: null,
        error: null,
      });
    },
    [onChange, prompt, run],
  );

  // The read window closes on its own.
  useEffect(() => {
    if (run.phase === 'read' && now - run.startedAt >= READ_MS) {
      onChange({ ...run, phase: 'answer' });
    }
  }, [now, onChange, run]);

  // Running out of time locks a zero and moves on.
  useEffect(() => {
    if (run.phase === 'answer' && !run.suggestion && now >= run.startedAt + QUESTION_MS) {
      commit(null, true);
    }
  }, [now, run.phase, run.startedAt, run.suggestion, commit]);

  useEffect(() => {
    if (run.phase === 'answer') inputRef.current?.focus({ preventScroll: true });
  }, [run.phase, run.index]);

  // A new prompt set means a new run; the per-prompt commit lock starts clean.
  useEffect(() => {
    committedRef.current = null;
  }, [run.promptIds]);

  // The clock is visual only; announce the window and its last seconds.
  useEffect(() => {
    warnedRef.current = false;
    setTimeNote(
      run.phase === 'answer' ? `Answer window open. ${ANSWER_MS / 1000} seconds on the clock.` : '',
    );
  }, [run.phase, run.index]);

  useEffect(() => {
    if (run.phase !== 'answer' || run.suggestion || warnedRef.current || remaining <= 0) return;
    if (remaining <= 5000) {
      warnedRef.current = true;
      setTimeNote('Five seconds left.');
    }
  }, [remaining, run.phase, run.suggestion]);

  const advance = useCallback(() => {
    const next = run.index + 1;
    if (next >= prompts.length) {
      onFinish(run.entries);
      return;
    }
    onChange({
      ...run,
      index: next,
      phase: 'read',
      startedAt: Date.now(),
      input: '',
      suggestion: null,
      pausedRemaining: null,
      error: null,
    });
  }, [onChange, onFinish, prompts.length, run]);

  useEffect(() => {
    if (run.phase !== 'feedback') return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, run.phase]);

  const acceptSuggestion = useCallback(() => {
    if (!prompt || !run.suggestion) return;
    const answer = prompt.answers.find((candidate) => candidate.key === run.suggestion?.key);
    if (answer) commit(answer, false);
  }, [commit, prompt, run.suggestion]);

  // Close the suggestion and give the player back exactly the time they had
  // left when it opened. This is what keeps the clock from draining while the
  // word bank is being checked.
  const resumeFromSuggestion = useCallback(
    (input?: string) => {
      const left = Math.max(
        0,
        Math.min(QUESTION_MS, run.pausedRemaining ?? remaining),
      );
      onChange({
        ...run,
        ...(input === undefined ? {} : { input }),
        suggestion: null,
        pausedRemaining: null,
        startedAt: Date.now() - (QUESTION_MS - left),
        error: null,
      });
    },
    [onChange, remaining, run],
  );

  const dismissSuggestion = useCallback(() => {
    if (!run.suggestion) return;
    resumeFromSuggestion();
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, [resumeFromSuggestion, run.suggestion]);

  useEffect(() => {
    if (!run.suggestion) return undefined;
    suggestButtonRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        // Enter activates the focused button. Only the Use button should
        // accept; Keep typing must be allowed to run its own click handler.
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('.suggestpop__keep')) return;
        event.preventDefault();
        acceptSuggestion();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        dismissSuggestion();
      } else if (event.key === 'Tab') {
        const dialog = suggestDialogRef.current;
        if (!dialog) return;
        const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'));
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (!first || !last) return;
        if (!dialog.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [acceptSuggestion, dismissSuggestion, run.suggestion]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prompt || run.phase !== 'answer') return;

    const raw = run.input.trim();
    if (!raw) return;

    if (run.suggestion) {
      acceptSuggestion();
      return;
    }

    const resolution = resolveAnswer(prompt, raw);
    if (resolution.status === 'hit') {
      commit(resolution.answer, false);
      return;
    }
    if (resolution.status === 'suggest') {
      onChange({
        ...run,
        suggestion: { key: resolution.answer.key, label: resolution.answer.label },
        pausedRemaining: remaining,
        error: null,
      });
      return;
    }
    onChange({
      ...run,
      suggestion: null,
      error: 'the bank does not know that one — try another',
    });
  };

  const entry = run.entries[run.index];

  const lastEntry = run.entries[run.entries.length - 1];
  const outcome =
    run.phase === 'feedback' && lastEntry
      ? lastEntry.tier
        ? `${TIERS[lastEntry.tier].name}. ${lastEntry.label ?? 'Answer'}. plus ${lastEntry.points} points.`
        : 'Out of time. No points.'
      : '';

  if (!prompt) {
    return (
      <main className="play">
        <div className="play__center">
          <div className="promptcard">
            <p className="body">This climb has lost its prompts. Return home to start a new one.</p>
            <button className="btn btn--primary" onClick={onExit}>
              Back to the forest floor
            </button>
          </div>
        </div>
      </main>
    );
  }

  const timerPercent =
    run.phase === 'read'
      ? 100
      : Math.max(0, Math.min(100, (remaining / answerWindow) * 100));
  const low = run.phase === 'answer' && !run.suggestion && remainingSeconds <= 8;

  return (
    <main className="play">
      <div className="topbar glass">
        <div className="topbar__brand" style={{ gap: 6 }}>
          <button className="btn btn--icon" onClick={onExit} aria-label="Leave the climb">
            <IconClose size={16} />
          </button>
          <Mark size={15} />
          <span className="topbar__word">Gorillion</span>
        </div>

        <div className="progressdots" aria-label={`Prompt ${run.index + 1} of ${prompts.length}`}>
          {prompts.map((item, index) => {
            const done = run.entries[index];
            const style = done?.tier
              ? ({ '--tier': TIERS[done.tier].color } as CSSProperties)
              : undefined;
            const classes = ['pdot'];
            if (done) classes.push('pdot--done');
            else if (index === run.index && run.phase !== 'feedback') classes.push('pdot--now');
            return <span key={item.id} className={classes.join(' ')} style={style} />;
          })}
        </div>

        <div className="hud">
          <div className="hud__item">
            <span className="hud__key">Altitude</span>
            <span className="hud__val">
              {metresOf(score)}
              <small>m</small>
            </span>
          </div>
        </div>
      </div>

      {run.phase !== 'feedback' ? (
        <div className="play__timer">
          <div className="timerline">
            <div
              className={[
                'timerline__fill',
                run.phase === 'read' ? 'timerline__fill--read' : '',
                low ? 'timerline__fill--low' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ '--p': `${run.phase === 'read' ? 100 : timerPercent}%` } as CSSProperties}
            />
          </div>
        </div>
      ) : null}

      <div className="play__center" aria-hidden={run.suggestion ? true : undefined}>
        <div className="promptcard">
          <div className="prompt__meta">
            <span className="eyebrow">
              Gorilla Tag · {CATEGORY_LABEL[prompt.category]} · Prompt {run.index + 1} of {prompts.length}
            </span>
            {run.phase !== 'feedback' ? (
              <span className={low ? 'clockchip clockchip--low' : 'clockchip'}>
                {run.suggestion ? 'paused' : run.phase === 'read' ? 'read it' : `${remainingSeconds}s`}
              </span>
            ) : null}
            <span className="caption" style={{ marginLeft: 'auto' }}>
              {run.phase === 'feedback' ? 'locked in' : 'one answer · rarer climbs higher'}
            </span>
          </div>

          <h1 className="prompt__text">{prompt.text}</h1>

          {run.phase === 'feedback' && entry ? (
            <div className="feedback">
              <div className="feedback__top">
                {entry.tier ? <TierPill tier={entry.tier} size="lg" /> : <MissPill size="lg" />}
                {entry.label ? (
                  <span className="feedback__quote">
                    <span>{entry.label}</span>
                  </span>
                ) : null}
              </div>

              <div className="feedback__pts">
                {entry.points > 0 ? `+${entry.points}` : '0'}
                <sup>pts</sup>
              </div>

              <p className="feedback__line">
                {entry.tier
                  ? TIERS[entry.tier].line
                  : 'The clock took that one. The tree is unforgiving.'}
              </p>

              <div className="feedback__actions">
                <button className="btn btn--primary" onClick={advance}>
                  {run.index + 1 >= prompts.length ? 'Summit' : 'Climb'}
                  <span className="btn__glyph btn__glyph--lift">
                    <IconArrowUp size={17} />
                  </span>
                </button>
                <span className="caption">or press return</span>
              </div>
            </div>
          ) : (
            <form className="answerform" onSubmit={handleSubmit}>
              <div className={run.error ? 'field field--invalid' : 'field'}>
                <input
                  ref={inputRef}
                  value={run.input}
                  onChange={(event) => {
                    if (run.suggestion) {
                      resumeFromSuggestion(event.target.value);
                    } else {
                      onChange({
                        ...run,
                        input: event.target.value,
                        suggestion: null,
                        error: null,
                      });
                    }
                  }}
                  placeholder={run.phase === 'read' ? 'Read it first…' : 'Type one answer'}
                  disabled={run.phase !== 'answer'}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={64}
                  aria-label="Your answer"
                  aria-invalid={Boolean(run.error)}
                />
                <button
                  className="field__send"
                  type="submit"
                  disabled={!run.input.trim() || run.phase !== 'answer'}
                  aria-label="Send answer"
                >
                  <IconArrowRight size={18} />
                </button>
              </div>

              <div className="answerform__foot">
                {run.error ? (
                  <span className="formnote formnote--bad" role="alert">
                    {run.error}
                  </span>
                ) : (
                  <span className="formnote">
                    <span className="kbd">return</span> to send
                  </span>
                )}
                <span className="caption">read the prompt while the bar fills</span>
              </div>
            </form>
          )}
        </div>
      </div>
      {run.suggestion ? (
        <div
          ref={suggestDialogRef}
          className="suggestpop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="suggest-title"
          aria-describedby="suggest-desc"
        >
          <div className="suggestpop__card">
            <span className="eyebrow">Word bank match</span>
            <h2 className="suggestpop__title" id="suggest-title">
              Did you mean <b>“{run.suggestion.label}”</b>?
            </h2>
            <p className="suggestpop__text" id="suggest-desc">
              “{run.suggestion.label}” is the answer it may match. The clock is paused while
              you decide.
            </p>
            <div className="suggestpop__actions">
              <button
                ref={suggestButtonRef}
                type="button"
                className="btn btn--primary"
                onClick={acceptSuggestion}
              >
                Use “{run.suggestion.label}”
                <span className="btn__glyph">
                  <IconArrowRight size={16} />
                </span>
              </button>
              <button
                type="button"
                className="btn btn--secondary suggestpop__keep"
                onClick={dismissSuggestion}
              >
                Keep typing
              </button>
            </div>
            <p className="suggestpop__hint">
              <span className="kbd">return</span> to use it
              <span className="hero__sep" />
              <span className="kbd">esc</span> to keep typing
            </p>
          </div>
        </div>
      ) : null}

      <span className="sr-only" aria-live="polite">
        {run.suggestion ? 'Clock paused while you choose an answer.' : ''}
      </span>
      <span className="sr-only" aria-live="polite">
        {timeNote}
      </span>
      <span className="sr-only" aria-live="polite">
        {`${outcome} Score ${score} points, altitude ${metresOf(score)} metres`}
      </span>
    </main>
  );
}
