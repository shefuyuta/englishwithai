// app/settings.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/data';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [speechRate, setSpeechRate] = useState('0.9');
  const [autoSpeak, setAutoSpeak] = useState(true);

  useEffect(() => {
    (async () => {
      const key = await AsyncStorage.getItem('gemini_api_key');
      if (key) setApiKey(key);
      const rate = await AsyncStorage.getItem('speech_rate');
      if (rate) setSpeechRate(rate);
      const auto = await AsyncStorage.getItem('auto_speak');
      if (auto !== null) setAutoSpeak(auto === 'true');
    })();
  }, []);

  const saveSettings = async () => {
    if (!apiKey.trim()) {
      Alert.alert('エラー', 'APIキーを入力してください');
      return;
    }
    await AsyncStorage.setItem('gemini_api_key', apiKey.trim());
    await AsyncStorage.setItem('speech_rate', speechRate);
    await AsyncStorage.setItem('auto_speak', String(autoSpeak));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearAll = () => {
    Alert.alert('確認', '全ての設定と会話履歴を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.clear();
          setApiKey('');
          setSpeechRate('0.9');
          setAutoSpeak(true);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚙️ 設定</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* API KEY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔑 Gemini API</Text>
          <Text style={styles.sectionDesc}>
            Google AI Studio から無料で取得できます。1日50リクエストまで無料。
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="AIza..."
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowKey(!showKey)}>
              <Ionicons
                name={showKey ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => Linking.openURL('https://aistudio.google.com/app/apikey')}
          >
            <Ionicons name="open-outline" size={13} color={COLORS.accentBlue} />
            <Text style={styles.linkText}>Google AI Studio でAPIキーを取得</Text>
          </TouchableOpacity>
        </View>

        {/* SPEECH */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎙️ 音声設定</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>AIの返答を自動読み上げ</Text>
              <Text style={styles.settingDesc}>AIの返答を音声で自動再生します</Text>
            </View>
            <Switch
              value={autoSpeak}
              onValueChange={setAutoSpeak}
              trackColor={{ false: COLORS.border, true: COLORS.accent + '80' }}
              thumbColor={autoSpeak ? COLORS.accent : COLORS.textMuted}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>読み上げ速度</Text>
              <Text style={styles.settingDesc}>現在: {parseFloat(speechRate).toFixed(1)}x</Text>
            </View>
            <View style={styles.rateButtons}>
              {['0.7', '0.9', '1.0', '1.2'].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.rateBtn, speechRate === r && styles.rateBtnActive]}
                  onPress={() => setSpeechRate(r)}
                >
                  <Text style={[styles.rateBtnText, speechRate === r && styles.rateBtnTextActive]}>
                    {r}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* INFO */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ アプリ情報</Text>
          <View style={styles.infoGrid}>
            {[
              { label: 'AI モデル', value: 'Gemini 2.0 Flash' },
              { label: 'TTS', value: 'expo-speech (無料)' },
              { label: 'データ保存', value: 'ローカルのみ' },
              { label: 'バージョン', value: '1.0.0' },
            ].map((item) => (
              <View key={item.label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* SAVE */}
        <TouchableOpacity
          style={[styles.saveBtn, saved && styles.saveBtnSuccess]}
          onPress={saveSettings}
        >
          <Ionicons name={saved ? 'checkmark' : 'save-outline'} size={16} color="white" />
          <Text style={styles.saveBtnText}>{saved ? '保存しました！' : '設定を保存'}</Text>
        </TouchableOpacity>

        {/* DANGER */}
        <TouchableOpacity style={styles.dangerBtn} onPress={clearAll}>
          <Ionicons name="trash-outline" size={14} color={COLORS.accent} />
          <Text style={styles.dangerBtnText}>全データをリセット</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },

  content: { padding: 16, gap: 16 },

  section: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 16, gap: 10,
  },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  sectionDesc: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1, height: 44, color: COLORS.text,
    fontSize: 14, fontFamily: Platform_mono(),
  },
  eyeBtn: { padding: 8 },

  linkBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingVertical: 4,
  },
  linkText: { fontSize: 12, color: COLORS.accentBlue, fontWeight: '600' },

  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 12,
    paddingVertical: 4,
  },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  settingDesc: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },

  rateButtons: { flexDirection: 'row', gap: 5 },
  rateBtn: {
    paddingHorizontal: 8, paddingVertical: 5,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  rateBtnActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accent + '20' },
  rateBtnText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  rateBtnTextActive: { color: COLORS.accent },

  infoGrid: { gap: 8 },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 12, color: COLORS.textMuted },
  infoValue: { fontSize: 12, color: COLORS.textDim, fontWeight: '600' },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.accent,
    paddingVertical: 14, borderRadius: 12,
  },
  saveBtnSuccess: { backgroundColor: COLORS.accentGreen },
  saveBtnText: { color: 'white', fontSize: 15, fontWeight: '800' },

  dangerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.accent + '60',
    backgroundColor: COLORS.accent + '10',
  },
  dangerBtnText: { color: COLORS.accent, fontSize: 13, fontWeight: '600' },
});

// Platform helper to avoid import issues
function Platform_mono() {
  return undefined; // will use default monospace
}
