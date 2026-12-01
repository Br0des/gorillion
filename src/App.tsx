import { useCallback, useEffect, useMemo, useState } from 'react';
import { Backdrop } from './components/Backdrop';
import { Mark, Toast, useNow } from './components/Chrome';
import { IconHelp, IconList } from './components/Icons';
import { Home } from './screens/Home';
import { Play } from './screens/Play';
import { Results } from './screens/Results';
import { HowTo } from './sheets/HowTo';
import { Logbook } from './sheets/Logbook';
import { Vault } from './sheets/Vault';
import {
  PROMPTS_PER_DIVE,
  PROMPT_BY_ID,
  ceilingOfPromptIds,
  diveNumberAt,
  divePrompts,
  makeId,
  msUntilReset,
  promptsForRun,
  resultCeiling,
  shareText,
  unlimitedPrompts,
} from './game/engine';
import {
  dailyResultFor,
  isStaleRun,
  loadProfile,
  loadRun,
  saveProfile,
  saveRun,
  statsOf,
  streakOf,
} from './game/store';
import { loadCrowd, recordClimb } from './game/crowd';
import { MAX_SCORE } from './game/tiers';
import type { Appearance, Entry, Profile, Result, Run } from './game/types';

type Screen = 'home' | 'play' | 'results';
type SheetKind = 'how' | 'log' | 'vault' | null;

function restoreRun(stored: Run | null, profile: Profile): Run | null {
  if (!stored) return null;
  if (stored.promptIds.length !== PROMPTS_PER_DIVE) return null;
  if (!stored.promptIds.every((id) => PROMPT_BY_ID.has(id))) return null;
  if (stored.index < 0 || stored.index >= stored.promptIds.length) return null;
  if (stored.mode === 'daily') {
    if (stored.dive !== diveNumberAt()) return null;
    if (dailyResultFor(profile.results, stored.dive)) return null;
  }
  if (isStaleRun(stored)) return null;
  return stored;
}

function newRun(mode: Run['mode'], dive: number, promptIds: string[]): Run {
  return {
    mode,
    dive,
    promptIds,
    index: 0,
    phase: 'read',
    startedAt: Date.now(),
    entries: [],
    input: '',
    suggestion: null,
    pausedRemaining: null,
    error: null,
  };
}

