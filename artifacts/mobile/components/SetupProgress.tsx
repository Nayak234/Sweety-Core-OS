import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface SetupProgressProps {
  currentStep: number; // 1-based
  totalSteps?: number;
  labels?: string[];
}

export default function SetupProgress({
  currentStep,
  totalSteps = 3,
  labels = ['Language', 'Voice', 'Permissions'],
}: SetupProgressProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }).map((_, i) => {
        const step = i + 1;
        const isDone = step < currentStep;
        const isActive = step === currentStep;

        return (
          <React.Fragment key={step}>
            {i > 0 && (
              <View
                style={[
                  styles.line,
                  {
                    backgroundColor: isDone || isActive ? colors.primary : colors.border,
                  },
                ]}
              />
            )}
            <View style={styles.stepWrapper}>
              <View
                style={[
                  styles.dot,
                  isActive && { borderWidth: 2, borderColor: colors.primary, backgroundColor: `${colors.primary}20` },
                  isDone && { backgroundColor: colors.primary },
                  !isActive && !isDone && { backgroundColor: colors.muted },
                ]}
              >
                {isDone && (
                  <Text style={[styles.check, { color: colors.primaryForeground }]}>✓</Text>
                )}
                {isActive && (
                  <View style={[styles.innerDot, { backgroundColor: colors.primary }]} />
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: isActive
                      ? colors.primary
                      : isDone
                      ? colors.foreground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {labels[i]}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  stepWrapper: {
    alignItems: 'center',
    width: 70,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  check: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  label: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    marginTop: 6,
    textAlign: 'center',
  },
  line: {
    flex: 1,
    height: 1.5,
    marginTop: 16,
    marginHorizontal: 4,
  },
});
