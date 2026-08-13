type EmotionCheckInProps = {
  value: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onOpenWebcam: () => void;
};

export function EmotionCheckIn({ value, onChange, onAnalyze, onOpenWebcam }: EmotionCheckInProps) {
  return (
    <section className="panel input-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Written check-in</p>
          <h3>What feels true right now?</h3>
        </div>
      </div>
      <label className="textarea-label" htmlFor="checkin-text">Your reflection</label>
      <textarea
        id="checkin-text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="I have been feeling..."
      />
      <div className="toolbar">
        <button className="primary-button" type="button" onClick={onAnalyze}>
          Analyze check-in
        </button>
        <button className="secondary-button" type="button" onClick={onOpenWebcam}>
          Start webcam
        </button>
      </div>
    </section>
  );
}
