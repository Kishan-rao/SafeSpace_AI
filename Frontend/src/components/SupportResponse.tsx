type SupportResponseProps = {
  response: string;
};

export function SupportResponse({ response }: SupportResponseProps) {
  return (
    <section className="panel support-panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Support response</p>
          <h3>Gentle reflection</h3>
        </div>
      </div>
      <div className="support-response">
        {response.split('\n').filter(Boolean).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <div className="disclaimer">
        <strong>Not medical advice</strong>
        <p>SafeSpace is a supportive prototype. If you might be in immediate danger, contact local emergency services or a trusted person right now.</p>
      </div>
    </section>
  );
}
