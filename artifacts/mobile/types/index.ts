import type { LanguageCode } from '@/constants/languages';

export type AIProvider = 'openai' | 'gemini' | 'claude' | 'ollama';

export type OrbState = 'idle' | 'listening' | 'processing' | 'speaking' | 'wakeword';

export type MemoryCategory =
  | 'conversations'
  | 'people'
  | 'work'
  | 'notes'
  | 'general';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  agentId?: string;
  provider?: AIProvider;
  isStreaming?: boolean;
}

export interface Memory {
  id: string;
  content: string;
  category: MemoryCategory;
  tags: string[];
  createdAt: number;
  source: 'conversation' | 'manual' | 'agent';
}

export interface AppSettings {
  isSetupComplete: boolean;
  language: LanguageCode;
  voiceRegistered: boolean;
  aiProvider: AIProvider;
  ollamaBaseUrl: string;
  darkMode: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  isSetupComplete: false,
  language: 'en',
  voiceRegistered: false,
  aiProvider: 'openai',
  ollamaBaseUrl: 'http://localhost:11434',
  darkMode: true,
};
