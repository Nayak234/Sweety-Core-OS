import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import SetupProgress from '@/components/SetupProgress';
import { useVoice } from '@/hooks/useVoice';

const REQUIRED_SAMPLES = 3;

function WaveBar({ index, isActive }: { index: number; isActive: boolean }) {
  const height = useSharedValue(8);

  useEffect(() => {
    if (isActive) {
      const randomMax = 20 + Math.random() * 30;
      const duration = 300 + Math.random() * 200;
      height.value = withRepeat(
        withSequence(
          withTiming(randomMax, { duration }),
          withTiming(8, { duration })
        ),
        -1,
        false
      );
    } else {
      height.value = withTiming(8, { duration: 200 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, index]);

  const style = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return <Animated.View style={[styles.bar, style]} />;
}

export default function VoiceRegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setVoiceRegistered } = useApp();
  const { isRecording, startRecording, stopRecording } = useVoice();
  const [samples, setSamples] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top + 20;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom + 24;

  const handleRecord = async () => {
    if (isRecording) {
      // Stop recording
      if (timerRef.current) clearTimeout(timerRef.current);
      await stopRecording();
      setIsProcessing(true);
      // Simulate voice profile processing
      setTimeout(() => {
        setIsProcessing(false);
        const next = Math.min(samples + 1, REQUIRED_SAMPLES);
        setSamples(next);
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      }, 800);
    } else {
      await startRecording();
      // Auto-stop after 3 seconds
      timerRef.current = setTimeout(async () => {
        await stopRecording();
        setIsProcessing(true);
        setTimeout(() => {
          setIsProcessing(false);
          const next = Math.min(samples + 1, REQUIRED_SAMPLES);
          setSamples(next);
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }
        }, 800);
      }, 3000);
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Voice Registration',
      'Without voice registration, Sweety cannot verify your identity. You can register later in Settings.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => router.push('/setup/permissions'),
        },
      ]
    );
  };

  const handleContinue = async () => {
    await setVoiceRegistered(true);
    router.push('/setup/permissions');
  };

  const canContinue = samples >= REQUIRED_SAMPLES;

  const btnLabel = isProcessing
    ? 'Processing...'
    : isRecording
    ? 'Tap to stop'
    : samples === 0
    ? 'Start recording'
    : `Record again (${samples}/${REQUIRED_SAMPLES})`;

  return (
    <LinearGradient
      colors={[colors.background, '#0A1225', colors.background]}
      style={{ flex: 1 }}
      locations={[0, 0.5, 1]}
    >
      <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
        {/* Back */}
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
        </Pressable>

        {/* Progress */}
        <SetupProgress currentStep={2} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Register your voice
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            Say{' '}
            <Text style={{ color: colors.primary, fontFamily: 'Inter_700Bold' }}>
              "Sweety"
            </Text>{' '}
            clearly when you tap the button. Sweety will learn to recognize only your voice.
          </Text>
        </View>

        {/* Waveform visualizer */}
        <View style={[styles.waveContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.waveform}>
            {Array.from({ length: 20 }).map((_, i) => (
              <WaveBar key={i} index={i} isActive={isRecording} />
            ))}
          </View>
          <Text style={[styles.waveLabel, { color: colors.mutedForeground }]}>
            {isRecording
              ? 'Listening...'
              : isProcessing
              ? 'Analyzing voice...'
              : 'Voice wave inactive'}
          </Text>
        </View>

        {/* Sample progress */}
        <View style={styles.samplesRow}>
          {Array.from({ length: REQUIRED_SAMPLES }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.sampleDot,
                {
                  backgroundColor:
                    i < samples ? colors.primary : colors.muted,
                  borderColor:
                    i < samples ? colors.primary : colors.border,
                },
              ]}
            >
              {i < samples && (
                <Ionicons name="checkmark" size={12} color={colors.primaryForeground} />
              )}
            </View>
          ))}
          <Text style={[styles.sampleCount, { color: colors.mutedForeground }]}>
            {samples}/{REQUIRED_SAMPLES} samples
          </Text>
        </View>

        {/* Record button */}
        <Pressable
          onPress={handleRecord}
          disabled={isProcessing}
          style={({ pressed }) => [styles.recordBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <LinearGradient
            colors={
              isRecording
                ? ['#FF4444', '#CC0000']
                : ['#00D4FF', '#0080B0']
            }
            style={styles.recordBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons
              name={isRecording ? 'stop' : 'mic'}
              size={28}
              color="#FFFFFF"
            />
          </LinearGradient>
        </Pressable>

        <Text style={[styles.btnLabel, { color: colors.mutedForeground }]}>
          {btnLabel}
        </Text>

        {/* Navigation buttons */}
        <View style={styles.navRow}>
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [
              styles.skipBtn,
              { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.skipBtnText, { color: colors.mutedForeground }]}>
              Skip for now
            </Text>
          </Pressable>

          <Pressable
            onPress={handleContinue}
            disabled={!canContinue}
            style={({ pressed }) => [
              styles.continueBtn,
              { opacity: !canContinue ? 0.4 : pressed ? 0.85 : 1 },
            ]}
          >
            <LinearGradient
              colors={[colors.primary, '#0080B0']}
              style={styles.continueBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.continueBtnText, { color: colors.primaryForeground }]}>
                Continue
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  header: {
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
  },
  description: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 23,
  },
  waveContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 60,
  },
  bar: {
    width: 4,
    backgroundColor: '#00D4FF',
    borderRadius: 2,
  },
  waveLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
  },
  samplesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sampleDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sampleCount: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    marginLeft: 4,
  },
  recordBtn: {
    alignSelf: 'center',
  },
  recordBtnGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLabel: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: -16,
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
  },
  skipBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  skipBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  continueBtn: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  continueBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
