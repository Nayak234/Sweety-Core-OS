import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { OrbState } from '@/types';

interface OrbRingProps {
  size: number;
  baseOpacity: number;
  delay: number;
  color: string;
  cycleDuration: number;
  targetScale: number;
}

function OrbRing({ size, baseOpacity, delay, color, cycleDuration, targetScale }: OrbRingProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(targetScale, { duration: cycleDuration, easing: Easing.out(Easing.cubic) }),
          withTiming(1, { duration: cycleDuration, easing: Easing.in(Easing.cubic) })
        ),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(baseOpacity, { duration: cycleDuration * 0.4 }),
          withTiming(0, { duration: cycleDuration * 0.6 })
        ),
        -1,
        false
      )
    );
  }, [delay, baseOpacity, cycleDuration, targetScale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: color,
        },
        animStyle,
      ]}
    />
  );
}

interface GlowProps {
  color: string;
  size: number;
}

function OrbGlow({ color, size }: GlowProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 1200, easing: Easing.inOut(Easing.sine) }),
        withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.sine) })
      ),
      -1,
      false
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

interface VoiceOrbProps {
  state: OrbState;
  size?: number;
}

const STATE_COLORS: Record<OrbState, [string, string]> = {
  idle: ['#00D4FF', '#0080B0'],
  listening: ['#00EAFF', '#00A8D0'],
  processing: ['#BF5AF2', '#7B2FBE'],
  speaking: ['#00D68F', '#00966A'],
  wakeword: ['#FFD60A', '#FF9F0A'],
};

const STATE_RING_COLOR: Record<OrbState, string> = {
  idle: 'rgba(0, 212, 255, 0.6)',
  listening: 'rgba(0, 234, 255, 0.8)',
  processing: 'rgba(191, 90, 242, 0.7)',
  speaking: 'rgba(0, 214, 143, 0.7)',
  wakeword: 'rgba(255, 214, 10, 0.8)',
};

const STATE_CYCLE: Record<OrbState, number> = {
  idle: 2400,
  listening: 600,
  processing: 900,
  speaking: 700,
  wakeword: 500,
};

const STATE_SCALE: Record<OrbState, number> = {
  idle: 1.3,
  listening: 1.6,
  processing: 1.4,
  speaking: 1.5,
  wakeword: 1.7,
};

const STATE_GLOW: Record<OrbState, string> = {
  idle: 'rgba(0, 212, 255, 0.15)',
  listening: 'rgba(0, 212, 255, 0.35)',
  processing: 'rgba(123, 47, 190, 0.3)',
  speaking: 'rgba(0, 214, 143, 0.25)',
  wakeword: 'rgba(255, 214, 10, 0.3)',
};

export default function VoiceOrb({ state, size = 100 }: VoiceOrbProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (state === 'listening') {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 150 }),
          withTiming(0.97, { duration: 150 }),
          withTiming(1.03, { duration: 150 }),
          withTiming(1, { duration: 150 })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(1, { duration: 300 });
    }
  }, [state]);

  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const gradientColors = STATE_COLORS[state];
  const ringColor = STATE_RING_COLOR[state];
  const cycleDuration = STATE_CYCLE[state];
  const targetScale = STATE_SCALE[state];
  const glowColor = STATE_GLOW[state];
  const glowSize = size * 1.6;

  return (
    <View style={[styles.container, { width: size * 2.5, height: size * 2.5 }]}>
      {/* Glow backdrop */}
      <OrbGlow color={glowColor} size={glowSize} />

      {/* Animated rings */}
      <OrbRing
        size={size * 1.4}
        baseOpacity={0.55}
        delay={0}
        color={ringColor}
        cycleDuration={cycleDuration}
        targetScale={targetScale}
      />
      <OrbRing
        size={size * 1.75}
        baseOpacity={0.35}
        delay={cycleDuration * 0.25}
        color={ringColor}
        cycleDuration={cycleDuration}
        targetScale={targetScale * 1.1}
      />
      <OrbRing
        size={size * 2.1}
        baseOpacity={0.18}
        delay={cycleDuration * 0.5}
        color={ringColor}
        cycleDuration={cycleDuration}
        targetScale={targetScale * 1.2}
      />

      {/* Core orb */}
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2 }, coreStyle]}>
        <LinearGradient
          colors={[gradientColors[0], gradientColors[1], '#001828']}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.8, y: 0.9 }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
