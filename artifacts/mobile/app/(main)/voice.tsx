import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import { useConversation } from '@/contexts/ConversationContext';
import VoiceOrb from '@/components/VoiceOrb';
import { useVoice } from '@/hooks/useVoice';

const STATE_LABEL: Record<string, string> = {
  idle: 'READY FOR YOU',
  listening: 'LISTENING...',
  processing: 'THINKING...',
  speaking: 'RESPONDING...',
  wakeword: 'WAKE WORD DETECTED',
};

const quickActions = [
  { icon: 'globe-outline', label: 'Browser' },
  { icon: 'document-text-outline', label: 'Files' },
  { icon: 'code-slash-outline', label: 'Build' },
  { icon: 'logo-github', label: 'GitHub' },
];

export default function VoiceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, getAPIKey } = useApp();
  const { messages, isStreaming, streamingContent, orbState, sendMessage, setOrbState } =
    useConversation();
  const { isRecording, startRecording, stopRecording, transcribe } = useVoice();
  const [textInput, setTextInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const currentOrbState = isRecording ? 'listening' : orbState;
  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  const previewText =
    isStreaming && streamingContent
      ? streamingContent
      : lastMessage?.role === 'assistant'
        ? lastMessage.content
        : null;

  const handleOrbPress = async () => {
    if (isStreaming) return;
    if (isRecording) {
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      const uri = await stopRecording();
      if (uri) {
        setOrbState('processing');
        const apiKey = getAPIKey('openai');
        const transcript = apiKey ? await transcribe(apiKey, uri) : '';
        if (transcript) {
          await sendMessage(
            transcript,
            settings.aiProvider,
            getAPIKey(settings.aiProvider),
            settings.language,
            settings.ollamaBaseUrl,
          );
        } else {
          setShowInput(true);
          setOrbState('idle');
          setTimeout(() => inputRef.current?.focus(), 100);
        }
      }
      return;
    }

    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (Platform.OS === 'web') {
      setShowInput(true);
      setOrbState('listening');
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setOrbState('listening');
      await startRecording();
    }
  };

  const handleSendText = async () => {
    const text = textInput.trim();
    if (!text || isStreaming) return;
    setTextInput('');
    setShowInput(false);
    setOrbState('processing');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await sendMessage(
      text,
      settings.aiProvider,
      getAPIKey(settings.aiProvider),
      settings.language,
      settings.ollamaBaseUrl,
    );
  };

  const toggleInput = () => {
    setShowInput((value) => !value);
    if (!showInput) setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={[colors.background, '#06101A', colors.background]}
        style={[styles.container, { paddingTop: topPad }]}
      >
        <View style={styles.header}>
          <View>
            <View style={styles.brandRow}>
              <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.brand, { color: colors.primary }]}>SWEETY</Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>PERSONAL AI OPERATING SYSTEM</Text>
          </View>
          <View style={[styles.coreBadge, { borderColor: `${colors.primary}45`, backgroundColor: `${colors.primary}10` }]}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={[styles.coreBadgeText, { color: colors.primary }]}>CORE ONLINE</Text>
          </View>
        </View>

        <View style={styles.systemStrip}>
          {[
            ['phone-portrait-outline', 'PHONE', 'CONNECTED'],
            ['desktop-outline', 'WINDOWS', 'READY'],
            ['wifi-outline', 'NETWORK', 'ONLINE'],
          ].map(([icon, label, value]) => (
            <View key={label} style={[styles.systemItem, { borderColor: colors.border, backgroundColor: `${colors.card}B8` }]}>
              <Ionicons name={icon as any} size={15} color={colors.primary} />
              <View>
                <Text style={[styles.systemLabel, { color: colors.mutedForeground }]}>{label}</Text>
                <Text style={[styles.systemValue, { color: colors.foreground }]}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          style={styles.coreArea}
          onPress={handleOrbPress}
          disabled={isStreaming && !isRecording}
        >
          <View style={[styles.orbHalo, { borderColor: `${colors.primary}22` }]}>
            <View style={[styles.orbHaloInner, { borderColor: `${colors.primary}35` }]}>
              <VoiceOrb state={currentOrbState} size={118} />
            </View>
          </View>
          <Text style={[styles.state, { color: colors.primary }]}>{STATE_LABEL[currentOrbState] ?? STATE_LABEL.idle}</Text>
          <Text style={[styles.commandHint, { color: colors.mutedForeground }]}>Say “Sweety” or tap the core</Text>
        </Pressable>

        <View style={[styles.commandCard, { borderColor: colors.border, backgroundColor: `${colors.card}E8` }]}>
          <View style={styles.commandHeader}>
            <View style={styles.commandTitleRow}>
              <Ionicons name="flash-outline" size={15} color={colors.primary} />
              <Text style={[styles.commandTitle, { color: colors.foreground }]}>COMMAND CENTER</Text>
            </View>
            <Text style={[styles.commandMeta, { color: colors.mutedForeground }]}>{settings.aiProvider.toUpperCase()}</Text>
          </View>
          <Text style={[styles.commandText, { color: colors.mutedForeground }]}>
            {previewText || 'Ready to plan, execute, verify and report your next task.'}
          </Text>
          {isStreaming && <View style={[styles.progress, { backgroundColor: colors.primary }]} />}
        </View>

        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>QUICK ACTIONS</Text>
          <Text style={[styles.sectionMeta, { color: colors.mutedForeground }]}>AGENT MESH</Text>
        </View>
        <View style={styles.quickGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.label}
              onPress={() => {
                setTextInput(`Open ${action.label}`);
                setShowInput(true);
                setTimeout(() => inputRef.current?.focus(), 100);
              }}
              style={({ pressed }) => [
                styles.quickAction,
                { borderColor: colors.border, backgroundColor: `${colors.card}B8`, opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <Ionicons name={action.icon as any} size={18} color={colors.primary} />
              <Text style={[styles.quickText, { color: colors.foreground }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>

        {showInput && (
          <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.card, marginBottom: botPad + 8 }]}>
            <TextInput
              ref={inputRef}
              value={textInput}
              onChangeText={setTextInput}
              placeholder="Tell Sweety what to do..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground }]}
              multiline
            />
            <Pressable
              onPress={handleSendText}
              disabled={!textInput.trim() || isStreaming}
              style={[styles.send, { backgroundColor: textInput.trim() && !isStreaming ? colors.primary : colors.muted }]}
            >
              <Ionicons name="arrow-up" size={19} color={textInput.trim() && !isStreaming ? colors.primaryForeground : colors.mutedForeground} />
            </Pressable>
          </View>
        )}

        {!showInput && (
          <Pressable onPress={toggleInput} style={[styles.textMode, { borderColor: colors.border }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.mutedForeground} />
            <Text style={[styles.textModeLabel, { color: colors.mutedForeground }]}>Type a command instead</Text>
          </Pressable>
        )}
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  brand: { fontSize: 17, fontFamily: 'Inter_700Bold', letterSpacing: 5 },
  subtitle: { fontSize: 8, fontFamily: 'Inter_500Medium', letterSpacing: 1.5, marginTop: 3 },
  coreBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 16, paddingHorizontal: 9, paddingVertical: 7 },
  coreBadgeText: { fontSize: 8, fontFamily: 'Inter_700Bold', letterSpacing: 0.8 },
  systemStrip: { flexDirection: 'row', gap: 7, marginBottom: 4 },
  systemItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 8 },
  systemLabel: { fontSize: 7, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.6 },
  systemValue: { fontSize: 8, fontFamily: 'Inter_700Bold', marginTop: 1 },
  coreArea: { flex: 1, minHeight: 250, alignItems: 'center', justifyContent: 'center' },
  orbHalo: { width: 218, height: 218, borderRadius: 109, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  orbHaloInner: { width: 178, height: 178, borderRadius: 89, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  state: { marginTop: 16, fontSize: 11, fontFamily: 'Inter_700Bold', letterSpacing: 2.5 },
  commandHint: { marginTop: 6, fontSize: 11, fontFamily: 'Inter_400Regular' },
  commandCard: { borderWidth: 1, borderRadius: 16, padding: 13, marginBottom: 12 },
  commandHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  commandTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  commandTitle: { fontSize: 9, fontFamily: 'Inter_700Bold', letterSpacing: 1.1 },
  commandMeta: { fontSize: 8, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  commandText: { fontSize: 12, lineHeight: 18, fontFamily: 'Inter_400Regular', marginTop: 7 },
  progress: { height: 2, borderRadius: 1, marginTop: 9, width: '42%' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  sectionTitle: { fontSize: 9, fontFamily: 'Inter_700Bold', letterSpacing: 1.2 },
  sectionMeta: { fontSize: 8, fontFamily: 'Inter_500Medium', letterSpacing: 0.7 },
  quickGrid: { flexDirection: 'row', gap: 7 },
  quickAction: { flex: 1, minHeight: 52, borderWidth: 1, borderRadius: 13, alignItems: 'center', justifyContent: 'center', gap: 4 },
  quickText: { fontSize: 9, fontFamily: 'Inter_600SemiBold' },
  textMode: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingVertical: 9, marginTop: 8, marginBottom: 8 },
  textModeLabel: { fontSize: 10, fontFamily: 'Inter_500Medium' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderWidth: 1, borderRadius: 15, padding: 9, marginTop: 8 },
  input: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular', minHeight: 38, maxHeight: 90, paddingHorizontal: 4 },
  send: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
