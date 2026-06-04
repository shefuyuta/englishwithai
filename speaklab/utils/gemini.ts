// utils/gemini.ts

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function callGemini(
  apiKey: string,
  systemPrompt: string,
  history: GeminiMessage[],
  temperature = 0.9,
  maxTokens = 300
): Promise<string> {
  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: history,
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    },
  };

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || `API Error ${res.status}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '(no response)';
}

export interface FeedbackResult {
  grammar: {
    score: number;
    good_points: string;
    errors: { original: string; corrected: string; explanation: string }[];
    tips: string;
  };
  vocabulary: {
    score: number;
    good_words: string;
    better_alternatives: { used: string; better: string; reason: string }[];
    tips: string;
  };
  pronunciation_hints: {
    score: number;
    words_to_practice: string[];
    tips: string;
  };
  overall: {
    score: number;
    summary: string;
    next_steps: string;
  };
}

export async function getFeedback(
  apiKey: string,
  userMessages: string[]
): Promise<FeedbackResult> {
  const combined = userMessages.map((m, i) => `[${i + 1}] ${m}`).join('\n');

  const prompt = `You are an expert English language coach. Analyze the following English sentences written by a Japanese learner and provide detailed feedback in Japanese.

User's sentences:
${combined}

Respond ONLY with a JSON object (no markdown, no code fences) with this exact structure:
{
  "grammar": {
    "score": <0-100>,
    "good_points": "<what they did well in Japanese>",
    "errors": [{"original": "<wrong>", "corrected": "<correct>", "explanation": "<why in Japanese>"}],
    "tips": "<grammar tips in Japanese>"
  },
  "vocabulary": {
    "score": <0-100>,
    "good_words": "<words/phrases used well>",
    "better_alternatives": [{"used": "<word>", "better": "<word>", "reason": "<Japanese explanation>"}],
    "tips": "<vocab tips in Japanese>"
  },
  "pronunciation_hints": {
    "score": <0-100>,
    "words_to_practice": ["<word1>", "<word2>"],
    "tips": "<pronunciation tips in Japanese>"
  },
  "overall": {
    "score": <0-100>,
    "summary": "<encouraging overall assessment in Japanese, 2-3 sentences>",
    "next_steps": "<specific actionable advice in Japanese>"
  }
}`;

  const raw = await callGemini(
    apiKey,
    'You are an English coach. Return only valid JSON.',
    [{ role: 'user', parts: [{ text: prompt }] }],
    0.3,
    1500
  );

  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean) as FeedbackResult;
}
