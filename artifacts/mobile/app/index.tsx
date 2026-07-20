import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';

export default function Index() {
  const { settings, isLoading } = useApp();
  const colors = useColors();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!settings.isSetupComplete) {
    return <Redirect href="/setup/language" />;
  }

  return <Redirect href="/voice" />;
}
