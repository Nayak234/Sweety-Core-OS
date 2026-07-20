import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Memory, MemoryCategory } from '@/types';

const MEMORY_KEY = '@sweety:memories';
const MAX_MEMORIES = 500;

interface MemoryContextValue {
  memories: Memory[];
  addMemory: (content: string, category: MemoryCategory, tags?: string[]) => Promise<void>;
  removeMemory: (id: string) => Promise<void>;
  searchMemories: (query: string) => Memory[];
  memoriesByCategory: (category: MemoryCategory) => Memory[];
  clearMemories: () => Promise<void>;
}

const MemoryContext = createContext<MemoryContextValue | undefined>(undefined);

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function simpleMatch(text: string, query: string): boolean {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return true;
  return lowerQuery.split(' ').every((word) => lowerText.includes(word));
}

export function MemoryProvider({ children }: { children: React.ReactNode }) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    AsyncStorage.getItem(MEMORY_KEY)
      .then((raw) => {
        if (raw && mounted.current) {
          setMemories(JSON.parse(raw) as Memory[]);
        }
      })
      .catch(() => {});
    return () => {
      mounted.current = false;
    };
  }, []);

  async function persist(next: Memory[]) {
    const trimmed = next.slice(-MAX_MEMORIES);
    await AsyncStorage.setItem(MEMORY_KEY, JSON.stringify(trimmed));
    if (mounted.current) setMemories(trimmed);
  }

  const addMemory = useCallback(
    async (content: string, category: MemoryCategory, tags: string[] = []) => {
      const newMemory: Memory = {
        id: generateId(),
        content,
        category,
        tags,
        createdAt: Date.now(),
        source: 'manual',
      };
      await persist([...memories, newMemory]);
    },
    [memories]
  );

  const removeMemory = useCallback(
    async (id: string) => {
      await persist(memories.filter((m) => m.id !== id));
    },
    [memories]
  );

  const searchMemories = useCallback(
    (query: string): Memory[] => {
      if (!query.trim()) return memories;
      return memories.filter(
        (m) =>
          simpleMatch(m.content, query) ||
          m.tags.some((t) => simpleMatch(t, query))
      );
    },
    [memories]
  );

  const memoriesByCategory = useCallback(
    (category: MemoryCategory): Memory[] => {
      return memories.filter((m) => m.category === category);
    },
    [memories]
  );

  const clearMemories = useCallback(async () => {
    await AsyncStorage.removeItem(MEMORY_KEY);
    if (mounted.current) setMemories([]);
  }, []);

  return (
    <MemoryContext.Provider
      value={{
        memories,
        addMemory,
        removeMemory,
        searchMemories,
        memoriesByCategory,
        clearMemories,
      }}
    >
      {children}
    </MemoryContext.Provider>
  );
}

export function useMemory(): MemoryContextValue {
  const ctx = useContext(MemoryContext);
  if (!ctx) throw new Error('useMemory must be used inside MemoryProvider');
  return ctx;
}
