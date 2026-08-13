import { EmotionBar, type EmotionMetric } from './EmotionBar';

type EmotionIntensitySectionProps = {
  isAnalyzed: boolean;
  metrics: EmotionMetric[];
};

export function EmotionIntensitySection({ isAnalyzed, metrics }: EmotionIntensitySectionProps) {
  const visibleMetrics = isAnalyzed
    ? metrics
    : [
        { label: 'Sentiment Depth', value: 50, description: 'Run a check-in to populate this signal.' },
        { label: 'Distress Index', value: 34, description: 'A combined text and expression estimate will appear here.' },
        { label: 'Mental Clarity', value: 68, description: 'Baseline clarity is estimated after analysis.' },
      ];

  return (
    <section className="emotion-spectrum-card">
      <div className="emotion-spectrum-header">
        <div>
          <p className="section-label">Emotion spectrum</p>
          <h3>Intensity signals</h3>
        </div>
        <span className="small-note">{isAnalyzed ? 'Updated' : 'Waiting'}</span>
      </div>
      <div className="emotion-spectrum-list">
        {visibleMetrics.map((metric) => (
          <EmotionBar key={metric.label} metric={metric} />
        ))}
      </div>
    </section>
  );
}
