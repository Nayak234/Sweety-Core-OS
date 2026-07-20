import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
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
  idle: 'SWEETY IS SLEEPING',
  listening: 'LISTENING...',
  processing: 'PROCESSING...',
  speaking: 'RESPONDING...',
  wakeword: 'WAKE WORD DETECTED',
};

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

  // Last assistant message for preview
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
      // Stop recording
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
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
            settings.ollamaBaseUrl
          );
        } else {
          // No transcript — show text input as fallback
          setShowInput(true);
          setOrbState('idle');
          setTimeout(() => inputRef.current?.focus(), 100);
        }
      }
    } else {
      // Start recording
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      if (Platform.OS === 'web') {
        // Web doesn't support recording — show text input
        setShowInput(true);
        setOrbState('listening');
        setTimeout(() => inputRef.current?.focus(), 100);
      } else {
        setOrbState('listening');
        await startRecording();
      }
    }
  };

  const handleSendText = async () => {
    const text = textInput.trim();
    if (!text || isStreaming) return;
    setTextInput('');
    setShowInput(false);
    setOrbState('processing');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    await sendMessage(
      text,
      settings.aiProvider,
      getAPIKey(settings.aiProvider),
      settings.language,
      settings.ollamaBaseUrl
    );
  };

  const toggleInput = () => {
    setShowInput((v) => !v);
    if (!showInput) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const currentOrbState = isRecording ? 'listening' : orbState;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <LinearGradient
        colors={[colors.background, '#040810', colors.background]}
        style={[styles.container, { paddingTop: topPad }]}
        locations={[0, 0.5, 1]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.sweetyLabel, { color: colors.primary }]}>SWEETY</Text>
            <Text style={[styles.providerLabel, { color: colors.mutedForeground }]}>
              {settings.aiProvider.toUpperCase()} · {settings.language.toUpperCase()}
            </Text>
          </View>
          <Pressable
            onPress={toggleInput}
            style={({ pressed }) => [
              styles.keyboardBtn,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons
              name={showInput ? 'mic-outline' : 'keypad-outline'}
              size={20}
              color={colors.mutedForeground}
            />
          </Pressable>
        </View>

        {/* Main orb area */}
        <Pressable
          style={styles.orbArea}
          onPress={handleOrbPress}
          disabled={isStreaming && !isRecording}
        >
          <VoiceOrb state={currentOrbState} size={110} />

          {/* Status label */}
          <Text style={[styles.stateLabel, { color: colors.primary }]}>
            {STATE_LABEL[currentOrbState] ?? STATE_LABEL.idle}
          </Text>

          {!isRecording && !isStreaming && (
            <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>
              Tap to speak
            </Text>
          )}
        </Pressable>

        {/* Response preview */}
        {previewText && (
          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text
              style={[styles.previewText, { color: colors.foreground }]}
              numberOfLines={4}
            >
              {previewText}
            </Text>
            {isStreaming && (
              <View style={styles.streamingDots}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <View style={[styles.dot, { backgroundColor: colors.primary, opacity: 0.6 }]} />
                <View style={[styles.dot, { backgroundColor: colors.primary, opacity: 0.3 }]} />
              </View>
            )}
          </View>
        )}

        {/* Text input area */}
        {showInput && (
          <View
            style={[
              styles.inputRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginBottom: Platform.OS === 'web' ? 34 : botPad + 8,
              },
            ]}
          >
            <TextInput
              ref={inputRef}
              value={textInput}
              onChangeText={setTextInput}
              placeholder="Type a command or question..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.textInput, { color: colors.foreground }]}
              multiline
              onSubmitEditing={handleSendText}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSendText}
              disabled={!textInput.trim() || isStreaming}
              style={({ pressed }) => [
                styles.sendBtn,
                {
                  backgroundColor:
                    textInput.trim() && !isStreaming
                      ? colors.primary
                      : colors.muted,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color={textInput.trim() && !isStreaming ? colors.primaryForeground : colors.mutedForeground}
              />
            </Pressable>
          </View>
        )}
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  sweetyLabel: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 5,
  },
  providerLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 1.5,
    marginTop: 2,
  },
  keyboardBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  stateLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 3,
    textAlign: 'center',
  },
  tapHint: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
  },
  previewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  previewText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 23,
  },
  streamingDots: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 0,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    maxHeight: 100,
    lineHeight: 22,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
