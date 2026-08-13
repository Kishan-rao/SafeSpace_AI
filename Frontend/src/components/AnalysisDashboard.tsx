type MoodEntry = {
  stress: number;
  mood: string;
  sentiment: number;
  createdAt: string;
};

type AnalysisDashboardProps = {
  dominantEmotion: string;
  sentimentScore: number;
  stressIndex: number;
  supportMode: string;
  moodHistory: MoodEntry[];
};

function pointsFor(history: MoodEntry[]) {
  const entries = history.slice(-7);
  if (entries.length === 0) return '';

  return entries
    .map((entry, index) => {
      const x = 28 + index * (344 / Math.max(entries.length - 1, 1));
      const y = 152 - (Math.max(0, Math.min(100, entry.stress)) / 100) * 118;
      return `${x},${y}`;
    })
    .join(' ');
}

export function AnalysisDashboard({
  dominantEmotion,
  sentimentScore,
  stressIndex,
  supportMode,
  moodHistory,
}: AnalysisDashboardProps) {
  const linePoints = pointsFor(moodHistory);

  return (
    <section className="panel dashboard-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Dashboard</p>
          <h3>Analysis summary</h3>
        </div>
        <span className="status-pill">{supportMode}</span>
      </div>

      <div className="analysis-cards">
        <div className="stat-card">
          <span>Dominant mood</span>
          <strong>{dominantEmotion}</strong>
        </div>
        <div className="stat-card">
          <span>Sentiment</span>
          <strong>{sentimentScore}%</strong>
        </div>
        <div className="stat-card">
          <span>Stress</span>
          <strong>{stressIndex}%</strong>
        </div>
        <div className="stat-card">
          <span>History</span>
          <strong>{moodHistory.length}</strong>
        </div>
      </div>

      <div className="mood-chart-card">
        <div className="mood-chart-header">
          <div>
            <p className="section-label">Trend</p>
            <h4>Recent stress index</h4>
          </div>
          <div className="mood-legend">
            <span className="mood-legend-pill mood-legend-positive">Low</span>
            <span className="mood-legend-pill mood-legend-neutral">Mid</span>
            <span className="mood-legend-pill mood-legend-negative">High</span>
          </div>
        </div>
        <div className="line-graph-wrapper">
          <svg className="line-graph-svg" viewBox="0 0 400 180" role="img" aria-label="Mood trend">
            {[40, 80, 120, 160].map((y) => (
              <line key={y} className="graph-grid-line" x1="24" x2="376" y1={y} y2={y} />
            ))}
            {linePoints ? (
              <polyline className="graph-trend-line" fill="none" points={linePoints} />
            ) : (
              <text className="graph-x-label" x="32" y="92">Analyze a check-in to start the trend.</text>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
}
