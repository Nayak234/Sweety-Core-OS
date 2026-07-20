import { useCallback, useRef, useState } from 'react';
import { Platform } from 'react-native';

export type VoiceStatus =
  | 'idle'
  | 'requesting_permission'
  | 'recording'
  | 'processing'
  | 'done'
  | 'error'
  | 'unsupported';

interface UseVoiceOptions {
  onTranscript?: (text: string) => void;
  onError?: (msg: string) => void;
}

interface UseVoiceReturn {
  status: VoiceStatus;
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;
  transcribe: (apiKey: string, audioUri: string) => Promise<string>;
  cancelRecording: () => Promise<void>;
  recordingUri: string | null;
}

export function useVoice({ onError }: UseVoiceOptions = {}): UseVoiceReturn {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  // We use a ref for the Audio.Recording object to avoid re-renders
  // Type is any here because expo-av types vary and we do runtime platform checks
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recordingRef = useRef<any>(null);

  const startRecording = useCallback(async () => {
    if (Platform.OS === 'web') {
      setStatus('unsupported');
      return;
    }
    try {
      const { Audio } = await import('expo-av');
      setStatus('requesting_permission');
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        setStatus('error');
        onError?.('Microphone permission denied');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setStatus('recording');
      setRecordingUri(null);
    } catch (err) {
      setStatus('error');
      onError?.(err instanceof Error ? err.message : 'Recording failed');
    }
  }, [onError]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    const rec = recordingRef.current;
    if (!rec) return null;
    try {
      setStatus('processing');
      await rec.stopAndUnloadAsync();
      const uri = rec.getURI() ?? null;
      recordingRef.current = null;
      setRecordingUri(uri);
      setStatus('done');
      return uri;
    } catch (err) {
      setStatus('error');
      onError?.(err instanceof Error ? err.message : 'Stop recording failed');
      return null;
    }
  }, [onError]);

  const cancelRecording = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec) return;
    try {
      await rec.stopAndUnloadAsync();
    } catch {
      // ignore
    }
    recordingRef.current = null;
    setStatus('idle');
    setRecordingUri(null);
  }, []);

  const transcribe = useCallback(async (apiKey: string, audioUri: string): Promise<string> => {
    if (!apiKey) {
      return '';
    }
    try {
      const { fetch: expoFetch } = await import('expo/fetch');
      const { File } = await import('expo-file-system');
      const formData = new FormData();
      const audioFile = new File(audioUri);
      // FormData expects Blob-compatible — expo-file-system File is compatible
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      formData.append('file', audioFile as any, 'audio.m4a');
      formData.append('model', 'whisper-1');
      formData.append('response_format', 'text');

      const response = await expoFetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
      });

      if (!response.ok) {
        return '';
      }
      return (await response.text()).trim();
    } catch {
      return '';
    }
  }, []);

  return {
    status,
    isRecording: status === 'recording',
    startRecording,
    stopRecording,
    transcribe,
    cancelRecording,
    recordingUri,
  };
}
