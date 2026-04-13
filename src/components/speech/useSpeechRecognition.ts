import { useState, useEffect, useRef, useCallback } from 'react';

export function useSpeechRecognition() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setError(event.error);
          setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      } else {
        setError('Speech Recognition API represents a backend STT/Browser feature not supported in this browser.');
      }
    }
  }, []);

  const start = useCallback(() => {
    setError('');
    setTranscript('');
    setIsRecording(true);
    try {
      recognitionRef.current?.start();
    } catch (e) {
      console.error(e);
      setIsRecording(false);
    }
  }, []);

  const stop = useCallback(() => {
    setIsRecording(false);
    recognitionRef.current?.stop();
  }, []);

  return { isRecording, transcript, setTranscript, error, start, stop };
}
