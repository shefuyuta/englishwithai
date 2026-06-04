// app/index.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useRouter } from 'expo-router';
import { COLORS, CHARACTERS, TOPICS, Character, Topic } from '../constants/data';
import { useChat } from '../hooks/useChat';

// ── Sub-components ──────────────────────────────────────────────

function CharacterBar({
  selected,
  onSelect,
}: {
  selected: Character;
  onSelect: (c: Character) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.charBar}
    >
      {CHARACTERS.map((c) => (
        <TouchableOpacity
          key={c.id}
          style={[
            styles.charChip,
            selected.id === c.id && { borderColor: c.color, backgroundColor: c.color + '22' },
          ]}
          onPress={() => onSelect(c)}
          activeOpacity={0.7}
        >
          <Text style={styles.charEmoji}>{c.avatar}</Text>
          <Text style={[styles.charName, selected.id === c.id && { color: c.color }]}>
            {c.name}
          </Text>
          <Text style={styles.charFlag}>{c.flag}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function TopicBar({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.topicBar}
    >
      {TOPICS.map((t) => (
        <TouchableOpacity
          key={t.id}
          style={[styles.topicChip, selected === t.id && styles.topicChipActive]}
          onPress={() => onSelect(t.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.topicEmoji}>{t.emoji}</Text>
          <Text style={[styles.topicLabel, selected === t.id && styles.topicLabelActive]}>
            {t.labelJa}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function MessageBubble({ msg }: { msg: { role: string; text: string; timestamp: Date } }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, []);

  if (msg.role === 'system') {
    return (
      <Text style={styles.systemMsg}>{msg.text}</Text>
    );
  }

  const isUser = msg.role === 'user';
  const time = msg.timestamp.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });

  return (
    <Animated.View
      style={[
        styles.msgRow,
        isUser ? styles.msgRowUser : styles.msgRowAi,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
        <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAi]}>
          {msg.text}
        </Text>
      </View>
      <Text style={[styles.msgTime, isUser ? styles.msgTimeUser : styles.msgTimeAi]}>{time}</Text>
    </Animated.View>
  );
}

// ── Main Screen ─────────────────────────────────────────────────

export default function ChatScreen() {
  const router = useRouter();
  const [selectedChar, setSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [selectedTopic, setSelectedTopic] = useState('free');
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const scrollRef = useRef<ScrollView>(null);

  const { messages, isLoading, userMessageCount, sendMessage, resetChat, requestFeedback } =
    useChat();

  // init
  useEffect(() => {
    resetChat(selectedChar);
  }, []);

  const handleCharSelect = useCallback(
    (c: Character) => {
      setSelectedChar(c);
      resetChat(c);
    },
    [resetChat]
  );

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    setInputText('');

    try {
      const reply = await sendMessage(text, selectedChar, selectedTopic);
      if (reply && ttsEnabled) {
        setIsSpeaking(true);
        Speech.speak(reply, {
          language: 'en-US',
          rate: 0.9,
          onDone: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false),
        });
      }
    } catch (e: any) {
      Alert.alert('エラー', e.message || '送信に失敗しました');
    }
  }, [inputText, isLoading, selectedChar, selectedTopic, sendMessage, ttsEnabled]);

  const handleFeedback = useCallback(async () => {
    if (userMessageCount === 0) {
      Alert.alert('ヒント', '先に英語で会話してからフィードバックを取得してください');
      return;
    }
    try {
      await requestFeedback();
      router.push('/feedback');
    } catch (e: any) {
      Alert.alert('エラー', e.message);
    }
  }, [userMessageCount, requestFeedback, router]);

  const stopSpeech = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, isLoading]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLogo}>
            Speak<Text style={styles.headerLogoAccent}>Lab</Text>
          </Text>
          <Text style={styles.headerSub}>
            {selectedChar.avatar} {selectedChar.name} · {selectedChar.role}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.iconBtn, ttsEnabled && styles.iconBtnActive]}
            onPress={() => { stopSpeech(); setTtsEnabled(!ttsEnabled); }}
          >
            <Ionicons
              name={ttsEnabled ? 'volume-high' : 'volume-mute'}
              size={18}
              color={ttsEnabled ? COLORS.accent : COLORS.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.feedbackBtn} onPress={handleFeedback}>
            <Ionicons name="bar-chart" size={14} color="white" />
            <Text style={styles.feedbackBtnText}>
              {userMessageCount > 0 ? `フィードバック (${userMessageCount})` : 'フィードバック'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CHARACTER BAR */}
      <CharacterBar selected={selectedChar} onSelect={handleCharSelect} />

      {/* TOPIC BAR */}
      <TopicBar selected={selectedTopic} onSelect={setSelectedTopic} />

      {/* MESSAGES */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🗣️</Text>
              <Text style={styles.emptyTitle}>英語で話しかけてみよう</Text>
              <Text style={styles.emptySub}>
                キャラクターとトピックを選んで{'\n'}英語で入力してみてください
              </Text>
            </View>
          )}
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}
          {isLoading && (
            <View style={styles.typingRow}>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={COLORS.textMuted} />
                <Text style={styles.typingText}>考え中...</Text>
              </View>
            </View>
          )}
          {isSpeaking && (
            <TouchableOpacity style={styles.speakingBadge} onPress={stopSpeech}>
              <Ionicons name="volume-high" size={12} color={COLORS.accentGreen} />
              <Text style={styles.speakingText}>再生中 · タップで停止</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* INPUT */}
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="英語で入力..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            maxLength={500}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons name="arrow-up" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Styles ──────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  flex: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLogo: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  headerLogoAccent: { color: COLORS.accent, fontStyle: 'italic' },
  headerSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  iconBtnActive: { borderColor: COLORS.accent },
  feedbackBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.accentBlue,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 20,
  },
  feedbackBtnText: { color: 'white', fontSize: 11, fontWeight: '700' },

  // Character Bar
  charBar: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  charChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  charEmoji: { fontSize: 15 },
  charName: { fontSize: 12, fontWeight: '700', color: COLORS.textDim },
  charFlag: { fontSize: 11 },

  // Topic Bar
  topicBar: { paddingHorizontal: 12, paddingBottom: 10, gap: 6 },
  topicChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  topicChipActive: { borderColor: COLORS.accentGreen, backgroundColor: COLORS.accentGreen + '20' },
  topicEmoji: { fontSize: 11 },
  topicLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted },
  topicLabelActive: { color: COLORS.accentGreen },

  // Messages
  messages: { flex: 1 },
  messagesContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 4 },

  systemMsg: {
    textAlign: 'center', fontSize: 11, color: COLORS.textMuted,
    marginVertical: 8,
  },

  msgRow: { marginVertical: 3 },
  msgRowUser: { alignItems: 'flex-end' },
  msgRowAi: { alignItems: 'flex-start' },

  bubble: { maxWidth: '80%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleUser: {
    backgroundColor: COLORS.accent,
    borderBottomRightRadius: 4,
  },
  bubbleAi: {
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: COLORS.border,
  },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  bubbleTextUser: { color: 'white', fontWeight: '500' },
  bubbleTextAi: { color: COLORS.text },

  msgTime: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  msgTimeUser: { marginRight: 2 },
  msgTimeAi: { marginLeft: 2 },

  typingRow: { alignItems: 'flex-start' },
  typingBubble: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 16, borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: COLORS.border,
  },
  typingText: { fontSize: 13, color: COLORS.textMuted },

  speakingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    alignSelf: 'center',
    backgroundColor: COLORS.accentGreen + '22',
    borderWidth: 1, borderColor: COLORS.accentGreen,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, marginTop: 4,
  },
  speakingText: { fontSize: 10, color: COLORS.accentGreen, fontWeight: '600' },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 10 },
  emptyIcon: { fontSize: 52, opacity: 0.3 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDim, opacity: 0.6 },
  emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },

  // Input
  inputArea: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 10,
    color: COLORS.text, fontSize: 15,
    maxHeight: 100,
    lineHeight: 20,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.border },
});
