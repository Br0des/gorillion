import { Sheet, TierTable } from '../components/Chrome';
import { IconChevronRight } from '../components/Icons';
import { BANDS, MAX_SCORE, metresOf } from '../game/tiers';
import { BANK_CYCLE_DAYS } from '../game/engine';

const RULES: Array<{ title: string; text: string }> = [
  {
    title: 'Seven prompts, one climb',
    text: 'The same seven prompts for everyone, every day. A new climb opens at 05:00 UTC.',
  },
  {
    title: 'Twenty-five seconds each',
    text: 'Three seconds to read, twenty-five to type one answer. Send late and it does not count; run out and the prompt scores zero.',
  },
  {
    title: 'One answer per prompt',
    text: 'If the bank does not know what you typed, you lose seconds, not points. Try again while the clock runs.',
  },
  {
    title: 'Spelling is forgiven',
    text: 'When it offers the word you meant, press return to send it. If the suggestion is wrong, change it — the clock keeps running.',
  },
  {
    title: 'Rarer is higher',
    text: `Every point is ten metres of climb. Obvious answers keep you near the floor; rare ones take you to the canopy. ${MAX_SCORE} points is the bank maximum; each climb’s ceiling depends on its seven prompts, so most climbs top out lower.`,
  },
  {
    title: 'One climb a day',
    text: 'Finish the climb and it is locked until the next one opens. Unlimited mode is practice, and it never touches your streak.',
  },
  {
    title: 'Only your answers',
    text: 'The bank knows every valid answer, but the game never reveals another player’s answer. You see what you typed, and the spelling fix you confirm — nothing else.',
  },
];

const TIPS = [
  'Use the three seconds before the clock to read the prompt properly.',
  'Your first answer is the lobby’s first answer. Look one step further.',
  'Try the rare answer first: a miss costs seconds, not points.',
  '“Too Clever” is the trap. It feels rare and scores 15.',
  'With ten seconds left, send the obvious answer. Ten points beats zero.',
  'Two gorillion answers and five deep cuts is 625. That is the first top-band climb.',
  'A climb tops out at the sum of its seven best answers. Most days cannot reach 625.',
  `Prompts come from ten categories. A full rotation is ${BANK_CYCLE_DAYS} days, then it reshuffles.`,
];

export function HowTo({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} kicker="Gorillion" title="How to play">
      <p className="body" style={{ marginBottom: 24 }}>
        Seven Gorilla Tag prompts. Twenty-five seconds each. One answer per prompt, and the rarer
        your answer, the higher you climb.
      </p>

      <div className="rules">
        {RULES.map((rule, index) => (
          <div className="rule" key={rule.title}>
            <span className="rule__n">{String(index + 1).padStart(2, '0')}</span>
            <p className="rule__t">
              <b>{rule.title}.</b> {rule.text}
            </p>
          </div>
        ))}
      </div>

      <div className="sheet__sub">Scoring</div>
      <p className="tiernote">
        Each answer lands in one of six tiers. The tier is set per prompt, not by how many people
        typed it — so the answer that feels clever can still be the one everyone gave.
      </p>
      <div
        className="glass glass--flat"
        style={{ borderRadius: 'var(--r-md)', overflow: 'hidden' }}
      >
        <TierTable />
      </div>

      <div className="sheet__sub">Bands</div>
      <p className="tiernote">
        One in a Gorillion starts at 625 points — the first score two gorillion answers can reach
        (2 × 100 + 5 × 85).
      </p>
      <div className="history">
        {[...BANDS].reverse().map((band) => (
          <div
            className="history__row"
            key={band.name}
            style={{ gridTemplateColumns: 'minmax(0, 1fr) auto' }}
          >
            <span className="history__m">{band.name}</span>
            <span className="history__when num">
              {band.min}–{band.max} pts · {metresOf(band.min)}–{metresOf(band.max)} m
            </span>
          </div>
        ))}
      </div>

      <div className="sheet__sub">Tips from the canopy</div>
      <div className="tips">
        {TIPS.map((tip) => (
          <p className="tip" key={tip}>
            <IconChevronRight size={14} />
            <span>{tip}</span>
          </p>
        ))}
      </div>

      <p className="caption" style={{ marginTop: 28 }}>
        Gorillion is fan-made and not affiliated with Another Axiom. Tiers are editorial judgments,
        not live statistics.
      </p>
    </Sheet>
  );
}
