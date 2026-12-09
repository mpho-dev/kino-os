import { useCallback, useEffect, useRef, useState } from 'react';

export interface VoiceCaptureResult {
  transcript: string;
  audioUrl: string;
  durationSec: number;
  waveform: number[];
}

interface UseVoiceRecorderOptions {
  onTranscript: (result: VoiceCaptureResult) => void;
  onError?: (message: string) => void;
}

export function useVoiceRecorder({
  onTranscript,
  onError,
}: UseVoiceRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const startedAtRef = useRef<number>(0);
  const samplesRef = useRef<number[]>([]);

  const cleanupAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (analyserCtxRef.current) {
      analyserCtxRef.current.close().catch(() => {});
      analyserCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, [cleanupAudio]);

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording || isTranscribing) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError?.('Microphone capture is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      startedAtRef.current = Date.now();
      samplesRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      try {
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioContextCtor) {
          const ctx = new AudioContextCtor();
          analyserCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);

          const tick = () => {
            analyser.getByteFrequencyData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) sum += data[i];
            const avg = Math.min(1, (sum / data.length / 255) * 2.6);
            setAudioLevel(avg);
            samplesRef.current.push(avg);
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Waveform visualization optional
      }

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const cleanMime = mimeType.split(';')[0] || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: cleanMime });
        const durationSec = Math.max(
          1,
          Math.round((Date.now() - startedAtRef.current) / 1000),
        );
        const rawSamples = samplesRef.current;
        const waveform: number[] = [];
        for (let i = 0; i < 12; i++) {
          if (rawSamples.length === 0) {
            waveform.push(0.35 + ((i * 19) % 50) / 100);
          } else {
            const idx = Math.floor((i / 12) * rawSamples.length);
            waveform.push(Math.max(0.2, Math.min(1, rawSamples[idx] ?? 0.4)));
          }
        }
        cleanupAudio();

        if (blob.size < 250) {
          onError?.('Recording was too short. Try speaking a bit longer.');
          return;
        }

        const audioUrl = URL.createObjectURL(blob);
        setIsTranscribing(true);

        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result =
                typeof reader.result === 'string' ? reader.result : '';
              const payload = result.includes(',')
                ? result.split(',')[1]
                : result;
              resolve(payload);
            };
            reader.onerror = () =>
              reject(new Error('Failed to read audio recording.'));
            reader.readAsDataURL(blob);
          });

          const response = await fetch('/api/audio/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: cleanMime,
            }),
          });

          const data = (await response.json()) as {
            transcript?: string;
            error?: string;
          };
          if (!response.ok) {
            throw new Error(data.error || 'Voice transcription failed.');
          }
          onTranscript({
            transcript: (data.transcript ?? '').trim(),
            audioUrl,
            durationSec,
            waveform,
          });
        } catch (err) {
          onError?.(
            err instanceof Error ? err.message : 'Transcription error.',
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      cleanupAudio();
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission denied. You can also type commands directly.'
          : 'Unable to access microphone. Check browser audio permissions.';
      onError?.(message);
    }
  }, [cleanupAudio, isRecording, isTranscribing, onError, onTranscript]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return {
    isRecording,
    isTranscribing,
    audioLevel,
    startRecording,
    stopRecording,
    toggleRecording,
  };
}
