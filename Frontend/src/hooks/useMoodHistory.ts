export type MoodEntry = {
  stress: number;
  mood: string;
  sentiment: number;
  createdAt: string;
};

export function useMoodHistory() {
  const stored = window.localStorage.getItem('safespace:mood-history');
  const initialHistory: MoodEntry[] = stored ? JSON.parse(stored) : [];

  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>(initialHistory);

  function addMoodEntry(stress: number, mood: string, sentiment: number) {
    setMoodHistory((current) => {
      const next = [...current, { stress, mood, sentiment, createdAt: new Date().toISOString() }].slice(-14);
      window.localStorage.setItem('safespace:mood-history', JSON.stringify(next));
      return next;
    });
  }

  return { moodHistory, addMoodEntry };
}

import { useState } from 'react';
