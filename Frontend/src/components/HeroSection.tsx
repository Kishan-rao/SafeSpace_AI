type HeroSectionProps = {
  onDemoFill: () => void;
  onBreathingStart: () => void;
  moodLabel: string;
  stressScore: number;
  summary: string;
  sentiment: string;
  risk: string;
};

export function HeroSection({
  onDemoFill,
  onBreathingStart,
  moodLabel,
  stressScore,
  summary,
  sentiment,
  risk,
}: HeroSectionProps) {
  return (
    <section className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Reflect, understand, reset</p>
          <h2>Check in with yourself.</h2>
          <p className="hero-text">
            Write what is going on, optionally add a webcam expression cue, and get a grounded emotional snapshot with calming next steps.
          </p>
          <div className="hero-badges">
            <span>Text analysis</span>
            <span>Webcam cue</span>
            <span>Mood history</span>
          </div>
          <div className="toolbar">
            <button className="primary-button" type="button" onClick={onDemoFill}>
              Try demo check-in
            </button>
            <button className="ghost-button" type="button" onClick={onBreathingStart}>
              Open breathing reset
            </button>
          </div>
        </div>

        <aside className="hero-card">
          <p className="card-kicker">Current read</p>
          <div className="hero-score">
            <span>{moodLabel}</span>
            <strong>{stressScore}</strong>
          </div>
          <p className="hero-text">{summary}</p>
          <div className="hero-metrics">
            <div>
              <span>Sentiment</span>
              <strong>{sentiment}</strong>
            </div>
            <div>
              <span>Risk</span>
              <strong>{risk}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
