export type Recommendation = {
  tag: string;
  title: string;
  text: string;
};

type AnalyzeResult = {
  emotion: string;
  stress: number;
  sentiment: number;
  risk: string;
  support: string;
  response: string;
  recommendations: Recommendation[];
};

export const recommendationLibrary: Record<'low' | 'medium' | 'high', Recommendation[]> = {
  low: [
    { tag: 'Maintain', title: 'Keep the rhythm', text: 'Do one small action that protects your steadiness today.' },
    { tag: 'Reflect', title: 'Name what helped', text: 'Write down one thing that made the day easier.' },
    { tag: 'Connect', title: 'Share a moment', text: 'Send a short check-in to someone you trust.' },
    { tag: 'Rest', title: 'Close gently', text: 'Give yourself a short transition before the next task.' },
  ],
  medium: [
    { tag: 'Ground', title: 'Orient to now', text: 'Name five things you can see and slow your breathing.' },
    { tag: 'Prioritize', title: 'Pick one next step', text: 'Choose the smallest useful task and pause the rest.' },
    { tag: 'Support', title: 'Ask for backup', text: 'Tell a trusted person what kind of help would be useful.' },
    { tag: 'Reset', title: 'Lower stimulation', text: 'Step away from screens or noise for ten minutes.' },
  ],
  high: [
    { tag: 'Safety', title: 'Do not stay alone with it', text: 'Reach out to a trusted person or local emergency support if safety feels uncertain.' },
    { tag: 'Stabilize', title: 'Reduce demand', text: 'Pause nonessential tasks and focus on immediate grounding.' },
    { tag: 'Care', title: 'Use professional support', text: 'Contact a counselor, clinician, or crisis line if distress is intense.' },
    { tag: 'Body', title: 'Return to basics', text: 'Drink water, sit somewhere safe, and breathe slowly for one minute.' },
  ],
};

export function analyzeText(text: string): AnalyzeResult {
  const lower = text.toLowerCase();
  const highWords = ['panic', 'hopeless', 'unsafe', 'harm', 'suicide', 'crisis', 'desperate'];
  const stressWords = ['anxious', 'overwhelmed', 'tired', 'deadline', 'stress', 'afraid', 'pressure', 'angry'];
  const positiveWords = ['calm', 'hopeful', 'good', 'happy', 'grateful', 'steady', 'better'];

  const highHits = highWords.filter((word) => lower.includes(word)).length;
  const stressHits = stressWords.filter((word) => lower.includes(word)).length;
  const positiveHits = positiveWords.filter((word) => lower.includes(word)).length;

  const stress = Math.max(12, Math.min(92, 24 + stressHits * 14 + highHits * 22 - positiveHits * 8));
  const sentiment = Math.max(8, Math.min(92, 52 + positiveHits * 12 - stressHits * 8 - highHits * 18));
  const tier = stress >= 68 || highHits > 0 ? 'high' : stress >= 42 ? 'medium' : 'low';

  return {
    emotion: tier === 'high' ? 'Distressed' : tier === 'medium' ? 'Overloaded' : positiveHits ? 'Hopeful' : 'Balanced',
    stress,
    sentiment,
    risk: tier === 'high' ? 'Elevated' : tier === 'medium' ? 'Moderate' : 'Low',
    support: tier === 'high' ? 'Immediate grounding' : tier === 'medium' ? 'Gentle check-in' : 'Mood maintenance',
    response:
      tier === 'high'
        ? 'This sounds heavy and important. Try to reduce what you are carrying alone right now and reach toward real support.'
        : tier === 'medium'
          ? 'It makes sense that your system feels loaded. Start with one small stabilizing action before solving everything.'
          : 'There is some steadiness here. Notice what is supporting you and keep the next step gentle.',
    recommendations: recommendationLibrary[tier],
  };
}
