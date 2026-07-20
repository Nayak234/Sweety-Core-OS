import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import { useConversation } from '@/contexts/ConversationContext';
import { useMemory } from '@/contexts/MemoryContext';
import type { AIProvider } from '@/types';
import { LANGUAGES } from '@/constants/languages';

const PROVIDERS: { id: AIProvider; name: string; description: string; icon: string }[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT-4o-mini · Fast & capable',
    icon: 'sparkles-outline',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Gemini 1.5 Flash · Multimodal',
    icon: 'logo-google',
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    description: 'Claude 3 Haiku · Precise',
    icon: 'shield-outline',
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    description: 'Self-hosted · Private',
    icon: 'hardware-chip-outline',
  },
];

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
      {title}
    </Text>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  destructive,
  trailing,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  destructive?: boolean;
  trailing?: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View
        style={[
          styles.rowIcon,
          {
            backgroundColor: destructive ? `${colors.destructive}15` : `${colors.primary}15`,
          },
        ]}
      >
        <Ionicons
          name={icon as Parameters<typeof Ionicons>[0]['name']}
          size={18}
          color={destructive ? colors.destructive : colors.primary}
        />
      </View>
      <View style={styles.rowContent}>
        <Text
          style={[
            styles.rowLabel,
            { color: destructive ? colors.destructive : colors.foreground },
          ]}
        >
          {label}
        </Text>
        {value && (
          <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>
            {value}
          </Text>
        )}
      </View>
      {trailing ?? (
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      )}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { settings, apiKeys, setAIProvider, setAPIKey, setLanguage, setOllamaBaseUrl, resetSetup } =
    useApp();
  const { clearConversation } = useConversation();
  const { clearMemories } = useMemory();
  const [editingKey, setEditingKey] = useState<AIProvider | null>(null);
  const [keyValue, setKeyValue] = useState('');
  const [showKeys, setShowKeys] = useState<Record<AIProvider, boolean>>({
    openai: false,
    gemini: false,
    claude: false,
    ollama: false,
  });

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  const handleSaveKey = async () => {
    if (!editingKey) return;
    await setAPIKey(editingKey, keyValue.trim());
    setEditingKey(null);
    setKeyValue('');
  };

  const handleClearHistory = () => {
    Alert.alert('Clear conversation history', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearConversation() },
    ]);
  };

  const handleClearMemory = () => {
    Alert.alert('Clear all memory', 'All stored memories will be deleted permanently.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearMemories() },
    ]);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Sweety',
      'This will delete all data and restart the setup wizard.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await clearConversation();
            await clearMemories();
            await resetSetup();
            router.replace('/setup/language');
          },
        },
      ]
    );
  };

  const maskKey = (key: string) =>
    key.length > 8 ? `${key.slice(0, 4)}${'·'.repeat(16)}${key.slice(-4)}` : '';

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* AI Provider */}
        <SectionHeader title="AI PROVIDER" />
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {PROVIDERS.map((p) => {
            const isActive = settings.aiProvider === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => setAIProvider(p.id)}
                style={({ pressed }) => [
                  styles.providerRow,
                  {
                    borderBottomColor: colors.border,
                    backgroundColor: isActive ? `${colors.primary}08` : 'transparent',
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View style={[styles.providerIcon, { backgroundColor: `${colors.primary}15` }]}>
                  <Ionicons
                    name={p.icon as Parameters<typeof Ionicons>[0]['name']}
                    size={18}
                    color={isActive ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <View style={styles.providerInfo}>
                  <Text style={[styles.providerName, { color: colors.foreground }]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.providerDesc, { color: colors.mutedForeground }]}>
                    {p.description}
                  </Text>
                </View>
                {isActive && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* API Keys */}
        <SectionHeader title="API KEYS" />
        <View
          style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {PROVIDERS.map((p, idx) => {
            const hasKey = !!apiKeys[p.id];
            const isEditing = editingKey === p.id;
            const isLast = idx === PROVIDERS.length - 1;
            return (
              <View
                key={p.id}
                style={[
                  styles.keyRow,
                  !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <View style={styles.keyInfo}>
                  <Text style={[styles.keyLabel, { color: colors.foreground }]}>{p.name}</Text>
                  {hasKey && !isEditing && (
                    <Text style={[styles.keyValue, { color: colors.success }]}>
                      {showKeys[p.id] ? apiKeys[p.id] : maskKey(apiKeys[p.id])}
                    </Text>
                  )}
                  {!hasKey && !isEditing && (
                    <Text style={[styles.keyValue, { color: colors.mutedForeground }]}>
                      Not configured
                    </Text>
                  )}
                  {isEditing && (
                    <TextInput
                      value={keyValue}
                      onChangeText={setKeyValue}
                      placeholder="Paste your API key..."
                      placeholderTextColor={colors.mutedForeground}
                      style={[
                        styles.keyInput,
                        {
                          color: colors.foreground,
                          backgroundColor: colors.secondary,
                          borderColor: colors.primary,
                        },
                      ]}
                      autoFocus
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                </View>
                <View style={styles.keyActions}>
                  {isEditing ? (
                    <>
                      <Pressable
                        onPress={handleSaveKey}
                        style={({ pressed }) => [
                          styles.keyActionBtn,
                          { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                        ]}
                      >
                        <Text style={[styles.keyActionText, { color: colors.primaryForeground }]}>
                          Save
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => { setEditingKey(null); setKeyValue(''); }}
                        style={[styles.keyActionBtn, { backgroundColor: colors.muted }]}
                      >
                        <Text style={[styles.keyActionText, { color: colors.mutedForeground }]}>
                          Cancel
                        </Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      {hasKey && (
                        <Pressable
                          onPress={() =>
                            setShowKeys((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                          }
                          style={[styles.iconBtn]}
                        >
                          <Ionicons
                            name={showKeys[p.id] ? 'eye-off-outline' : 'eye-outline'}
                            size={16}
                            color={colors.mutedForeground}
                          />
                        </Pressable>
                      )}
                      <Pressable
                        onPress={() => {
                          setEditingKey(p.id);
                          setKeyValue(apiKeys[p.id]);
                        }}
                        style={[styles.iconBtn]}
                      >
                        <Ionicons
                          name={hasKey ? 'pencil-outline' : 'add-circle-outline'}
                          size={18}
                          color={colors.primary}
                        />
                      </Pressable>
                    </>
                  )}
                </View>
              </View>
            );
          })}

          {/* Ollama URL */}
          <View style={[styles.keyRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={styles.keyInfo}>
              <Text style={[styles.keyLabel, { color: colors.foreground }]}>Ollama Base URL</Text>
              <TextInput
                value={settings.ollamaBaseUrl}
                onChangeText={setOllamaBaseUrl}
                placeholder="http://localhost:11434"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.keyInput,
                  {
                    color: colors.foreground,
                    backgroundColor: colors.secondary,
                    borderColor: colors.border,
                    marginTop: 4,
                  },
                ]}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>
        </View>

        {/* Language */}
        <SectionHeader title="LANGUAGE" />
        <View
          style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {LANGUAGES.map((lang, idx) => {
            const isActive = settings.language === lang.code;
            const isLast = idx === LANGUAGES.length - 1;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setLanguage(lang.code)}
                style={[
                  styles.langRow,
                  !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  isActive && { backgroundColor: `${colors.primary}08` },
                ]}
              >
                <Text style={[styles.langNative, { color: colors.foreground }]}>
                  {lang.nativeName}
                </Text>
                <Text style={[styles.langName, { color: colors.mutedForeground }]}>
                  {lang.name}
                </Text>
                {isActive && (
                  <Ionicons name="checkmark" size={18} color={colors.primary} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Data */}
        <SectionHeader title="DATA & PRIVACY" />
        <View style={styles.dataRows}>
          <SettingsRow
            icon="chatbubble-outline"
            label="Clear conversation history"
            onPress={handleClearHistory}
          />
          <SettingsRow
            icon="library-outline"
            label="Clear all memory"
            onPress={handleClearMemory}
          />
          <SettingsRow
            icon="mic-outline"
            label="Re-register voice"
            value="Voice profile stored locally"
            onPress={() => router.push('/setup/voice')}
          />
        </View>

        {/* Danger zone */}
        <SectionHeader title="DANGER ZONE" />
        <View style={styles.dataRows}>
          <SettingsRow
            icon="refresh-outline"
            label="Reset Sweety"
            value="Deletes all data and restarts setup"
            onPress={handleReset}
            destructive
          />
        </View>

        {/* About */}
        <View style={styles.about}>
          <Text style={[styles.aboutTitle, { color: colors.primary }]}>SWEETY</Text>
          <Text style={[styles.aboutVersion, { color: colors.mutedForeground }]}>
            Smart AI Assistant v1.0.0
          </Text>
          <Text style={[styles.aboutDesc, { color: colors.mutedForeground }]}>
            Your personal AI Operating System
          </Text>
          <LinearGradient
            colors={[`${colors.primary}00`, `${colors.primary}20`, `${colors.primary}00`]}
            style={styles.aboutDivider}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  content: { paddingHorizontal: 16, gap: 4 },
  sectionHeader: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  providerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  providerDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 1 },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  keyInfo: { flex: 1, gap: 4 },
  keyLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  keyValue: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  keyInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  keyActions: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  keyActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  keyActionText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  iconBtn: { padding: 4 },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  langNative: { fontSize: 16, fontFamily: 'Inter_600SemiBold', flex: 1 },
  langName: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  dataRows: { gap: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  rowValue: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  about: { alignItems: 'center', paddingVertical: 24, gap: 6 },
  aboutTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', letterSpacing: 6 },
  aboutVersion: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  aboutDesc: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  aboutDivider: { width: '60%', height: 1, marginTop: 8 },
});
