export type EmotionMetric = {
  label: string;
  value: number;
  description: string;
};

type EmotionBarProps = {
  metric: EmotionMetric;
};

export function EmotionBar({ metric }: EmotionBarProps) {
  const value = Math.round(Math.max(0, Math.min(100, metric.value)));

  return (
    <div className="emotion-row">
      <div className="emotion-row-head">
        <strong>{metric.label}</strong>
        <span>{value}%</span>
      </div>
      <div className="emotion-bar">
        <div className="emotion-bar-fill" style={{ width: `${value}%` }} />
      </div>
      <p className="emotion-row-meta">{metric.description}</p>
    </div>
  );
}
