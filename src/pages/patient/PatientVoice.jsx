import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant.js';
import {
  fetchAssistantStatus,
  sendAssistantMessage,
} from '../../services/assistantService.js';

const ALLOWLISTED_PATIENT_ROUTES = new Set([
  '/patient/dashboard',
  '/patient/reminders',
  '/patient/memories',
  '/patient/games',
  '/patient/activities',
  '/patient/help',
]);

const SUGGESTED_QUESTIONS = [
  'What activities can I do today?',
  'Can you open my family memories?',
  'Take me to my reminders',
  'I need help reaching my caregiver',
];

const PACE_OPTIONS = [
  { label: 'Slower', value: 0.8 },
  { label: 'Calm', value: 0.92 },
  { label: 'Brisk', value: 1.05 },
];

export default function PatientVoice() {
  const navigate = useNavigate();

  const [assistantStatus, setAssistantStatus] = useState({
    loading: true,
    configured: false,
    error: '',
  });
  const [messages, setMessages] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [sending, setSending] = useState(false);
  const [slowWait, setSlowWait] = useState(false);
  const [chatError, setChatError] = useState(null); // { code, message, retryText } | null
  const [autoNavigate, setAutoNavigate] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null); // { route, label, messageId } | null

  const mountedRef = useRef(true);
  const sendingRef = useRef(false);
  const messagesRef = useRef([]);
  const requestAbortRef = useRef(null);
  const statusAbortRef = useRef(null);
  const autoSpeakRef = useRef(true);
  const autoNavigateRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    autoNavigateRef.current = autoNavigate;
  }, [autoNavigate]);

  const loadStatus = useCallback(async () => {
    if (statusAbortRef.current) {
      statusAbortRef.current.abort();
    }
    const controller = new AbortController();
    statusAbortRef.current = controller;

    setAssistantStatus((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const data = await fetchAssistantStatus({ signal: controller.signal });
      if (!mountedRef.current) return;
      setAssistantStatus({
        loading: false,
        configured: Boolean(data?.configured),
        error: '',
      });
    } catch (err) {
      if (!mountedRef.current || err?.code === 'REQUEST_ABORTED') return;
      setAssistantStatus({
        loading: false,
        configured: false,
        error: err?.message || 'Unable to verify voice assistant availability.',
      });
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    loadStatus();

    return () => {
      mountedRef.current = false;
      if (statusAbortRef.current) {
        statusAbortRef.current.abort();
      }
      if (requestAbortRef.current) {
        requestAbortRef.current.abort();
      }
    };
  }, [loadStatus]);

  useEffect(() => {
    if (!sending) {
      setSlowWait(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      if (mountedRef.current && sendingRef.current) {
        setSlowWait(true);
      }
    }, 5500);
    return () => clearTimeout(timer);
  }, [sending]);

  const submitMessage = useCallback(async (rawMessage, { isRetry = false } = {}) => {
    const cleaned = typeof rawMessage === 'string' ? rawMessage.trim() : '';
    if (!cleaned || sendingRef.current) return null;

    sendingRef.current = true;
    setSending(true);
    setSlowWait(false);
    setChatError(null);
    setPendingNavigation(null);

    const historySnapshot = messagesRef.current.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    if (!isRetry) {
      const userEntry = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: cleaned,
      };
      const nextMessages = [...messagesRef.current, userEntry];
      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      setTextInput('');
    }

    if (requestAbortRef.current) {
      requestAbortRef.current.abort();
    }
    const controller = new AbortController();
    requestAbortRef.current = controller;

    try {
      const result = await sendAssistantMessage({
        message: cleaned,
        history: isRetry ? historySnapshot.slice(0, -1) : historySnapshot,
        signal: controller.signal,
      });

      if (!mountedRef.current || controller.signal.aborted) {
        return null;
      }

      const safeRoute =
        result?.navigation?.route && ALLOWLISTED_PATIENT_ROUTES.has(result.navigation.route)
          ? result.navigation
          : null;

      const assistantEntry = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        navigation: safeRoute,
      };

      const updatedMessages = [...messagesRef.current, assistantEntry];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);

      if (safeRoute && autoNavigateRef.current) {
        setPendingNavigation({
          route: safeRoute.route,
          label: safeRoute.label,
          messageId: assistantEntry.id,
        });
      }

      return assistantEntry;
    } catch (err) {
      if (!mountedRef.current || err?.code === 'REQUEST_ABORTED') {
        return null;
      }

      const code = err?.code || 'UPSTREAM_ERROR';
      const isTimeout = code === 'REQUEST_TIMEOUT' || code === 'GEMINI_TIMEOUT';
      const friendlyMessage = isTimeout
        ? 'The voice assistant took too long to respond. Please tap Try Again or ask a shorter question.'
        : err?.message || 'Unable to get a response right now. Please try again.';

      setChatError({
        code,
        message: friendlyMessage,
        retryText: cleaned,
      });
      return null;
    } finally {
      if (requestAbortRef.current === controller) {
        requestAbortRef.current = null;
      }
      sendingRef.current = false;
      if (mountedRef.current) {
        setSending(false);
        setSlowWait(false);
      }
    }
  }, []);

  const voice = useVoiceAssistant({
    onFinalTranscript: async (transcript) => {
      const replyEntry = await submitMessage(transcript);
      if (replyEntry && mountedRef.current && autoSpeakRef.current) {
        voice.speak(replyEntry.text);
      }
    },
  });

  useEffect(() => {
    autoSpeakRef.current = voice.autoSpeak;
  }, [voice.autoSpeak]);

  async function submitAndMaybeSpeak(rawMessage, options = {}) {
    const replyEntry = await submitMessage(rawMessage, options);
    if (replyEntry && mountedRef.current && autoSpeakRef.current) {
      voice.speak(replyEntry.text);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitAndMaybeSpeak(textInput);
  }

  function handleCancelRequest() {
    if (requestAbortRef.current) {
      requestAbortRef.current.abort();
      requestAbortRef.current = null;
    }
    sendingRef.current = false;
    setSending(false);
    setSlowWait(false);
  }

  function handleClear() {
    handleCancelRequest();
    voice.cancelListening();
    voice.stopSpeaking();
    messagesRef.current = [];
    setMessages([]);
    setChatError(null);
    setPendingNavigation(null);
  }

  function handleConfirmNavigate(route) {
    if (!ALLOWLISTED_PATIENT_ROUTES.has(route)) return;
    handleCancelRequest();
    voice.cancelListening();
    voice.stopSpeaking();
    setPendingNavigation(null);
    navigate(route);
  }

  const isUnavailable = !assistantStatus.loading && (!assistantStatus.configured || Boolean(assistantStatus.error));
  const micBusy = sending || !voice.recognitionSupported || voice.micPermission === 'requesting';

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">Voice Assistant</h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Tap the large microphone button to speak, or type a question below.
        </p>
      </div>

      {assistantStatus.loading ? (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F1EFE9] border border-[#D6D2C9] text-base text-[#334155]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0F766E]" aria-hidden="true" />
          <span>Checking voice assistant availability...</span>
        </div>
      ) : null}

      {isUnavailable ? (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#FEF3C7] border-2 border-[#FDE68A] text-[#92400E]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-lg font-semibold text-[#18222D]">
                {assistantStatus.error
                  ? 'Voice Assistant Temporarily Unavailable'
                  : 'AI Voice Service Not Configured'}
              </p>
              <p className="text-base text-[#78350F]">
                {assistantStatus.error ||
                  'The AI voice service is not configured on the server yet. Please ask your caregiver to enable it.'}
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={loadStatus}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Re-check</span>
          </Button>
        </div>
      ) : null}

      <Card padding="p-6 sm:p-8" className="border-2 space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={voice.listening ? voice.stopListening : voice.startListening}
              disabled={!voice.listening && micBusy}
              aria-pressed={voice.listening}
              className={`w-full sm:w-auto min-w-[260px] min-h-[76px] px-8 py-4 rounded-3xl text-xl font-bold inline-flex items-center justify-center gap-3.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                voice.listening
                  ? 'bg-[#B45309] text-white hover:bg-[#92400E]'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {voice.listening ? (
                <>
                  <MicOff className="w-7 h-7" aria-hidden="true" />
                  <span>Stop Listening</span>
                </>
              ) : voice.micPermission === 'requesting' ? (
                <>
                  <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
                  <span>Checking Microphone...</span>
                </>
              ) : (
                <>
                  <Mic className="w-7 h-7" aria-hidden="true" />
                  <span>Tap to Speak</span>
                </>
              )}
            </button>

            {voice.listening ? (
              <Button variant="secondary" size="patient" onClick={voice.cancelListening}>
                <X className="w-5 h-5" aria-hidden="true" />
                <span>Cancel Mic</span>
              </Button>
            ) : null}

            {voice.speaking ? (
              <Button variant="patientWarm" size="patient" onClick={voice.stopSpeaking}>
                <Square className="w-5 h-5" aria-hidden="true" />
                <span>Stop Speaking</span>
              </Button>
            ) : null}
          </div>

          <p className="text-base text-[#475569]">
            {voice.listening
              ? voice.interimTranscript
                ? `Hearing: “${voice.interimTranscript}”`
                : 'Listening now — speak clearly, or tap Stop Listening when done.'
              : voice.micPermission === 'denied'
                ? 'Microphone permission is blocked. You can still type your question below.'
                : voice.micPermission === 'unavailable'
                  ? 'No usable microphone was detected. You can still type your question below.'
                  : voice.recognitionSupported
                    ? 'Speech-to-text is ready. Personal database records remain deferred until MongoDB is configured.'
                    : 'Speech recognition is not supported in this browser. Type your message below instead.'}
          </p>
        </div>

        {voice.micError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-base text-[#991B1B]"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{voice.micError}</span>
          </div>
        ) : null}

        <div className="pt-4 border-t border-[#E5E2DC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !voice.autoSpeak;
                autoSpeakRef.current = next;
                if (!next) voice.stopSpeaking();
                voice.setAutoSpeak(next);
              }}
              aria-pressed={voice.autoSpeak}
              className={`min-h-[48px] px-4 py-2 rounded-xl border-2 text-base font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                voice.autoSpeak
                  ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0F766E]'
                  : 'bg-white border-[#D6D2C9] text-[#475569]'
              }`}
            >
              {voice.autoSpeak ? (
                <Volume2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-5 h-5" aria-hidden="true" />
              )}
              <span>{voice.autoSpeak ? 'Read Replies Aloud: On' : 'Read Replies Aloud: Off'}</span>
            </button>

            <div
              role="group"
              aria-label="Voice speaking pace"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1EFE9] border border-[#E5E2DC]"
            >
              {PACE_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => voice.setSpeechRate(option.value)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                    voice.speechRate === option.value
                      ? 'bg-white text-[#18222D] shadow-xs'
                      : 'text-[#475569] hover:text-[#18222D]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutoNavigate((prev) => !prev)}
              aria-pressed={autoNavigate}
              title="Off by default. Even when enabled, you will be asked to confirm before leaving this screen."
              className={`min-h-[48px] px-4 py-2 rounded-xl border-2 text-sm font-semibold cursor-pointer transition-colors ${
                autoNavigate
                  ? 'bg-[#E6F4F1] border-[#0F766E] text-[#0F766E]'
                  : 'bg-white border-[#D6D2C9] text-[#475569]'
              }`}
            >
              {autoNavigate ? 'Auto-Open Screens: Prompt First' : 'Auto-Open Screens: Off'}
            </button>

            {voice.speaking ? (
              <Button variant="patientWarm" onClick={voice.stopSpeaking}>
                <Square className="w-4 h-4" aria-hidden="true" />
                <span>Stop Speaking</span>
              </Button>
            ) : null}
          </div>
        </div>
      </Card>

      {pendingNavigation ? (
        <div
          role="region"
          aria-label="Navigation confirmation"
          className="p-5 rounded-2xl bg-[#E6F4F1] border-2 border-[#0F766E] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-lg font-bold text-[#18222D]">
              Confirm Navigation to {pendingNavigation.label}
            </p>
            <p className="text-base text-[#334155]">
              Would you like to leave Voice Assistant and open {pendingNavigation.label}?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="patientPrimary"
              size="patient"
              onClick={() => handleConfirmNavigate(pendingNavigation.route)}
            >
              <span>Confirm & Open {pendingNavigation.label}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
            <Button variant="secondary" onClick={() => setPendingNavigation(null)}>
              <span>Stay Here</span>
            </Button>
          </div>
        </div>
      ) : null}

      <Card padding="p-6" className="border-2 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[#18222D]">Conversation</h2>
          {messages.length > 0 ? (
            <Button variant="secondary" onClick={handleClear}>
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          ) : null}
        </div>

        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-base text-[#475569]">
              Try one of these helpful questions, or ask anything in your own words:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUGGESTED_QUESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => submitAndMaybeSpeak(prompt)}
                  className="min-h-[56px] p-4 rounded-2xl border-2 border-[#D6D2C9] bg-[#F8F7F4] hover:border-[#0F766E] hover:bg-[#E6F4F1] text-left text-base font-medium text-[#18222D] transition-colors cursor-pointer disabled:opacity-50"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4" aria-live="polite">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              const isPromptingThisNav = pendingNavigation?.messageId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`p-5 rounded-2xl border-2 space-y-3 ${
                    isAssistant
                      ? 'bg-[#F8F7F4] border-[#D6D2C9]'
                      : 'bg-[#E6F4F1] border-[#B8DED6]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#0F766E]">
                      {isAssistant ? 'NeuroAid Assistant' : 'You'}
                    </span>
                    {isAssistant && voice.ttsSupported ? (
                      <div className="flex items-center gap-2">
                        {voice.speaking ? (
                          <button
                            type="button"
                            onClick={voice.stopSpeaking}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B] text-sm font-semibold text-[#92400E] cursor-pointer"
                          >
                            <Square className="w-4 h-4" aria-hidden="true" />
                            <span>Stop Speaking</span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => voice.speak(msg.text)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#D6D2C9] hover:border-[#0F766E] text-sm font-medium text-[#18222D] cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                          <span>Listen Again</span>
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <p className="text-lg sm:text-xl text-[#18222D] leading-relaxed">
                    {msg.text}
                  </p>

                  {isAssistant && msg.navigation?.route ? (
                    <div className="pt-2">
                      {isPromptingThisNav ? (
                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            variant="patientPrimary"
                            size="patient"
                            onClick={() => handleConfirmNavigate(msg.navigation.route)}
                          >
                            <span>Confirm & Open {msg.navigation.label}</span>
                            <ArrowRight className="w-5 h-5" aria-hidden="true" />
                          </Button>
                          <Button variant="secondary" onClick={() => setPendingNavigation(null)}>
                            <span>Stay Here</span>
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="patientPrimary"
                          size="patient"
                          onClick={() =>
                            setPendingNavigation({
                              route: msg.navigation.route,
                              label: msg.navigation.label,
                              messageId: msg.id,
                            })
                          }
                        >
                          <span>Open {msg.navigation.label}</span>
                          <ArrowRight className="w-5 h-5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {sending ? (
              <div
                role="status"
                aria-live="polite"
                className="p-5 rounded-2xl bg-[#F8F7F4] border-2 border-[#D6D2C9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 text-lg text-[#334155]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#0F766E]" aria-hidden="true" />
                  <span>
                    {slowWait
                      ? 'Still working on your reply...'
                      : 'Processing your request...'}
                  </span>
                </div>
                <Button variant="secondary" onClick={handleCancelRequest}>
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Cancel</span>
                </Button>
              </div>
            ) : null}
          </div>
        )}

        {chatError ? (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-base text-[#991B1B]"
          >
            <div className="flex items-start gap-2.5">
              {chatError.code === 'REQUEST_TIMEOUT' || chatError.code === 'GEMINI_TIMEOUT' ? (
                <Clock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{chatError.message}</span>
            </div>
            {chatError.retryText ? (
              <Button
                variant="secondary"
                disabled={sending}
                onClick={() => submitAndMaybeSpeak(chatError.retryText, { isRetry: true })}
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
            ) : null}
          </div>
        ) : null}

        <form onSubmit={handleFormSubmit} className="pt-4 border-t border-[#E5E2DC] flex flex-col sm:flex-row gap-3">
          <label htmlFor="voice-text-input" className="sr-only">
            Type a question for the voice assistant
          </label>
          <input
            id="voice-text-input"
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Or type your question here..."
            maxLength={600}
            className="flex-1 min-h-[56px] px-4 py-3 rounded-2xl border-2 border-[#D6D2C9] bg-white text-lg text-[#18222D] focus:border-[#0F766E] focus:outline-none"
          />
          <Button
            type="submit"
            variant="patientPrimary"
            size="patient"
            disabled={sending || !textInput.trim()}
          >
            <Send className="w-5 h-5" aria-hidden="true" />
            <span>{sending ? 'Processing...' : 'Send'}</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
