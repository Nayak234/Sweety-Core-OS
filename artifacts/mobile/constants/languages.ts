export type LanguageCode = 'en' | 'bn' | 'hi' | 'ne';

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  greeting: string;
  wakeInstruction: string;
  systemLocale: string;
}

export const LANGUAGES: Language[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    greeting: 'Hello! I am Sweety, your AI assistant.',
    wakeInstruction: 'Say "Sweety" to wake me',
    systemLocale: 'en-US',
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    greeting: 'নমস্কার! আমি সুইটি, আপনার AI সহায়ক।',
    wakeInstruction: '"সুইটি" বলুন আমাকে জাগাতে',
    systemLocale: 'bn-BD',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    greeting: 'नमस्ते! मैं स्वीटी हूँ, आपकी AI सहायक।',
    wakeInstruction: '"स्वीटी" कहें मुझे जगाने के लिए',
    systemLocale: 'hi-IN',
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
    greeting: 'नमस्ते! म स्विटी हुँ, तपाईंको AI सहायक।',
    wakeInstruction: '"स्विटी" भन्नुहोस् मलाई ब्यूँझाउन',
    systemLocale: 'ne-NP',
  },
];

export const LANGUAGE_MAP: Record<LanguageCode, Language> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l])
) as Record<LanguageCode, Language>;
