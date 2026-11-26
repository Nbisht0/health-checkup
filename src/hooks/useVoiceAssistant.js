import { useCallback, useEffect, useRef, useState } from 'react';

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function useVoiceAssistant({ onFinalTranscript }) {
  const recognitionSupported = Boolean(getSpeechRecognitionConstructor());
  const ttsSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micPermission, setMicPermission] = useState(
    recognitionSupported ? 'idle' : 'unsupported'
  ); // 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable' | 'unsupported'
  const [micError, setMicError] = useState('');

  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.92);

  const mountedRef = useRef(true);
  const isStartingRef = useRef(false);
  const listeningRef = useRef(false);
  const recognitionRef = useRef(null);
  const activeStreamRef = useRef(null);
  const sessionIdRef = useRef(0);
  const cancelledSessionRef = useRef(0);
  const deliveredSessionRef = useRef(0);
  const speechTokenRef = useRef(0);
  const finalCallbackRef = useRef(onFinalTranscript);

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const stopActiveMediaStream = useCallback(() => {
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      activeStreamRef.current = null;
    }
  }, []);

  const detachAndAbortRecognition = useCallback((instance) => {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
    try {
      instance.abort();
    } catch {
      // Ignore abort errors on already-ended instances
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    speechTokenRef.current += 1;
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore TTS cancel errors
      }
    }
    if (mountedRef.current) {
      setSpeaking(false);
    }
  }, [ttsSupported]);

  const speak = useCallback(
    (text) => {
      const cleaned = typeof text === 'string' ? text.trim() : '';
      if (!ttsSupported || !cleaned || !mountedRef.current) return;

      const token = ++speechTokenRef.current;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors before speaking
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = 'en-US';
      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        if (mountedRef.current && speechTokenRef.current === token) {
          setSpeaking(true);
        }
      };
      utterance.onend = () => {
        if (mountedRef.current && speechTokenRef.current === token) {
          setSpeaking(false);
        }
      };
      utterance.onerror = () => {
        if (mountedRef.current && speechTokenRef.current === token) {
          setSpeaking(false);
        }
      };

      setSpeaking(true);
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        if (mountedRef.current && speechTokenRef.current === token) {
          setSpeaking(false);
        }
      }
    },
    [ttsSupported, speechRate]
  );

  const stopListening = useCallback(() => {
    listeningRef.current = false;
    isStartingRef.current = false;
    if (mountedRef.current) {
      setListening(false);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instance
      }
    }
  }, []);

  const cancelListening = useCallback(() => {
    cancelledSessionRef.current = sessionIdRef.current;
    listeningRef.current = false;
    isStartingRef.current = false;
    stopActiveMediaStream();
    if (recognitionRef.current) {
      detachAndAbortRecognition(recognitionRef.current);
      recognitionRef.current = null;
    }
    if (mountedRef.current) {
      setListening(false);
      setInterimTranscript('');
    }
  }, [detachAndAbortRecognition, stopActiveMediaStream]);

  const startListening = useCallback(async () => {
    if (isStartingRef.current || listeningRef.current) {
      return;
    }

    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      setMicPermission('unsupported');
      setMicError(
        'Voice recognition is not supported in this browser. Please type your question below.'
      );
      return;
    }

    isStartingRef.current = true;
    const sessionId = ++sessionIdRef.current;

    stopSpeaking();
    setMicError('');
    setInterimTranscript('');

    if (recognitionRef.current) {
      detachAndAbortRecognition(recognitionRef.current);
      recognitionRef.current = null;
    }

    if (navigator.mediaDevices?.getUserMedia) {
      setMicPermission('requesting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeStreamRef.current = stream;
        stopActiveMediaStream();

        if (!mountedRef.current || cancelledSessionRef.current >= sessionId) {
          isStartingRef.current = false;
          return;
        }
        setMicPermission('granted');
      } catch (err) {
        isStartingRef.current = false;
        if (!mountedRef.current) return;

        const errName = String(err?.name || '');
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setMicPermission('denied');
          setMicError(
            'Microphone access was blocked. Please allow microphone permission in your browser settings or type below.'
          );
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setMicPermission('unavailable');
          setMicError(
            'No microphone was found on this device. You can still type your question below.'
          );
        } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
          setMicPermission('unavailable');
          setMicError(
            'Your microphone appears busy in another app. Close the other app or type below.'
          );
        } else if (errName === 'SecurityError') {
          setMicPermission('denied');
          setMicError(
            'Microphone access requires a secure browser context. You can type your question below.'
          );
        } else {
          setMicPermission('idle');
          setMicError(
            'Unable to access a microphone on this device. You can still type your question below.'
          );
        }
        return;
      }
    }

    if (!mountedRef.current || cancelledSessionRef.current >= sessionId) {
      isStartingRef.current = false;
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalBuffer = '';

    recognition.onstart = () => {
      if (!mountedRef.current || cancelledSessionRef.current >= sessionId) {
        detachAndAbortRecognition(recognition);
        return;
      }
      isStartingRef.current = false;
      listeningRef.current = true;
      setListening(true);
      setMicPermission('granted');
    };

    recognition.onresult = (event) => {
      if (!mountedRef.current || cancelledSessionRef.current >= sessionId) return;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) {
          finalBuffer += `${transcript} `;
        } else {
          interim += transcript;
        }
      }
      setInterimTranscript(interim.trim());
    };

    recognition.onerror = (event) => {
      isStartingRef.current = false;
      listeningRef.current = false;
      if (!mountedRef.current || cancelledSessionRef.current >= sessionId) return;

      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicPermission('denied');
        setMicError(
          'Microphone permission is blocked. Please enable microphone access or use the text box below.'
        );
      } else if (event.error === 'no-speech') {
        setMicError('No speech was detected. Tap the microphone button again when ready.');
      } else if (event.error === 'audio-capture') {
        setMicPermission('unavailable');
        setMicError('No microphone was found on this device. Please type your question below.');
      } else if (event.error !== 'aborted') {
        setMicError('Speech recognition paused. Please try again or type your message.');
      }
    };

    recognition.onend = () => {
      isStartingRef.current = false;
      listeningRef.current = false;
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }

      if (!mountedRef.current) return;
      setListening(false);
      setInterimTranscript('');

      if (
        cancelledSessionRef.current >= sessionId ||
        deliveredSessionRef.current >= sessionId
      ) {
        return;
      }

      const cleaned = finalBuffer.trim();
      if (cleaned && finalCallbackRef.current) {
        deliveredSessionRef.current = sessionId;
        finalCallbackRef.current(cleaned);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      isStartingRef.current = false;
      listeningRef.current = false;
      recognitionRef.current = null;
      if (mountedRef.current) {
        setListening(false);
        setMicError('Could not start microphone listening. Please try again.');
      }
    }
  }, [detachAndAbortRecognition, stopActiveMediaStream, stopSpeaking]);

  useEffect(() => {
    mountedRef.current = true;
    let permissionStatus = null;

    if (recognitionSupported && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' })
        .then((status) => {
          if (!mountedRef.current) return;
          permissionStatus = status;
          if (status.state === 'denied') setMicPermission('denied');
          else if (status.state === 'granted') setMicPermission('granted');

          status.onchange = () => {
            if (!mountedRef.current) return;
            if (status.state === 'denied') setMicPermission('denied');
            else if (status.state === 'granted') setMicPermission('granted');
            else setMicPermission('idle');
          };
        })
        .catch(() => {
          // Permissions query for microphone is optional across browsers
        });
    }

    const handlePageHide = () => {
      cancelledSessionRef.current = sessionIdRef.current;
      isStartingRef.current = false;
      listeningRef.current = false;
      stopActiveMediaStream();
      if (recognitionRef.current) {
        detachAndAbortRecognition(recognitionRef.current);
        recognitionRef.current = null;
      }
      if (ttsSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cleanup errors
        }
      }
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
      handlePageHide();
    };
  }, [detachAndAbortRecognition, recognitionSupported, stopActiveMediaStream, ttsSupported]);

  return {
    recognitionSupported,
    ttsSupported,
    listening,
    interimTranscript,
    micPermission,
    micError,
    speaking,
    autoSpeak,
    setAutoSpeak,
    speechRate,
    setSpeechRate,
    startListening,
    stopListening,
    cancelListening,
    speak,
    stopSpeaking,
  };
}
