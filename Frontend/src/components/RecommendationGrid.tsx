import type { Recommendation } from '../utils/analyzeText';

type RecommendationGridProps = {
  recommendations: Recommendation[];
};

export function RecommendationGrid({ recommendations }: RecommendationGridProps) {
  return (
    <section className="panel recommendations-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Next steps</p>
          <h3>Calming recommendations</h3>
        </div>
      </div>
      <div className="recommendation-grid">
        {recommendations.map((recommendation) => (
          <article className="recommendation-card" key={recommendation.title}>
            <span className="tag">{recommendation.tag}</span>
            <strong>{recommendation.title}</strong>
            <p>{recommendation.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
