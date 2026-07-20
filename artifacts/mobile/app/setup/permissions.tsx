import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import SetupProgress from '@/components/SetupProgress';

type PermStatus = 'idle' | 'granted' | 'denied' | 'unavailable';

interface Permission {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: PermStatus;
  required: boolean;
}

const INITIAL_PERMISSIONS: Permission[] = [
  {
    id: 'microphone',
    name: 'Microphone',
    description: 'Required for voice commands and wake word detection',
    icon: 'mic-outline',
    status: 'idle',
    required: true,
  },
  {
    id: 'location',
    name: 'Location',
    description: 'For location-aware reminders and nearby searches',
    icon: 'location-outline',
    status: 'idle',
    required: false,
  },
  {
    id: 'camera',
    name: 'Camera & Photos',
    description: 'For document scanning and visual tasks',
    icon: 'camera-outline',
    status: 'idle',
    required: false,
  },
];

export default function PermissionsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { completeSetup } = useApp();
  const [permissions, setPermissions] = useState<Permission[]>(INITIAL_PERMISSIONS);
  const [isGrantingAll, setIsGrantingAll] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top + 20;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom + 24;

  const updateStatus = useCallback((id: string, status: PermStatus) => {
    setPermissions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  }, []);

  const requestPermission = useCallback(
    async (id: string) => {
      if (Platform.OS === 'web') {
        updateStatus(id, 'unavailable');
        return;
      }
      try {
        if (id === 'microphone') {
          const { granted } = await Audio.requestPermissionsAsync();
          updateStatus('microphone', granted ? 'granted' : 'denied');
        } else if (id === 'location') {
          const { granted } = await Location.requestForegroundPermissionsAsync();
          updateStatus('location', granted ? 'granted' : 'denied');
        } else if (id === 'camera') {
          const { granted } = await ImagePicker.requestCameraPermissionsAsync();
          updateStatus('camera', granted ? 'granted' : 'denied');
        }
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      } catch {
        updateStatus(id, 'unavailable');
      }
    },
    [updateStatus]
  );

  const requestAll = async () => {
    setIsGrantingAll(true);
    for (const perm of permissions) {
      if (perm.status !== 'granted') {
        await requestPermission(perm.id);
        await new Promise((r) => setTimeout(r, 400));
      }
    }
    setIsGrantingAll(false);
  };

  useEffect(() => {
    // Check current permission statuses on mount
    if (Platform.OS === 'web') {
      setPermissions((prev) => prev.map((p) => ({ ...p, status: 'unavailable' })));
    }
  }, []);

  const handleContinue = async () => {
    await completeSetup();
    router.replace('/voice');
  };

  const STATUS_ICON: Record<PermStatus, { name: string; color: string }> = {
    granted: { name: 'checkmark-circle', color: colors.success },
    denied: { name: 'close-circle', color: colors.destructive },
    idle: { name: 'ellipse-outline', color: colors.mutedForeground },
    unavailable: { name: 'remove-circle-outline', color: colors.mutedForeground },
  };

  const allRequired = permissions
    .filter((p) => p.required)
    .every((p) => p.status === 'granted' || p.status === 'unavailable');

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
        {/* Back */}
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
        </Pressable>

        {/* Progress */}
        <SetupProgress currentStep={3} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Grant permissions
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            Sweety needs these permissions to operate. You can change them anytime in Settings.
          </Text>
        </View>

        {/* Grant all button */}
        <Pressable
          onPress={requestAll}
          disabled={isGrantingAll}
          style={({ pressed }) => [
            styles.grantAllBtn,
            {
              backgroundColor: `${colors.primary}15`,
              borderColor: colors.primary,
              opacity: pressed || isGrantingAll ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
          <Text style={[styles.grantAllText, { color: colors.primary }]}>
            {isGrantingAll ? 'Requesting...' : 'Grant all permissions'}
          </Text>
        </Pressable>

        {/* Permission list */}
        <View style={styles.list}>
          {permissions.map((perm) => {
            const statusIcon = STATUS_ICON[perm.status];
            return (
              <Pressable
                key={perm.id}
                onPress={() => requestPermission(perm.id)}
                disabled={perm.status === 'granted'}
                style={({ pressed }) => [
                  styles.permRow,
                  {
                    backgroundColor: colors.card,
                    borderColor:
                      perm.status === 'granted' ? `${colors.success}40` : colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.permIcon,
                    { backgroundColor: `${colors.primary}15` },
                  ]}
                >
                  <Ionicons
                    name={perm.icon as Parameters<typeof Ionicons>[0]['name']}
                    size={22}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.permInfo}>
                  <View style={styles.permNameRow}>
                    <Text style={[styles.permName, { color: colors.foreground }]}>
                      {perm.name}
                    </Text>
                    {perm.required && (
                      <View
                        style={[
                          styles.requiredBadge,
                          { backgroundColor: `${colors.primary}20` },
                        ]}
                      >
                        <Text style={[styles.requiredText, { color: colors.primary }]}>
                          Required
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[styles.permDesc, { color: colors.mutedForeground }]}
                    numberOfLines={2}
                  >
                    {perm.description}
                  </Text>
                </View>
                <Ionicons
                  name={statusIcon.name as Parameters<typeof Ionicons>[0]['name']}
                  size={24}
                  color={statusIcon.color}
                />
              </Pressable>
            );
          })}
        </View>

        {/* Finish button */}
        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [styles.finishBtn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <LinearGradient
            colors={allRequired ? [colors.primary, '#0080B0'] : [colors.muted, colors.muted]}
            style={styles.finishBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text
              style={[
                styles.finishBtnText,
                {
                  color: allRequired
                    ? colors.primaryForeground
                    : colors.mutedForeground,
                },
              ]}
            >
              {allRequired ? 'Start Sweety' : 'Continue anyway'}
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
    gap: 24,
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
    gap: 8,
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
  grantAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 14,
  },
  grantAllText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  list: {
    gap: 10,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  permIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permInfo: {
    flex: 1,
    gap: 4,
  },
  permNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  permName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  requiredBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  requiredText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  permDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  finishBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
  },
  finishBtnGradient: {
    paddingVertical: 17,
    alignItems: 'center',
  },
  finishBtnText: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
});
