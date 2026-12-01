import type { CSSProperties } from 'react';
import { ALTITUDE_MARKS, MAX_SCORE, formatMetres, metresOf } from '../game/tiers';

export function AltitudeRail({
  score,
  showYou = true,
  className = '',
}: {
  score: number;
  showYou?: boolean;
  className?: string;
}) {
  const fill = Math.max(0, Math.min(1, score / MAX_SCORE));

  return (
    <div
      className={`rail ${className}`.trim()}
      style={{ '--fill': fill, '--you': fill } as CSSProperties}
      role="img"
      aria-label={`Altitude ${metresOf(score)} metres of ${metresOf(MAX_SCORE)}`}
    >
      <div className="rail__track" />
      <div className="rail__fill" />
      <div className="rail__marks" aria-hidden="true">
        {ALTITUDE_MARKS.map((mark) => (
          <div
            key={mark.m}
            className={mark.m === MAX_SCORE * 10 ? 'rail__mark rail__mark--top' : 'rail__mark'}
          >
            <span className="rail__name">{mark.name}</span>
            <span className="rail__m">{formatMetres(mark.m)}</span>
          </div>
        ))}
      </div>
      {showYou ? (
        <div className="rail__you" aria-hidden="true">
          <span className="rail__dot" />
        </div>
      ) : null}
    </div>
  );
}
