import type { RefObject } from 'react';

type ConfidenceEntry = {
  label: string;
  value: number;
};

type WebcamPanelProps = {
  cameraStatus: string;
  cameraMessage: string;
  expressionOutput: string;
  expressionHint: string;
  onStart: () => void;
  onStop: () => void;
  onCapture: () => void | Promise<void>;
  videoRef: RefObject<HTMLVideoElement | null>;
  confidenceEntries: ConfidenceEntry[];
  dominantExpression: string;
};

export function WebcamPanel({
  cameraStatus,
  cameraMessage,
  expressionOutput,
  expressionHint,
  onStart,
  onStop,
  onCapture,
  videoRef,
  confidenceEntries,
  dominantExpression,
}: WebcamPanelProps) {
  const isActive = cameraStatus === 'active';

  return (
    <section className="panel webcam-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Expression cue</p>
          <h3>Optional webcam signal</h3>
        </div>
        <span className="status-pill">{cameraStatus}</span>
      </div>

      <div className="camera-frame">
        <video id="webcamVideo" ref={videoRef} autoPlay muted playsInline className={isActive ? '' : 'hidden'} />
        {!isActive && (
          <div className="camera-overlay">
            <strong>{cameraMessage}</strong>
            <p>{expressionHint}</p>
          </div>
        )}
      </div>

      <div className="camera-actions">
        <button className="secondary-button" type="button" onClick={onStart}>Start</button>
        <button className="ghost-button" type="button" onClick={onCapture}>Capture cue</button>
        <button className="ghost-button" type="button" onClick={onStop}>Stop</button>
      </div>

      <div className="expression-result">
        <span>Dominant expression</span>
        <strong>{expressionOutput}</strong>
        <p>Dashboard mood: {dominantExpression}</p>
      </div>

      <div className="expression-ai-card">
        <div className="expression-ai-header">
          <div>
            <p className="section-label">Confidence</p>
            <h4>Signal reliability</h4>
          </div>
        </div>
        <div className="expression-confidence-list">
          {confidenceEntries.map((entry) => (
            <div className="confidence-row" key={entry.label}>
              <label>{entry.label}</label>
              <div className="confidence-track">
                <div className="confidence-fill" style={{ width: `${Math.round(entry.value)}%` }} />
              </div>
              <span className="confidence-value">{Math.round(entry.value)}%</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
