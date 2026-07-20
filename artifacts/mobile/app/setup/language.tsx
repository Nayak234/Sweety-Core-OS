import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import SetupProgress from '@/components/SetupProgress';
import { LANGUAGES } from '@/constants/languages';
import type { LanguageCode } from '@/constants/languages';

export default function LanguageScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setLanguage, settings } = useApp();
  const [selected, setSelected] = useState<LanguageCode>(settings.language);

  const handleSelect = (code: LanguageCode) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    setSelected(code);
  };

  const handleContinue = async () => {
    await setLanguage(selected);
    router.push('/setup/voice');
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top + 20;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom + 24;

  return (
    <LinearGradient
      colors={[colors.background, '#0A1225', colors.background]}
      style={{ flex: 1 }}
      locations={[0, 0.5, 1]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad, paddingBottom: botPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress */}
        <SetupProgress currentStep={1} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>SWEETY</Text>
          <Text style={[styles.subtitle, { color: colors.foreground }]}>
            Choose your language
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            This will be the default language for voice and responses
          </Text>
        </View>

        {/* Language cards */}
        <View style={styles.grid}>
          {LANGUAGES.map((lang) => {
            const isSelected = selected === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => handleSelect(lang.code)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: isSelected
                      ? `${colors.primary}15`
                      : colors.card,
                    borderColor: isSelected ? colors.primary : colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                {isSelected && (
                  <View
                    style={[
                      styles.selectedBadge,
                      { backgroundColor: colors.primary },
                    ]}
                  />
                )}
                <Text style={[styles.nativeName, { color: colors.foreground }]}>
                  {lang.nativeName}
                </Text>
                <Text style={[styles.langName, { color: colors.mutedForeground }]}>
                  {lang.name}
                </Text>
                {isSelected && (
                  <Text style={[styles.checkmark, { color: colors.primary }]}>✓</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Continue button */}
        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueBtn, { opacity: pressed ? 0.85 : 1 }]}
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
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    gap: 32,
    alignItems: 'stretch',
  },
  header: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 6,
  },
  subtitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
    lineHeight: 36,
  },
  description: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    minHeight: 100,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  selectedBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  nativeName: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  langName: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  checkmark: {
    position: 'absolute',
    top: 12,
    right: 14,
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  continueBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  continueBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueBtnText: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
});
