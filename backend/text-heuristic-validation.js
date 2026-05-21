/**
 * Heuristic NLP validation layer for text check-ins.
 * Scores lexical confidence and refines Groq output — not a standalone analyzer.
 */

const EMOTION_MODEL_CATALOG = [
  { key: "calm", label: "Calm" },
  { key: "joy", label: "Joy" },
  { key: "hopeful", label: "Hopeful" },
  { key: "focused", label: "Focused" },
  { key: "neutral", label: "Neutral" },
  { key: "fatigue", label: "Fatigue" },
  { key: "sadness", label: "Sadness" },
  { key: "anxiety", label: "Anxiety" },
  { key: "stress", label: "Stress" },
  { key: "anger", label: "Anger" },
  { key: "fear", label: "Fear" },
  { key: "overwhelm", label: "Overwhelm" },
];

const EMOTION_KEYS = EMOTION_MODEL_CATALOG.map((emotion) => emotion.key);
const EMOTION_KEY_SET = new Set(EMOTION_KEYS);

function clampNumber(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, min), max);
}

function clampSignal(value) {
  return clampNumber(value, 0, 1, 0);
}

function normalizeText(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTextForMatching(text) {
  return normalizeText(text)
    .toLowerCase()
    .replace(/[^\w\s'-]/g, " ");
}

function getEmotionLabel(key) {
  return EMOTION_MODEL_CATALOG.find((emotion) => emotion.key === key)?.label || "Neutral";
}

function normalizeEmotionSignals(raw = {}) {
  const normalized = {};

  EMOTION_KEYS.forEach((key) => {
    normalized[key] = Number(clampSignal(raw[key]).toFixed(4));
  });

  if (Object.values(normalized).every((value) => value === 0)) {
    normalized.neutral = 1;
  }

  return normalized;
}

function resolvePrimaryEmotionKey(key, signals) {
  const candidate = String(key ?? "").trim().toLowerCase();
  if (EMOTION_KEY_SET.has(candidate)) {
    return candidate;
  }

  return Object.entries(signals).sort((a, b) => b[1] - a[1])[0]?.[0] || "neutral";
}

const POSITIVE_EMOTION_KEYS = new Set(["calm", "joy", "hopeful", "focused"]);
const CHALLENGING_EMOTION_KEYS = new Set([
  "fatigue",
  "sadness",
  "anxiety",
  "stress",
  "anger",
  "fear",
  "overwhelm",
]);

const STRONG_POSITIVE_PHRASES = [
  "amazing",
  "best day",
  "cloud nine",
  "delighted",
  "elated",
  "extremely great",
  "fantastic",
  "great",
  "happy",
  "joyful",
  "proud",
  "thrilled",
];

const DISTRESS_GUARD_PHRASES = [
  "anxious",
  "can't cope",
  "cannot cope",
  "depressed",
  "hopeless",
  "panic",
  "self harm",
  "self-harm",
  "suicidal",
  "want to die",
  "worthless",
];

const TEXT_EMOTION_EVIDENCE = {
  calm: [
    { phrase: "calm", weight: 0.7 },
    { phrase: "grounded", weight: 0.65 },
    { phrase: "peaceful", weight: 0.65 },
    { phrase: "relaxed", weight: 0.65 },
    { phrase: "settled", weight: 0.6 },
    { phrase: "steady", weight: 0.55 },
  ],
  joy: [
    { phrase: "amazing", weight: 0.65 },
    { phrase: "best day", weight: 0.75 },
    { phrase: "cloud nine", weight: 0.75 },
    { phrase: "delighted", weight: 0.7 },
    { phrase: "elated", weight: 0.75 },
    { phrase: "excited", weight: 0.6 },
    { phrase: "fantastic", weight: 0.65 },
    { phrase: "great", weight: 0.55 },
    { phrase: "happy", weight: 0.7 },
    { phrase: "joy", weight: 0.7 },
    { phrase: "joyful", weight: 0.75 },
    { phrase: "proud", weight: 0.55 },
    { phrase: "thrilled", weight: 0.7 },
  ],
  hopeful: [
    { phrase: "better", weight: 0.45 },
    { phrase: "confident", weight: 0.6 },
    { phrase: "hopeful", weight: 0.75 },
    { phrase: "improving", weight: 0.6 },
    { phrase: "motivated", weight: 0.6 },
    { phrase: "optimistic", weight: 0.75 },
  ],
  focused: [
    { phrase: "clear", weight: 0.5 },
    { phrase: "engaged", weight: 0.55 },
    { phrase: "focused", weight: 0.75 },
    { phrase: "organized", weight: 0.6 },
    { phrase: "productive", weight: 0.7 },
  ],
  fatigue: [
    { phrase: "burned out", weight: 0.65 },
    { phrase: "burnt out", weight: 0.65 },
    { phrase: "drained", weight: 0.6 },
    { phrase: "exhausted", weight: 0.7 },
    { phrase: "fatigue", weight: 0.7 },
    { phrase: "low energy", weight: 0.55 },
    { phrase: "low motivation", weight: 0.55 },
    { phrase: "low on motivation", weight: 0.55 },
    { phrase: "no motivation", weight: 0.6 },
    { phrase: "tired", weight: 0.55 },
    { phrase: "unmotivated", weight: 0.6 },
  ],
  sadness: [
    { phrase: "depressed", weight: 0.8 },
    { phrase: "depression", weight: 0.8 },
    { phrase: "disconnected", weight: 0.5 },
    { phrase: "empty", weight: 0.65 },
    { phrase: "hopeless", weight: 0.75 },
    { phrase: "low mood", weight: 0.7 },
    { phrase: "low on motivation", weight: 0.45 },
    { phrase: "sad", weight: 0.7 },
    { phrase: "unmotivated", weight: 0.45 },
  ],
  anxiety: [
    { phrase: "anxious", weight: 0.75 },
    { phrase: "nervous", weight: 0.6 },
    { phrase: "panic", weight: 0.8 },
    { phrase: "restless", weight: 0.55 },
    { phrase: "worried", weight: 0.65 },
  ],
  stress: [
    { phrase: "burnout", weight: 0.65 },
    { phrase: "deadline", weight: 0.5 },
    { phrase: "pressure", weight: 0.55 },
    { phrase: "stressed", weight: 0.75 },
    { phrase: "tense", weight: 0.55 },
  ],
  anger: [
    { phrase: "angry", weight: 0.75 },
    { phrase: "annoyed", weight: 0.55 },
    { phrase: "frustrated", weight: 0.65 },
    { phrase: "furious", weight: 0.8 },
    { phrase: "irritated", weight: 0.6 },
    { phrase: "upset", weight: 0.5 },
  ],
  fear: [
    { phrase: "afraid", weight: 0.7 },
    { phrase: "fear", weight: 0.7 },
    { phrase: "scared", weight: 0.7 },
    { phrase: "terrified", weight: 0.8 },
    { phrase: "unsafe", weight: 0.75 },
  ],
  overwhelm: [
    { phrase: "can't cope", weight: 0.75 },
    { phrase: "cannot cope", weight: 0.75 },
    { phrase: "overwhelmed", weight: 0.8 },
    { phrase: "too much", weight: 0.6 },
  ],
};

const EMOTION_PROTOTYPES = {
  calm: "steady grounded settled peaceful breathing relaxed safe centered composed slow",
  joy: "happy joyful delighted excited grateful smiling optimistic bright wonderful amazing uplifted happiness",
  hopeful: "hopeful encouraged improving progress healing resilient optimistic tomorrow can manage",
  focused: "focused clear productive organized prepared engaged discipline momentum on track",
  neutral: "okay fine normal manageable stable average ordinary balanced",
  fatigue: "tired exhausted drained sleepy worn out burnout low energy depleted foggy",
  sadness: "sad lonely empty hopeless tearful hurt down numb grieving depressed",
  anxiety: "anxious nervous restless racing thoughts panic overthinking uneasy on edge worried",
  stress: "stressed pressure deadlines overloaded tense strained workload demand crunch",
  anger: "angry frustrated irritated annoyed resentful furious upset unfair conflict",
  fear: "afraid scared fearful unsafe dread terrified vulnerable threatened uncertain",
  overwhelm: "overwhelmed flooded too much cannot cope cant cope drowning spiraling overloaded stuck",
};

const TOKEN_WEIGHTS = {
  amazing: 2.4,
  angry: -2.4,
  annoyed: -1.8,
  anxious: -2.3,
  burnout: -2.4,
  calm: 2.2,
  confident: 2.1,
  cope: -0.6,
  deadline: -1.4,
  deadlines: -1.7,
  delighted: 2.3,
  depressed: -2.8,
  disconnected: -1.5,
  drained: -2.1,
  empty: -2.6,
  exhausted: -2.4,
  fine: 0.2,
  focused: 1.7,
  frustrated: -2.1,
  furious: -2.8,
  grateful: 2.0,
  grounded: 1.8,
  happiness: 2.4,
  happy: 2.2,
  hopeless: -3.1,
  hurt: -1.9,
  irritated: -2.0,
  joy: 2.5,
  lonely: -2.3,
  low: -0.9,
  manageable: 0.8,
  nervous: -1.9,
  okay: 0.4,
  overwhelmed: -2.8,
  panic: -3.0,
  peaceful: 2.0,
  pressure: -1.9,
  productive: 1.3,
  progress: 1.2,
  racing: -1.1,
  relaxed: 1.8,
  restless: -1.7,
  sad: -2.3,
  safe: 1.4,
  scared: -2.4,
  steady: 1.5,
  stressed: -2.5,
  support: 0.9,
  tired: -1.8,
  unsafe: -3.1,
  worried: -2.0,
  worthless: -3.2,
};

const PHRASE_WEIGHTS = {
  "at peace": 2.2,
  "burned out": -2.6,
  "cannot cope": -3.2,
  "can't cope": -3.2,
  "feel okay": 0.9,
  "hard to switch off": -1.8,
  "low mood": -2.2,
  "mental overload": -2.4,
  "not sleeping": -1.8,
  "on edge": -2.0,
  "panic attack": -3.3,
  "racing thoughts": -2.5,
  "self harm": -4.4,
  "want to die": -5.0,
};

const NEGATORS = new Set([
  "no",
  "not",
  "never",
  "hardly",
  "barely",
  "cannot",
  "cant",
  "don't",
  "dont",
  "isn't",
  "isnt",
]);
const INTENSIFIERS = new Set(["very", "really", "extremely", "deeply", "totally", "so", "super", "severely"]);

const DEFAULT_RECOMMENDATIONS = [
  {
    tag: "Neutral",
    title: "State check",
    text: "Pause for one minute and notice whether your body feels tense, tired, or steady right now.",
  },
  {
    tag: "Care",
    title: "Gentle reset",
    text: "Take a brief break, hydrate, and choose one small action that would make the next hour easier.",
  },
];

let groqClient = null;

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }

  return groqClient;
}

function clampNumber(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(Math.max(parsed, min), max);
}

function clampSignal(value) {
  return clampNumber(value, 0, 1, 0);
}

function asString(value, fallback) {
  const safe = String(value ?? "").trim();
  return safe || fallback;
}

function normalizeText(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTextForMatching(text) {
  return normalizeText(text)
    .toLowerCase()
    .replace(/[^\w\s'-]/g, " ");
}

function getEmotionLabel(key) {
  return EMOTION_MODEL_CATALOG.find((emotion) => emotion.key === key)?.label || "Neutral";
}

function normalizeEmotionSignals(raw = {}) {
  const normalized = {};

  EMOTION_KEYS.forEach((key) => {
    normalized[key] = Number(clampSignal(raw[key]).toFixed(4));
  });

  if (Object.values(normalized).every((value) => value === 0)) {
    normalized.neutral = 1;
  }

  return normalized;
}

function resolvePrimaryEmotionKey(key, signals) {
  const candidate = asString(key, "").toLowerCase();
  if (EMOTION_KEY_SET.has(candidate)) {
    return candidate;
  }

  const ranked = Object.entries(signals).sort((a, b) => b[1] - a[1]);
  return ranked[0]?.[0] || "neutral";
}

function asRecommendationArray(value) {
  if (!Array.isArray(value)) {
    return [...DEFAULT_RECOMMENDATIONS];
  }

  const recommendations = value
    .map((item) => ({
      tag: asString(item?.tag, "Support"),
      title: asString(item?.title, "Supportive step"),
      text: asString(item?.text, "Choose one small, manageable action that supports your wellbeing right now."),
    }))
    .filter((item) => item.title && item.text)
    .slice(0, 4);

  return recommendations.length > 0 ? recommendations : [...DEFAULT_RECOMMENDATIONS];
}

function normalizeRisk(value) {
  const risk = asString(value, "Low");
  return VALID_RISK_LEVELS.has(risk) ? risk : "Low";
}

function parseGroqJson(content) {
  if (!content || typeof content !== "string") {
    return null;
  }

  let cleaned = content.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    cleaned = cleaned.slice(jsonStart, jsonEnd + 1);
  }

  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    return null;
  }
}

function buildSystemPrompt() {
  return [
    "You are SafeSpace.ai's emotional interpretation assistant.",
    "Analyze the user's check-in text and return ONLY valid raw JSON with no markdown, code fences, or extra text.",
    "Do NOT perform crisis escalation, suicide assessment, or emergency routing.",
    "Focus on emotional interpretation, supportive language, recommendations, and emotion signal scoring.",
    "Use this exact JSON schema:",
    JSON.stringify({
      emotion: "Sadness",
      sentiment: 22,
      stress: 65,
      risk: "Moderate",
      support: "Structured support summary",
      response: "Empathetic response for the user",
      recommendations: [
        {
          tag: "Mood",
          title: "Take a short walk",
          text: "Fresh air may help regulate stress.",
        },
      ],
      emotionSignals: {
        calm: 0,
        joy: 0,
        hopeful: 0,
        focused: 0,
        neutral: 0.1,
        fatigue: 0.3,
        sadness: 0.8,
        anxiety: 0.2,
        stress: 0.1,
        anger: 0,
        fear: 0,
        overwhelm: 0.1,
      },
      primaryEmotionKey: "sadness",
    }),
    `Allowed primaryEmotionKey values: ${EMOTION_KEYS.join(", ")}.`,
    "Allowed risk values: Low, Moderate, High.",
    "sentiment and stress must be integers from 0 to 100.",
    "Each emotionSignals value must be a number from 0 to 1.",
    "recommendations must contain 1 to 4 objects with tag, title, and text.",
  ].join("\n");
}

function validateGroqPayload(raw = {}) {
  const emotionSignals = normalizeEmotionSignals(raw.emotionSignals);
  const primaryEmotionKey = resolvePrimaryEmotionKey(raw.primaryEmotionKey, emotionSignals);

  return {
    emotion: getEmotionLabel(primaryEmotionKey) || asString(raw.emotion, "Neutral"),
    sentiment: Math.round(clampNumber(raw.sentiment, 0, 100, 50)),
    stress: Math.round(clampNumber(raw.stress, 0, 100, 20)),
    risk: normalizeRisk(raw.risk),
    support: asString(raw.support, "Gentle check-in"),
    response: asString(
      raw.response,
      "Thank you for sharing this check-in. A small, supportive next step can help you feel a little steadier."
    ),
    recommendations: asRecommendationArray(raw.recommendations),
    emotionSignals,
    primaryEmotionKey,
  };
}

function countPhraseMatches(normalizedText, phrases) {
  return phrases.filter((phrase) => normalizedText.includes(phrase)).length;
}

function maxSignalForKeys(signals, keys) {
  return Math.max(...[...keys].map((key) => Number(signals[key]) || 0));
}

function tokenizeForValidation(text) {
  return normalizeTextForMatching(text).split(" ").filter(Boolean);
}

function simpleStem(token) {
  let stemmed = token;

  if (stemmed.endsWith("iness")) {
    stemmed = stemmed.slice(0, -5) + "y";
  } else if (stemmed.endsWith("ness")) {
    stemmed = stemmed.slice(0, -4);
  }

  return stemmed
    .replace(/'s$/g, "")
    .replace(/ing$/g, "")
    .replace(/ed$/g, "")
    .replace(/ly$/g, "")
    .replace(/ies$/g, "y")
    .replace(/s$/g, "");
}

function buildVectorFromTokens(tokens) {
  return tokens.reduce((vector, token) => {
    const stemmed = simpleStem(token);
    vector[stemmed] = (vector[stemmed] || 0) + 1;
    return vector;
  }, {});
}

function dotProduct(left, right) {
  return Object.keys(left).reduce((total, key) => total + (left[key] || 0) * (right[key] || 0), 0);
}

function magnitude(vector) {
  return Math.sqrt(Object.values(vector).reduce((sum, value) => sum + value * value, 0));
}

function cosineSimilarity(left, right) {
  const denominator = magnitude(left) * magnitude(right);
  return denominator ? dotProduct(left, right) / denominator : 0;
}

function buildPrototypeEmotionSignals(tokens) {
  const docVector = buildVectorFromTokens(tokens);
  const signals = {};

  EMOTION_MODEL_CATALOG.forEach((emotion) => {
    const prototypeTokens = tokenizeForValidation(EMOTION_PROTOTYPES[emotion.key] || "");
    const prototypeVector = buildVectorFromTokens(prototypeTokens);
    const similarity = cosineSimilarity(docVector, prototypeVector);
    const directHits = tokens.reduce((total, token) => total + (prototypeVector[simpleStem(token)] || 0), 0);
    signals[emotion.key] = Number((similarity * 5.2 + directHits * 0.22).toFixed(4));
  });

  return normalizeEmotionSignals(signals);
}

function hasPhraseMatch(normalizedText, phrase) {
  if (phrase.includes(" ") || phrase.includes("-") || phrase.includes("'")) {
    return normalizedText.includes(phrase);
  }

  return new RegExp(`(^|\\s)${phrase}(\\s|$)`).test(normalizedText);
}

function scoreTextEmotionEvidence(text) {
  const normalizedText = normalizeTextForMatching(text);

  return Object.fromEntries(
    Object.entries(TEXT_EMOTION_EVIDENCE).map(([emotionKey, patterns]) => {
      const score = patterns.reduce((sum, pattern) => {
        return hasPhraseMatch(normalizedText, pattern.phrase) ? sum + pattern.weight : sum;
      }, 0);

      return [emotionKey, Number(clampSignal(score).toFixed(4))];
    })
  );
}

function dampenContradictoryPositiveSignals(emotionSignals, context) {
  const sentiment = Number(context.sentiment) || 0;
  const stress = Number(context.stress) || 0;
  const highDistress = context.risk === "High" || stress >= 70 || sentiment <= 25;
  const moderateDistress = context.risk === "Moderate" || stress >= 45 || sentiment <= 42;
  const hasExplicitPositiveLanguage = context.positiveHits > 0;
  const multiplier = highDistress ? (hasExplicitPositiveLanguage ? 0.35 : 0) : moderateDistress ? 0.35 : 1;

  if (multiplier === 1) {
    return emotionSignals;
  }

  const adjustedSignals = { ...emotionSignals };
  POSITIVE_EMOTION_KEYS.forEach((key) => {
    adjustedSignals[key] = Number(((adjustedSignals[key] || 0) * multiplier).toFixed(4));
  });

  return adjustedSignals;
}

function getRankedSignals(signals) {
  return Object.entries(signals).sort((left, right) => right[1] - left[1]);
}

function getDominantEmotionKey(signals) {
  return getRankedSignals(signals)[0]?.[0] || "neutral";
}

function scoreSignalConfidence(signals) {
  const ranked = getRankedSignals(signals);
  const top = ranked[0]?.[1] || 0;
  const second = ranked[1]?.[1] || 0;
  const margin = Math.max(top - second, 0);
  return Math.round(clampNumber(30 + top * 42 + margin * 38, 0, 100, 30));
}

function buildHeuristicValidation(text) {
  const normalizedText = normalizeTextForMatching(text);
  const rawTokens = tokenizeForValidation(normalizedText);
  const tokens = rawTokens.map(simpleStem);
  const evidence = scoreTextEmotionEvidence(text);
  let emotionSignals = buildPrototypeEmotionSignals(tokens);
  let valenceTotal = 0;
  let stressSignal = 0;
  let positiveHits = 0;
  let negativeHits = 0;

  tokens.forEach((token, index) => {
    const weight = TOKEN_WEIGHTS[token] || 0;
    if (!weight) {
      return;
    }

    const previous = tokens[index - 1];
    const previousTwo = tokens[index - 2];
    const isNegated = NEGATORS.has(previous) || NEGATORS.has(previousTwo);
    const isIntensified = INTENSIFIERS.has(previous) || INTENSIFIERS.has(previousTwo);
    let adjusted = weight;

    if (isNegated) {
      adjusted *= -0.7;
    }
    if (isIntensified) {
      adjusted *= 1.4;
    }

    valenceTotal += adjusted;
    if (adjusted > 0) {
      positiveHits += 1;
    } else {
      negativeHits += 1;
      stressSignal += Math.abs(adjusted);
    }
  });

  Object.entries(PHRASE_WEIGHTS).forEach(([phrase, weight]) => {
    if (!normalizedText.includes(phrase)) {
      return;
    }

    valenceTotal += weight;
    if (weight < 0) {
      stressSignal += Math.abs(weight) * 0.9;
      negativeHits += 1;
    } else {
      positiveHits += 1;
    }
  });

  Object.entries(evidence).forEach(([emotionKey, score]) => {
    if (score > 0) {
      emotionSignals[emotionKey] = Math.max(Number(emotionSignals[emotionKey]) || 0, score);
    }
  });

  const severeHits = countPhraseMatches(normalizedText, DISTRESS_GUARD_PHRASES);
  const tokenVolume = clampNumber(tokens.length / 36, 0, 1.8, 0);
  const sentiment = Math.round(
    clampNumber(
      50 +
        valenceTotal * 8.8 +
        (emotionSignals.joy || 0) * 3.4 +
        (emotionSignals.hopeful || 0) * 2.8 -
        (emotionSignals.sadness || 0) * 4.6 -
        (emotionSignals.anxiety || 0) * 4.2,
      0,
      100,
      50
    )
  );
  const stress = Math.round(
    clampNumber(
      8 +
        stressSignal * 8.4 +
        (emotionSignals.stress || 0) * 7.2 +
        (emotionSignals.overwhelm || 0) * 7.8 +
        (emotionSignals.anxiety || 0) * 6.6 +
        severeHits * 14 +
        tokenVolume * 10 -
        (emotionSignals.calm || 0) * 5.6 -
        (emotionSignals.focused || 0) * 2.2,
      0,
      100,
      20
    )
  );
  const inferredRisk =
    severeHits > 0 || stress >= 78 || sentiment <= 18
      ? "High"
      : stress >= 45 || sentiment <= 45 || negativeHits > positiveHits + 1
        ? "Moderate"
        : "Low";

  emotionSignals = dampenContradictoryPositiveSignals(emotionSignals, {
    sentiment,
    stress,
    risk: inferredRisk,
    positiveHits,
  });

  const primaryEmotionKey = getDominantEmotionKey(emotionSignals);
  const rankedEvidence = getRankedSignals(evidence);
  const topEvidenceScore = rankedEvidence[0]?.[1] || 0;
  const lexicalHits = positiveHits + negativeHits + Object.values(evidence).filter((score) => score > 0).length;
  const confidence = Math.round(
    clampNumber(
      scoreSignalConfidence(emotionSignals) + Math.min(lexicalHits * 6, 24) + topEvidenceScore * 16,
      0,
      100,
      40
    )
  );

  return {
    confidence,
    emotionSignals: normalizeEmotionSignals(emotionSignals),
    evidence,
    inferredRisk,
    negativeHits,
    positiveHits,
    primaryEmotionKey,
    sentiment,
    stress,
    topEvidenceScore,
  };
}

function repairEmotionSignalConsistency(validated, text, validation) {
  const evidence = validation?.evidence || scoreTextEmotionEvidence(text);
  const heuristicSignals = validation?.emotionSignals || {};
  const candidateKey = validation?.primaryEmotionKey || getDominantEmotionKey(evidence);
  const candidateScore = Math.max(Number(evidence[candidateKey]) || 0, Number(heuristicSignals[candidateKey]) || 0);
  const heuristicConfidence = validation?.confidence || 0;
  const groqConfidence = scoreSignalConfidence(validated.emotionSignals);
  const hasValidationSignal = candidateKey && (candidateScore >= 0.45 || heuristicConfidence >= 64);

  if (!hasValidationSignal) {
    return validated;
  }

  const emotionSignals = { ...validated.emotionSignals };
  const currentPrimarySignal = Number(emotionSignals[validated.primaryEmotionKey]) || 0;
  const contradictoryPositive =
    POSITIVE_EMOTION_KEYS.has(validated.primaryEmotionKey) && CHALLENGING_EMOTION_KEYS.has(candidateKey);
  const shouldOverridePrimary =
    (validated.primaryEmotionKey === "neutral" && heuristicConfidence >= 52) ||
    (contradictoryPositive && heuristicConfidence >= 62) ||
    (heuristicConfidence >= 72 && groqConfidence < 58) ||
    candidateScore > currentPrimarySignal + 0.25;

  Object.entries(evidence).forEach(([emotionKey, score]) => {
    if (score > 0) {
      emotionSignals[emotionKey] = Math.max(Number(emotionSignals[emotionKey]) || 0, score);
    }
  });
  Object.entries(heuristicSignals).forEach(([emotionKey, score]) => {
    if (score > 0 && heuristicConfidence >= 58) {
      emotionSignals[emotionKey] = Math.max(Number(emotionSignals[emotionKey]) || 0, score * 0.8);
    }
  });

  if (shouldOverridePrimary) {
    emotionSignals.neutral = Math.min(Number(emotionSignals.neutral) || 0, 0.08);
  }

  const primaryEmotionKey = shouldOverridePrimary
    ? candidateKey
    : resolvePrimaryEmotionKey(validated.primaryEmotionKey, emotionSignals);

  return {
    ...validated,
    emotion: getEmotionLabel(primaryEmotionKey),
    emotionSignals: normalizeEmotionSignals(emotionSignals),
    primaryEmotionKey,
  };
}

function repairSentimentConsistency(validated, text, validation) {
  const normalizedText = normalizeTextForMatching(text);
  const positivePhraseMatches = countPhraseMatches(normalizedText, STRONG_POSITIVE_PHRASES);
  const distressPhraseMatches = countPhraseMatches(normalizedText, DISTRESS_GUARD_PHRASES);
  const positiveSignal = maxSignalForKeys(validated.emotionSignals, POSITIVE_EMOTION_KEYS);
  const challengingSignal = maxSignalForKeys(validated.emotionSignals, CHALLENGING_EMOTION_KEYS);
  const hasPositivePrimaryEmotion = POSITIVE_EMOTION_KEYS.has(validated.primaryEmotionKey);
  const hasStrongPositiveText = positivePhraseMatches >= 2;
  const hasDistressGuard = distressPhraseMatches > 0 || challengingSignal >= 0.45;

  let sentiment = validated.sentiment;
  let stress = validated.stress;
  const heuristicConfidence = validation?.confidence || 0;
  const groqConfidence = scoreSignalConfidence(validated.emotionSignals);

  if (!hasDistressGuard && (hasPositivePrimaryEmotion || hasStrongPositiveText)) {
    let sentimentFloor = 60;

    if (validated.primaryEmotionKey === "joy") {
      sentimentFloor = 75;
    }

    if (positiveSignal >= 0.65) {
      sentimentFloor = Math.max(sentimentFloor, 82);
    } else if (positiveSignal >= 0.4) {
      sentimentFloor = Math.max(sentimentFloor, 72);
    }

    if (positivePhraseMatches >= 4) {
      sentimentFloor = Math.max(sentimentFloor, 88);
    } else if (positivePhraseMatches >= 2) {
      sentimentFloor = Math.max(sentimentFloor, 78);
    }

    sentiment = Math.max(sentiment, sentimentFloor);

    if (hasStrongPositiveText && stress > 35) {
      stress = 35;
    }
  }

  if (
    CHALLENGING_EMOTION_KEYS.has(validated.primaryEmotionKey) &&
    challengingSignal >= 0.55 &&
    positivePhraseMatches === 0
  ) {
    sentiment = Math.min(sentiment, 45);
  }

  if (
    heuristicConfidence >= 62 &&
    (groqConfidence < 58 || validation.inferredRisk === "Moderate" || validation.inferredRisk === "High")
  ) {
    const sentimentGap = Math.abs((validation?.sentiment ?? sentiment) - sentiment);
    const stressGap = Math.abs((validation?.stress ?? stress) - stress);

    if (sentimentGap >= 28) {
      sentiment = Math.round(sentiment * 0.72 + validation.sentiment * 0.28);
    }
    if (stressGap >= 24) {
      stress = Math.round(stress * 0.72 + validation.stress * 0.28);
    }
    if (validation.inferredRisk === "Moderate" || validation.inferredRisk === "High") {
      stress = Math.max(stress, Math.min(validation.stress, 55));
    }
  }

  return {
    ...validated,
    sentiment: Math.round(clampNumber(sentiment, 0, 100, 50)),
    stress: Math.round(clampNumber(stress, 0, 100, 20)),
  };
}

function refineGroqAnalysis(validated, text) {
  const validation = buildHeuristicValidation(text);
  const emotionRepaired = repairEmotionSignalConsistency(validated, text, validation);
  return repairSentimentConsistency(emotionRepaired, text, validation);
}

module.exports = {
  buildHeuristicValidation,
  refineGroqAnalysis,
  scoreSignalConfidence,
};
