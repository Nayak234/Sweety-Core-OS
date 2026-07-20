import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useMemory } from '@/contexts/MemoryContext';
import type { Memory, MemoryCategory } from '@/types';

const CATEGORIES: { id: MemoryCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'conversations', label: 'Conversations' },
  { id: 'people', label: 'People' },
  { id: 'work', label: 'Work' },
  { id: 'notes', label: 'Notes' },
  { id: 'general', label: 'General' },
];

const CATEGORY_COLORS: Record<MemoryCategory, string> = {
  conversations: '#00D4FF',
  people: '#FF9500',
  work: '#7B2FBE',
  notes: '#00D68F',
  general: '#8892A4',
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function MemoryItem({
  item,
  onDelete,
}: {
  item: Memory;
  onDelete: (id: string) => void;
}) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[item.category];

  return (
    <View
      style={[
        styles.memCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.catDot, { backgroundColor: catColor }]} />
      <View style={styles.memContent}>
        <Text
          style={[styles.memText, { color: colors.foreground }]}
          numberOfLines={3}
        >
          {item.content}
        </Text>
        <View style={styles.memMeta}>
          <Text style={[styles.memCategory, { color: catColor }]}>
            {item.category.toUpperCase()}
          </Text>
          {item.tags.length > 0 && (
            <Text style={[styles.memTags, { color: colors.mutedForeground }]}>
              · {item.tags.join(', ')}
            </Text>
          )}
          <Text style={[styles.memDate, { color: colors.mutedForeground }]}>
            · {formatDate(item.createdAt)}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => onDelete(item.id)}
        style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.6 : 0.4 }]}
      >
        <Ionicons name="close" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

export default function MemoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { memories, addMemory, removeMemory, searchMemories } = useMemory();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MemoryCategory | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMemContent, setNewMemContent] = useState('');
  const [newMemCategory, setNewMemCategory] = useState<MemoryCategory>('general');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const filtered = searchMemories(query).filter(
    (m) => activeCategory === 'all' || m.category === activeCategory
  );

  const handleDelete = (id: string) => {
    Alert.alert('Remove memory', 'Delete this memory permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeMemory(id);
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          }
        },
      },
    ]);
  };

  const handleAdd = async () => {
    if (!newMemContent.trim()) return;
    await addMemory(newMemContent.trim(), newMemCategory);
    setNewMemContent('');
    setShowAddModal(false);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Memory</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {memories.length} stored items
          </Text>
        </View>
        <Pressable
          onPress={() => setShowAddModal(true)}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="add" size={22} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search memories..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {/* Category chips */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(c) => c.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item: cat }) => {
          const isActive = activeCategory === cat.id;
          return (
            <Pressable
              onPress={() => setActiveCategory(cat.id as MemoryCategory | 'all')}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? `${colors.primary}20` : colors.card,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isActive ? colors.primary : colors.mutedForeground },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        }}
      />

      {/* Memory list */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MemoryItem item={item} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {query ? 'No results found' : 'No memories yet'}
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              {query
                ? 'Try a different search term'
                : 'Conversations and notes will appear here automatically'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Add Memory Modal */}
      {showAddModal && (
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowAddModal(false)}
          />
          <View
            style={[
              styles.modal,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              Add memory
            </Text>

            <TextInput
              value={newMemContent}
              onChangeText={setNewMemContent}
              placeholder="What should Sweety remember?"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.modalInput,
                {
                  color: colors.foreground,
                  backgroundColor: colors.secondary,
                  borderColor: colors.border,
                },
              ]}
              multiline
              autoFocus
            />

            {/* Category picker */}
            <View style={styles.catPicker}>
              {(['general', 'people', 'work', 'notes'] as MemoryCategory[]).map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setNewMemCategory(cat)}
                  style={[
                    styles.catOption,
                    {
                      backgroundColor:
                        newMemCategory === cat
                          ? `${CATEGORY_COLORS[cat]}20`
                          : colors.secondary,
                      borderColor:
                        newMemCategory === cat ? CATEGORY_COLORS[cat] : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catOptionText,
                      {
                        color:
                          newMemCategory === cat
                            ? CATEGORY_COLORS[cat]
                            : colors.mutedForeground,
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalBtns}>
              <Pressable
                onPress={() => setShowAddModal(false)}
                style={({ pressed }) => [
                  styles.cancelBtn,
                  { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleAdd}
                disabled={!newMemContent.trim()}
                style={({ pressed }) => [
                  styles.saveBtn,
                  {
                    backgroundColor: newMemContent.trim() ? colors.primary : colors.muted,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.saveText,
                    {
                      color: newMemContent.trim()
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { padding: 16, gap: 10 },
  memCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  catDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  memContent: { flex: 1, gap: 6 },
  memText: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 21 },
  memMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  memCategory: { fontSize: 10, fontFamily: 'Inter_700Bold', letterSpacing: 0.8 },
  memTags: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  memDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  deleteBtn: { padding: 4 },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    margin: 16,
    gap: 16,
  },
  modalTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    minHeight: 80,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catOption: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  catOptionText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  modalBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  saveBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  saveText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
