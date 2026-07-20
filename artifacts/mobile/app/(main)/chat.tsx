import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/contexts/AppContext';
import { useConversation } from '@/contexts/ConversationContext';
import ChatMessage from '@/components/ChatMessage';
import type { Message } from '@/types';

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, getAPIKey } = useApp();
  const { messages, isStreaming, streamingContent, sendMessage, clearConversation } =
    useConversation();
  const [input, setInput] = useState('');
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    await sendMessage(
      text,
      settings.aiProvider,
      getAPIKey(settings.aiProvider),
      settings.language,
      settings.ollamaBaseUrl
    );
  };

  // Build display messages: add streaming message as last item
  const displayMessages: (Message & { isStreamingPlaceholder?: boolean })[] = [
    ...messages,
    ...(isStreaming && streamingContent
      ? [
          {
            id: '__streaming__',
            role: 'assistant' as const,
            content: streamingContent,
            timestamp: Date.now(),
            isStreaming: true,
            isStreamingPlaceholder: true,
          },
        ]
      : []),
  ];

  const StreamingIndicator = () =>
    isStreaming && !streamingContent ? (
      <View
        style={[
          styles.typingIndicator,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.typingText, { color: colors.mutedForeground }]}>
          {settings.aiProvider} is thinking...
        </Text>
      </View>
    ) : null;

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="chatbubbles-outline" size={48} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        Start a conversation
      </Text>
      <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
        Ask Sweety anything — manage tasks, search the web, draft emails, and more
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        {/* Header */}
        <View
          style={[styles.header, { borderBottomColor: colors.border }]}
        >
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              Conversation
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              {messages.length} messages
            </Text>
          </View>
          <Pressable
            onPress={clearConversation}
            style={({ pressed }) => [
              styles.clearBtn,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Message list (inverted FlatList for chat) */}
        {displayMessages.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={[...displayMessages].reverse()}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ChatMessage message={item} />}
            inverted
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={<StreamingIndicator />}
            scrollEnabled={!!displayMessages.length}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {/* Input bar */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === 'web' ? botPad : botPad + 4,
            },
          ]}
        >
          <TextInput
            ref={inputRef}
            value={input}
            onChangeText={setInput}
            placeholder="Message Sweety..."
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              {
                color: colors.foreground,
                backgroundColor: colors.secondary,
                borderColor: colors.border,
              },
            ]}
            multiline
            maxLength={2000}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            blurOnSubmit
          />
          <Pressable
            onPress={handleSend}
            disabled={!input.trim() || isStreaming}
            style={({ pressed }) => [
              styles.sendButton,
              {
                backgroundColor:
                  input.trim() && !isStreaming ? colors.primary : colors.muted,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons
              name={isStreaming ? 'stop' : 'arrow-up'}
              size={20}
              color={input.trim() && !isStreaming ? colors.primaryForeground : colors.mutedForeground}
            />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingVertical: 12,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  typingText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    maxHeight: 120,
    lineHeight: 22,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
