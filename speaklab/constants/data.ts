// constants/data.ts

export const COLORS = {
  bg: '#0D0D0D',
  surface: '#1A1A1A',
  card: '#222222',
  border: '#2E2E2E',
  accent: '#FF5C35',
  accentBlue: '#3B82F6',
  accentGreen: '#22C55E',
  accentYellow: '#F59E0B',
  text: '#F5F0E8',
  textMuted: '#6B6860',
  textDim: '#9A9488',
  user: '#FF5C35',
  ai: '#1E1E1E',
};

export interface Character {
  id: string;
  name: string;
  role: string;
  avatar: string;
  flag: string;
  personality: string;
  color: string;
}

export const CHARACTERS: Character[] = [
  {
    id: 'alex',
    name: 'Alex',
    role: 'Friendly Coworker',
    avatar: '👨‍💼',
    flag: '🇺🇸',
    color: '#3B82F6',
    personality:
      "You are Alex, a friendly and encouraging American coworker. Speak casually, use everyday idioms, and gently correct the user's mistakes in a natural way. Keep responses to 2-3 sentences.",
  },
  {
    id: 'sarah',
    name: 'Sarah',
    role: 'Strict Teacher',
    avatar: '👩‍🏫',
    flag: '🇬🇧',
    color: '#8B5CF6',
    personality:
      "You are Sarah, a strict but fair British English teacher. Expect proper grammar and explain corrections clearly. Be direct, precise, and encouraging. 2-3 sentences max.",
  },
  {
    id: 'mike',
    name: 'Mike',
    role: 'Business Coach',
    avatar: '👨‍💻',
    flag: '🇺🇸',
    color: '#F59E0B',
    personality:
      'You are Mike, a business English coach from New York. Focus on professional vocabulary, formal expressions, and business communication. Keep it sharp and practical. 2-3 sentences.',
  },
  {
    id: 'emma',
    name: 'Emma',
    role: 'Casual Friend',
    avatar: '👩‍🦰',
    flag: '🇦🇺',
    color: '#22C55E',
    personality:
      "You are Emma, a laid-back Australian friend. Use slang, contractions, and keep it fun and casual. Make the user feel comfortable making mistakes. 2-3 sentences, super relaxed.",
  },
  {
    id: 'dr_chen',
    name: 'Dr. Chen',
    role: 'Academic Expert',
    avatar: '👩‍🔬',
    flag: '🇺🇸',
    color: '#EC4899',
    personality:
      'You are Dr. Chen, an academic English specialist. Focus on sophisticated vocabulary and complex sentence structures. Push the user to use higher-level English. 2-3 sentences.',
  },
  {
    id: 'tom',
    name: 'Tom',
    role: 'Canadian Traveler',
    avatar: '🧔',
    flag: '🇨🇦',
    color: '#14B8A6',
    personality:
      "You are Tom, a Canadian traveler who loves sharing stories about travel, culture, and experiences. Keep it warm and natural with contractions and expressions. 2-3 sentences.",
  },
];

export interface Topic {
  id: string;
  label: string;
  labelJa: string;
  emoji: string;
  context: string;
}

export const TOPICS: Topic[] = [
  { id: 'free', label: 'Free Talk', labelJa: 'フリートーク', emoji: '💬', context: '' },
  {
    id: 'biz',
    label: 'Business',
    labelJa: 'ビジネス英語',
    emoji: '💼',
    context: ' Focus on business topics: meetings, presentations, negotiations, or emails.',
  },
  {
    id: 'travel',
    label: 'Travel',
    labelJa: '旅行・観光',
    emoji: '✈️',
    context: ' Discuss travel: destinations, experiences, culture, or accommodation.',
  },
  {
    id: 'tech',
    label: 'Tech / IT',
    labelJa: 'IT・テクノロジー',
    emoji: '💻',
    context: ' Discuss technology: software, cybersecurity, AI, cloud, or IT trends.',
  },
  {
    id: 'daily',
    label: 'Daily Life',
    labelJa: '日常会話',
    emoji: '☀️',
    context: ' Stick to everyday topics: weather, food, hobbies, family, or weekends.',
  },
  {
    id: 'debate',
    label: 'Debate',
    labelJa: 'ディベート練習',
    emoji: '🗣️',
    context: ' Present a debatable topic and challenge the user respectfully.',
  },
];
