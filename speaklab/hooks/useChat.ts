// hooks/useChat.ts
import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { callGemini, getFeedback, GeminiMessage, FeedbackResult } from '../utils/gemini';
import { TOPICS } from '../constants/data';
import type { Character } from '../constants/data';

export interface Message {
  id: string;
  role: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [geminiHistory, setGeminiHistory] = useState<GeminiMessage[]>([]);
  const [userMessages, setUserMessages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);

  const addMessage = useCallback((role: Message['role'], text: string) => {
    const msg: Message = {
      id: Date.now().toString(),
      role,
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, msg]);
    return msg;
  }, []);

  const resetChat = useCallback((character: Character) => {
    setMessages([
      {
        id: 'init',
        role: 'system',
        text: `${character.avatar} ${character.name} との会話を開始しました`,
        timestamp: new Date(),
      },
    ]);
    setGeminiHistory([]);
    setUserMessages([]);
    setFeedback(null);
  }, []);

  const sendMessage = useCallback(
    async (text: string, character: Character, topicId: string) => {
      if (!text.trim() || isLoading) return;

      const apiKey = await AsyncStorage.getItem('gemini_api_key');
      if (!apiKey) throw new Error('APIキーが設定されていません');

      // Add user message to UI
      addMessage('user', text);
      setUserMessages((prev) => [...prev, text]);

      const topicCtx = TOPICS.find((t) => t.id === topicId)?.context ?? '';
      const systemPrompt =
        character.personality +
        topicCtx +
        ' Always respond in English. Keep responses natural and conversational.';

      // Build new history
      const newHistory: GeminiMessage[] = [
        ...geminiHistory,
        { role: 'user', parts: [{ text }] },
      ];

      setIsLoading(true);
      try {
        const reply = await callGemini(apiKey, systemPrompt, newHistory);
        addMessage('ai', reply);
        setGeminiHistory([
          ...newHistory,
          { role: 'model', parts: [{ text: reply }] },
        ]);
        return reply;
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, geminiHistory, addMessage]
  );

  const requestFeedback = useCallback(async () => {
    if (userMessages.length === 0) return;
    const apiKey = await AsyncStorage.getItem('gemini_api_key');
    if (!apiKey) throw new Error('APIキーが設定されていません');

    setIsFeedbackLoading(true);
    try {
      const result = await getFeedback(apiKey, userMessages);
      setFeedback(result);
      return result;
    } finally {
      setIsFeedbackLoading(false);
    }
  }, [userMessages]);

  return {
    messages,
    isLoading,
    feedback,
    isFeedbackLoading,
    userMessageCount: userMessages.length,
    sendMessage,
    resetChat,
    requestFeedback,
  };
}
