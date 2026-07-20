import { Stack } from 'expo-router';
import { View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export default function SetupLayout() {
  const colors = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </View>
  );
}
