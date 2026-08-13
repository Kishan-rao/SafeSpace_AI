import { useEffect, useState } from 'react';

type BreathingPanelProps = {
  onClose: () => void;
};

export function BreathingPanel({ onClose }: BreathingPanelProps) {
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPhase((current) => (current === 'inhale' ? 'exhale' : 'inhale'));
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="breathing-overlay" role="dialog" aria-modal="true" aria-label="Breathing reset">
      <div className="breathing-panel">
        <button className="icon-button close-breathing" type="button" onClick={onClose} aria-label="Close breathing panel">
          x
        </button>
        <p className="section-label">Breathing reset</p>
        <h3>{phase === 'inhale' ? 'Breathe in' : 'Breathe out'}</h3>
        <div className={`breathing-circle ${phase}`}>
          <p className="breathing-text">{phase === 'inhale' ? 'Inhale' : 'Exhale'}</p>
        </div>
        <p className="hero-text">Follow the circle for a few slow rounds.</p>
      </div>
    </div>
  );
}
