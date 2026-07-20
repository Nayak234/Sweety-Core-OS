import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import * as Haptics from 'expo-haptics';

interface NavItem {
  route: string;
  icon: string;
  iconActive: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { route: '/voice', icon: 'mic-outline', iconActive: 'mic', label: 'Voice' },
  { route: '/chat', icon: 'chatbubble-outline', iconActive: 'chatbubble', label: 'Chat' },
  { route: '/memory', icon: 'library-outline', iconActive: 'library', label: 'Memory' },
  { route: '/agents', icon: 'grid-outline', iconActive: 'grid', label: 'Agents' },
  { route: '/settings', icon: 'settings-outline', iconActive: 'settings', label: 'Settings' },
];

export default function BottomNav() {
  const colors = useColors();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const isActive = (route: string) => {
    if (route === '/voice') return pathname === '/voice' || pathname === '/';
    return pathname.startsWith(route);
  };

  const handlePress = (route: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    router.push(route as Parameters<typeof router.push>[0]);
  };

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.route);
        return (
          <Pressable
            key={item.route}
            onPress={() => handlePress(item.route)}
            style={({ pressed }) => [
              styles.item,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={item.label}
          >
            {active && (
              <View
                style={[styles.activeIndicator, { backgroundColor: `${colors.primary}20` }]}
              />
            )}
            <Ionicons
              name={
                (active ? item.iconActive : item.icon) as Parameters<typeof Ionicons>[0]['name']
              }
              size={24}
              color={active ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.label,
                { color: active ? colors.primary : colors.mutedForeground },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    left: '20%',
    right: '20%',
    height: 3,
    borderRadius: 0,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    marginTop: 3,
    letterSpacing: 0.2,
  },
});