export default function App() {
  const [initial] = useState(() => ({ profile: loadProfile(), run: loadRun() }));
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [run, setRun] = useState<Run | null>(() => restoreRun(initial.run, initial.profile));
  const [screen, setScreen] = useState<Screen>('home');
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [viewing, setViewing] = useState<Result | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [crowd, setCrowd] = useState<number | null>(null);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const now = useNow(1000, screen !== 'play');
  // One daily clock: the same tick drives the countdown and the dive number.
  const dive = useMemo(() => diveNumberAt(now), [now]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    const id = window.setTimeout(() => saveRun(run), 250);
    return () => window.clearTimeout(id);
  }, [run]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const theme = profile.appearance === 'auto' ? (systemDark ? 'dark' : 'light') : profile.appearance;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let alive = true;
    void loadCrowd().then((count) => {
      if (alive && count !== null) setCrowd(count);
    });
    return () => {
      alive = false;
    };
  }, []);

  const countThisClimb = useCallback(() => {
    void recordClimb().then((count) => {
      if (count !== null) setCrowd(count);
    });
  }, []);

  useEffect(() => {
    if (run && run.mode === 'daily' && run.dive !== diveNumberAt()) {
      setRun(null);
      setScreen('home');
    }
  }, [run, dive]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const dailyResult = useMemo(
    () => dailyResultFor(profile.results, dive),
    [profile.results, dive],
  );
  const stats = useMemo(() => statsOf(profile.results), [profile.results]);
  const streak = useMemo(() => streakOf(profile.results, dive), [profile.results, dive]);

  const shownResult = useMemo(() => {
    if (viewing) return viewing;
    if (dailyResult) return dailyResult;
    return profile.results.length ? (profile.results[profile.results.length - 1] ?? null) : null;
  }, [viewing, dailyResult, profile.results]);

  const progress = useMemo(() => {
    if (screen === 'play' && run) {
      const live = run.entries.reduce((total, entry) => total + entry.points, 0);
      return Math.min(1, live / Math.max(1, ceilingOfPromptIds(run.promptIds)));
    }
    const source = screen === 'results' ? shownResult : dailyResult;
    if (!source) return Math.min(1, stats.best / MAX_SCORE);
    return Math.min(1, source.score / Math.max(1, resultCeiling(source)));
  }, [screen, run, shownResult, dailyResult, stats.best]);

  const startDaily = useCallback(() => {
    // Read the clock at the click, not from state that may predate the 05:00 reset.
    const current = diveNumberAt();
    const prompts = divePrompts(current);
    setRun(newRun('daily', current, prompts.map((prompt) => prompt.id)));
    setViewing(null);
    setScreen('play');
    countThisClimb();
  }, [countThisClimb]);

  const resume = useCallback(() => {
    setRun((current) => {
      if (!current || current.phase === 'feedback') return current;
      // Coming back to a climb pauses it: the current prompt gets its clock back.
      return {
        ...current,
        phase: 'read',
        startedAt: Date.now(),
        input: '',
        suggestion: null,
        pausedRemaining: null,
        error: null,
      };
    });
    setViewing(null);
    setScreen('play');
  }, []);

  const startUnlimited = useCallback(() => {
    const prompts = unlimitedPrompts();
    setRun(newRun('unlimited', diveNumberAt(), prompts.map((prompt) => prompt.id)));
    setViewing(null);
    setScreen('play');
    countThisClimb();
  }, [countThisClimb]);

  const finish = useCallback(
    (entries: Entry[]) => {
      if (!run) return;
      const score = entries.reduce((total, entry) => total + entry.points, 0);
      const result: Result = {
        id: makeId(),
        mode: run.mode,
        dive: run.dive,
        at: Date.now(),
        score,
        answers: entries,
      };
      setProfile((previous) => {
        const kept =
          run.mode === 'daily'
            ? previous.results.filter(
                (item) => !(item.mode === 'daily' && item.dive === run.dive),
              )
            : previous.results;
        return { ...previous, results: [...kept, result] };
      });
      setViewing(result);
      setRun(null);
      setScreen('results');
    },
    [run],
  );

  const share = useCallback(async () => {
    if (!shownResult) return;
    const text = shareText(shownResult);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Gorillion', text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setToast('Result copied to clipboard');
    } catch {
      setToast('Could not copy — share sheets are unavailable here');
    }
  }, [shownResult]);

  const closeSheet = useCallback(() => setSheet(null), []);
  const goHome = useCallback(() => {
    setScreen('home');
    setViewing(null);
  }, []);
  const setAppearance = useCallback((appearance: Appearance) => {
    setProfile((previous) => ({ ...previous, appearance }));
  }, []);

  // A run can be cleared from under the play screen at the 05:00 reset; never
  // leave the player on a blank screen.
  const view: Screen = screen === 'play' && !run ? 'home' : screen;

  useEffect(() => {
    // The page scrolls on <body> (not the window) in this layout.
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [view]);

  return (
    <div className="app">
      <Backdrop progress={progress} light={theme === 'light'} />

      {view !== 'play' ? (
        <header className="topbar glass">
          <button className="topbar__brand" onClick={goHome} aria-label="Gorillion home">
            <Mark size={15} />
            <span className="topbar__word">Gorillion</span>
          </button>
          <div className="topbar__actions">
            <button
              className="btn btn--icon"
              onClick={() => setSheet('log')}
              aria-label="Open logbook"
            >
              <IconList size={17} />
            </button>
            <button
              className="btn btn--plain"
              onClick={() => setSheet('how')}
              aria-label="How to play"
            >
              <IconHelp size={17} />
              <span className="topbar__label">How to play</span>
            </button>
            {view === 'results' ? (
              <button className="btn btn--secondary btn--sm" onClick={goHome}>
                Home
              </button>
            ) : null}
          </div>
        </header>
      ) : null}

      {view === 'home' ? (
        <Home
          dive={dive}
          nextIn={msUntilReset(now)}
          dailyResult={dailyResult}
          run={run}
          best={stats.best}
          streak={streak}
          crowd={crowd}
          appearance={profile.appearance}
          onStartDaily={startDaily}
          onResume={resume}
          onUnlimited={startUnlimited}
          onViewResult={() => {
            if (!dailyResult) return;
            setViewing(dailyResult);
            setScreen('results');
          }}
          onHowTo={() => setSheet('how')}
          onOpenLog={() => setSheet('log')}
          onAppearance={setAppearance}
        />
      ) : null}

      {view === 'play' && run ? (
        <Play
          run={run}
          prompts={promptsForRun(run.promptIds)}
          onChange={setRun}
          onFinish={finish}
          onExit={() => setScreen('home')}
        />
      ) : null}

      {view === 'results' && shownResult ? (
        <Results
          result={shownResult}
          nextIn={msUntilReset(now)}
          onShare={share}
          onVault={() => setSheet('vault')}
          onUnlimited={startUnlimited}
          onHome={goHome}
        />
      ) : null}

      <HowTo open={sheet === 'how'} onClose={closeSheet} />
      <Logbook open={sheet === 'log'} onClose={closeSheet} results={profile.results} todayDive={dive} />
      {shownResult ? (
        <Vault open={sheet === 'vault'} onClose={closeSheet} result={shownResult} />
      ) : null}
      <Toast message={toast} />
    </div>
  );
}
