const moods = [
  'I feel calm and steady today.',
  'I feel anxious and overstimulated.',
  'I feel tired, low, and disconnected.',
  'I feel hopeful but still under pressure.',
];

type MoodSelectorProps = {
  onSelect: (text: string) => void;
};

export function MoodSelector({ onSelect }: MoodSelectorProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="section-label">Quick moods</p>
          <h3>Start from a prompt</h3>
        </div>
      </div>
      <div className="chip-row">
        {moods.map((mood) => (
          <button className="chip" type="button" key={mood} onClick={() => onSelect(mood)}>
            {mood}
          </button>
        ))}
      </div>
    </section>
  );
}
