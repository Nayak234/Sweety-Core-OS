import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';
import type { Message } from '@/types';

interface ChatMessageProps {
  message: Message;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const colors = useColors();
  const isUser = message.role === 'user';

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
      ]}
    >
      {isUser ? (
        <LinearGradient
          colors={[colors.primary, '#0080B0']}
          style={[styles.bubble, styles.userBubble]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[styles.text, { color: colors.primaryForeground }]}>
            {message.content}
          </Text>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.bubble,
            styles.assistantBubble,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {message.provider && (
            <Text style={[styles.providerLabel, { color: colors.accent }]}>
              {message.provider.toUpperCase()}
            </Text>
          )}
          <Text style={[styles.text, { color: colors.foreground }]}>
            {message.content}
          </Text>
        </View>
      )}
      <Text style={[styles.time, { color: colors.mutedForeground }]}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: '82%',
  },
  userContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
    paddingLeft: 16,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  providerLabel: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  time: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 3,
  },
});
