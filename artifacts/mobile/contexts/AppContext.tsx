import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { AIProvider, AppSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import type { LanguageCode } from '@/constants/languages';

const SETTINGS_KEY = '@sweety:settings';
const API_KEYS_KEYS: Record<AIProvider, string> = {
  openai: '@sweety:key_openai',
  gemini: '@sweety:key_gemini',
  claude: '@sweety:key_claude',
  ollama: '@sweety:key_ollama',
};

interface APIKeys {
  openai: string;
  gemini: string;
  claude: string;
  ollama: string;
}

interface AppContextValue {
  settings: AppSettings;
  apiKeys: APIKeys;
  isLoading: boolean;
  // Setup actions
  setLanguage: (lang: LanguageCode) => Promise<void>;
  setVoiceRegistered: (val: boolean) => Promise<void>;
  completeSetup: () => Promise<void>;
  resetSetup: () => Promise<void>;
  // AI settings
  setAIProvider: (provider: AIProvider) => Promise<void>;
  setOllamaBaseUrl: (url: string) => Promise<void>;
  // API keys (secure storage)
  setAPIKey: (provider: AIProvider, key: string) => Promise<void>;
  getAPIKey: (provider: AIProvider) => string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [apiKeys, setApiKeys] = useState<APIKeys>({
    openai: '',
    gemini: '',
    claude: '',
    ollama: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    loadState();
    return () => {
      mounted.current = false;
    };
  }, []);

  async function loadState() {
    try {
      const [raw, openai, gemini, claude, ollama] = await Promise.all([
        AsyncStorage.getItem(SETTINGS_KEY),
        SecureStore.getItemAsync(API_KEYS_KEYS.openai),
        SecureStore.getItemAsync(API_KEYS_KEYS.gemini),
        SecureStore.getItemAsync(API_KEYS_KEYS.claude),
        SecureStore.getItemAsync(API_KEYS_KEYS.ollama),
      ]);
      if (!mounted.current) return;
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppSettings>;
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
      setApiKeys({
        openai: openai ?? '',
        gemini: gemini ?? '',
        claude: claude ?? '',
        ollama: ollama ?? '',
      });
    } catch {
      // Use defaults on error
    } finally {
      if (mounted.current) setIsLoading(false);
    }
  }

  async function persistSettings(next: AppSettings) {
    setSettings(next);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }

  const setLanguage = useCallback(
    async (lang: LanguageCode) => {
      await persistSettings({ ...settings, language: lang });
    },
    [settings]
  );

  const setVoiceRegistered = useCallback(
    async (val: boolean) => {
      await persistSettings({ ...settings, voiceRegistered: val });
    },
    [settings]
  );

  const completeSetup = useCallback(async () => {
    await persistSettings({ ...settings, isSetupComplete: true });
  }, [settings]);

  const resetSetup = useCallback(async () => {
    await persistSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const setAIProvider = useCallback(
    async (provider: AIProvider) => {
      await persistSettings({ ...settings, aiProvider: provider });
    },
    [settings]
  );

  const setOllamaBaseUrl = useCallback(
    async (url: string) => {
      await persistSettings({ ...settings, ollamaBaseUrl: url });
    },
    [settings]
  );

  const setAPIKey = useCallback(
    async (provider: AIProvider, key: string) => {
      await SecureStore.setItemAsync(API_KEYS_KEYS[provider], key);
      setApiKeys((prev) => ({ ...prev, [provider]: key }));
    },
    []
  );

  const getAPIKey = useCallback(
    (provider: AIProvider): string => {
      return apiKeys[provider];
    },
    [apiKeys]
  );

  return (
    <AppContext.Provider
      value={{
        settings,
        apiKeys,
        isLoading,
        setLanguage,
        setVoiceRegistered,
        completeSetup,
        resetSetup,
        setAIProvider,
        setOllamaBaseUrl,
        setAPIKey,
        getAPIKey,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
