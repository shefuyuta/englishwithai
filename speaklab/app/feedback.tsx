// app/feedback.tsx
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/data';
import { useChat } from '../hooks/useChat';

function ScoreBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <View style={styles.scoreRow}>
      <Text style={styles.scoreLabel}>{label}</Text>
      <View style={styles.scoreTrack}>
        <View style={[styles.scoreFill, { width: `${score}%` as any, backgroundColor: color }]} />
      </View>
      <Text style={[styles.scoreVal, { color }]}>{score}</Text>
    </View>
  );
}

function getScoreColor(score: number) {
  if (score >= 80) return COLORS.accentGreen;
  if (score >= 60) return COLORS.accentYellow;
  return COLORS.accent;
}

export default function FeedbackScreen() {
  const { feedback, isFeedbackLoading, userMessageCount } = useChat();

  if (isFeedbackLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>AIが分析中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!feedback) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📊 フィードバック</Text>
        </View>
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>💬</Text>
          <Text style={styles.emptyTitle}>まだフィードバックがありません</Text>
          <Text style={styles.emptySub}>
            {userMessageCount === 0
              ? 'ChatタブでAIと英会話してから\nフィードバックボタンを押してください'
              : `${userMessageCount}件の発言を分析できます。\nChatタブの「フィードバック」ボタンを押してください`}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const { grammar: g, vocabulary: v, pronunciation_hints: p, overall: o } = feedback;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 フィードバック</Text>
        <Text style={styles.headerSub}>英語スキル分析レポート</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* OVERALL */}
        <View style={[styles.card, styles.cardOverall]}>
          <View style={styles.cardHeader}>
            <Ionicons name="star" size={14} color={COLORS.accentYellow} />
            <Text style={[styles.cardTitle, { color: COLORS.accentYellow }]}>総合評価</Text>
          </View>
          <ScoreBar label="総合" score={o.score} color={getScoreColor(o.score)} />
          <Text style={styles.summaryText}>{o.summary}</Text>
          <View style={styles.nextStepsBox}>
            <Text style={styles.nextStepsLabel}>Next Steps</Text>
            <Text style={styles.nextStepsText}>{o.next_steps}</Text>
          </View>
        </View>

        {/* GRAMMAR */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="document-text-outline" size={14} color={COLORS.accent} />
            <Text style={[styles.cardTitle, { color: COLORS.accent }]}>📝 文法 (Grammar)</Text>
          </View>
          <ScoreBar label="スコア" score={g.score} color={getScoreColor(g.score)} />
          {g.good_points ? (
            <View style={styles.goodBox}>
              <Text style={styles.goodLabel}>✓ Good</Text>
              <Text style={styles.goodText}>{g.good_points}</Text>
            </View>
          ) : null}
          {g.errors?.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionMini}>修正ポイント</Text>
              {g.errors.map((e, i) => (
                <View key={i} style={styles.errorBox}>
                  <View style={styles.errorTop}>
                    <Text style={styles.errorWrong}>{e.original}</Text>
                    <Ionicons name="arrow-forward" size={12} color={COLORS.textMuted} />
                    <Text style={styles.errorCorrect}>{e.corrected}</Text>
                  </View>
                  <Text style={styles.errorExplain}>{e.explanation}</Text>
                </View>
              ))}
            </View>
          )}
          {g.tips ? <Text style={styles.tipText}>💡 {g.tips}</Text> : null}
        </View>

        {/* VOCABULARY */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="bulb-outline" size={14} color={COLORS.accentBlue} />
            <Text style={[styles.cardTitle, { color: COLORS.accentBlue }]}>💡 語彙・表現 (Vocabulary)</Text>
          </View>
          <ScoreBar label="スコア" score={v.score} color={getScoreColor(v.score)} />
          {v.good_words ? (
            <View style={styles.goodBox}>
              <Text style={styles.goodLabel}>✓ Good</Text>
              <Text style={styles.goodText}>{v.good_words}</Text>
            </View>
          ) : null}
          {v.better_alternatives?.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionMini}>より自然な表現</Text>
              {v.better_alternatives.map((b, i) => (
                <View key={i} style={styles.betterBox}>
                  <View style={styles.errorTop}>
                    <Text style={styles.errorWrong}>「{b.used}」</Text>
                    <Ionicons name="arrow-forward" size={12} color={COLORS.textMuted} />
                    <Text style={[styles.errorCorrect, { color: COLORS.accentBlue }]}>{b.better}</Text>
                  </View>
                  <Text style={styles.errorExplain}>{b.reason}</Text>
                </View>
              ))}
            </View>
          )}
          {v.tips ? <Text style={styles.tipText}>💡 {v.tips}</Text> : null}
        </View>

        {/* PRONUNCIATION */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="mic-outline" size={14} color={COLORS.accentGreen} />
            <Text style={[styles.cardTitle, { color: COLORS.accentGreen }]}>🎤 発音ヒント (Pronunciation)</Text>
          </View>
          <ScoreBar label="推定" score={p.score} color={getScoreColor(p.score)} />
          {p.words_to_practice?.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionMini}>練習が必要な単語</Text>
              <View style={styles.wordTags}>
                {p.words_to_practice.map((w, i) => (
                  <View key={i} style={styles.wordTag}>
                    <Text style={styles.wordTagText}>{w}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {p.tips ? <Text style={styles.tipText}>💡 {p.tips}</Text> : null}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  loadingText: { color: COLORS.textMuted, fontSize: 14, marginTop: 8 },
  emptyIcon: { fontSize: 48, opacity: 0.3 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textDim, textAlign: 'center' },
  emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },

  header: {
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },

  content: { padding: 16, gap: 14 },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 16,
  },
  cardOverall: { borderColor: COLORS.accentYellow + '44' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  cardTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },

  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  scoreLabel: { fontSize: 11, color: COLORS.textMuted, width: 50 },
  scoreTrack: { flex: 1, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  scoreFill: { height: '100%', borderRadius: 3 },
  scoreVal: { fontSize: 12, fontWeight: '700', width: 24, textAlign: 'right' },

  summaryText: { fontSize: 13, color: COLORS.textDim, lineHeight: 20, marginTop: 10 },
  nextStepsBox: {
    backgroundColor: COLORS.surface, borderRadius: 8,
    padding: 10, marginTop: 10,
    borderLeftWidth: 3, borderLeftColor: COLORS.accentYellow,
  },
  nextStepsLabel: { fontSize: 10, fontWeight: '800', color: COLORS.accentYellow, marginBottom: 4, letterSpacing: 0.5 },
  nextStepsText: { fontSize: 12, color: COLORS.textDim, lineHeight: 18 },

  goodBox: {
    backgroundColor: COLORS.accentGreen + '15',
    borderRadius: 8, padding: 10, marginTop: 10,
    borderLeftWidth: 3, borderLeftColor: COLORS.accentGreen,
  },
  goodLabel: { fontSize: 10, fontWeight: '800', color: COLORS.accentGreen, marginBottom: 3 },
  goodText: { fontSize: 12, color: COLORS.textDim, lineHeight: 18 },

  sectionMini: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5, marginBottom: 6 },

  errorBox: {
    backgroundColor: COLORS.accent + '12',
    borderRadius: 8, padding: 10, marginBottom: 6,
    borderLeftWidth: 3, borderLeftColor: COLORS.accent,
  },
  betterBox: {
    backgroundColor: COLORS.accentBlue + '12',
    borderRadius: 8, padding: 10, marginBottom: 6,
    borderLeftWidth: 3, borderLeftColor: COLORS.accentBlue,
  },
  errorTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  errorWrong: { fontSize: 13, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  errorCorrect: { fontSize: 13, fontWeight: '700', color: COLORS.accent },
  errorExplain: { fontSize: 11, color: COLORS.textDim, lineHeight: 17 },

  tipText: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18, marginTop: 10, fontStyle: 'italic' },

  wordTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  wordTag: {
    backgroundColor: COLORS.accentGreen + '20',
    borderWidth: 1, borderColor: COLORS.accentGreen,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  wordTagText: { fontSize: 12, color: COLORS.accentGreen, fontWeight: '600' },
});
