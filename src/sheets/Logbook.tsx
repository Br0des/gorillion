import { Sheet } from '../components/Chrome';
import { dailyResults, statsOf, streakOf } from '../game/store';
import { bandFor, metresOf } from '../game/tiers';
import type { Result } from '../game/types';

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

export function Logbook({
  open,
  onClose,
  results,
  todayDive,
}: {
  open: boolean;
  onClose: () => void;
  results: Result[];
  todayDive: number;
}) {
  const stats = statsOf(results);
  const streak = streakOf(results, todayDive);
  const history = dailyResults(results).slice(0, 12);

  return (
    <Sheet open={open} onClose={onClose} kicker="This browser" title="Logbook">
      <div className="stats">
        <div className="stat">
          <span className="stat__v">{streak}</span>
          <span className="stat__k">day streak</span>
        </div>
        <div className="stat">
          <span className="stat__v">{stats.played}</span>
          <span className="stat__k">climbs</span>
        </div>
        <div className="stat">
          <span className="stat__v">{metresOf(stats.best)}</span>
          <span className="stat__k">best metres</span>
        </div>
        <div className="stat">
          <span className="stat__v">{metresOf(stats.average)}</span>
          <span className="stat__k">average metres</span>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="empty">
          <span className="empty__title">No climbs yet</span>
          <span className="small">Today’s climb is waiting at the forest floor.</span>
        </div>
      ) : (
        <>
          <div className="sheet__sub">Recent climbs</div>
          <div className="history">
            {history.map((result) => (
              <div className="history__row" key={result.id}>
                <span className="history__dive">#{result.dive}</span>
                <div className="history__mid">
                  <span className="history__m">{metresOf(result.score)} m</span>
                  <span className="history__band">
                    {bandFor(result.score, result.answers).name}
                  </span>
                </div>
                <span className="history__when">{dateFormat.format(new Date(result.at))}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="caption" style={{ marginTop: 24 }}>
        The logbook lives in this browser. Clearing site data clears the logbook, and there is no
        account to sign back into.
      </p>
    </Sheet>
  );
}
