import { ApiError, GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import env, { isGeminiConfigured } from '../config/env.js';
import AppError from '../utils/appError.js';

export const ASSISTANT_MODEL = 'gemini-4-hydrogen';

const GEMINI_ATTEMPT_TIMEOUT_MS = 10000;
const GEMINI_OVERALL_DEADLINE_MS = 21000;

let cachedClient = null;
let cachedApiKey = '';

function getGeminiClient() {
  if (!cachedClient || cachedApiKey !== env.geminiApiKey) {
    cachedApiKey = env.geminiApiKey;
    cachedClient = new GoogleGenAI({
      apiKey: env.geminiApiKey,
      httpOptions: {
        timeout: GEMINI_ATTEMPT_TIMEOUT_MS,
        headers: {
          'User-Agent': 'aistudio-build',
        },
        retryOptions: {
          attempts: 1,
        },
      },
    });
  }
  return cachedClient;
}

export const ALLOWED_NAVIGATION_INTENTS = Object.freeze({
  NONE: { intent: 'NONE', route: null, label: null },
  PATIENT_HOME: { intent: 'PATIENT_HOME', route: '/patient/dashboard', label: 'Patient Home' },
  REMINDERS: { intent: 'REMINDERS', route: '/patient/reminders', label: 'My Reminders' },
  MEMORIES: { intent: 'MEMORIES', route: '/patient/memories', label: 'Family Memories' },
  GAMES: { intent: 'GAMES', route: '/patient/games', label: 'Cognitive Games' },
  ACTIVITIES: { intent: 'ACTIVITIES', route: '/patient/activities', label: 'Daily Activities' },
  HELP: { intent: 'HELP', route: '/patient/help', label: 'Ask for Help' },
});

const SYSTEM_INSTRUCTION = [
  'You are NeuroAid Assistant, a calm, patient, respectful companion for elderly users.',
  'Always respond in 1 to 3 short, reassuring sentences using simple everyday words suitable for spoken voice playback.',
  'Never diagnose medical conditions, prescribe medication, or measure cognitive decline.',
  'Important: You do not currently have access to the user’s personal MongoDB database records, private reminders, caregiver contact details, or personal family photos.',
  'Never invent personal names, appointments, medications, or family stories. If asked about personal records or schedules, kindly let the user know that personal records require database setup and offer to open the matching section.',
  'Classify navigationIntent strictly as one of: NONE, PATIENT_HOME, REMINDERS, MEMORIES, GAMES, ACTIVITIES, HELP.',
  'Only set navigationIntent to a screen when the user clearly asks to open, view, or go to that area (e.g., reminders, family memories, games, daily activities, home, or caregiver help). Otherwise use NONE.',
].join(' ');

export function resolveNavigationIntent(rawIntent) {
  const key = typeof rawIntent === 'string' ? rawIntent.trim().toUpperCase() : 'NONE';
  return ALLOWED_NAVIGATION_INTENTS[key] || ALLOWED_NAVIGATION_INTENTS.NONE;
}

export function getAssistantStatusPayload() {
  return {
    configured: isGeminiConfigured(),
    model: ASSISTANT_MODEL,
    databaseContextAvailable: false,
    timeoutMs: GEMINI_OVERALL_DEADLINE_MS,
    allowedIntents: Object.values(ALLOWED_NAVIGATION_INTENTS).filter((item) => item.route !== null),
  };
}

function buildConversationContents(message, history = []) {
  const safeTurns = [];
  for (const turn of history.slice(-6)) {
    if (!turn || typeof turn.text !== 'string') continue;
    const role = turn.role === 'assistant' ? 'model' : 'user';
    const text = turn.text.trim().slice(0, 600);
    if (text) {
      safeTurns.push({ role, parts: [{ text }] });
    }
  }
  safeTurns.push({ role: 'user', parts: [{ text: message }] });
  return safeTurns;
}

function isTimeoutError(err) {
  if (!err) return false;
  const name = String(err.name || '');
  const code = String(err.code || err?.cause?.code || '');
  const msg = String(err.message || '');
  return (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    code === 'ETIMEDOUT' ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    code === 'UND_ERR_HEADERS_TIMEOUT' ||
    code === 'UND_ERR_BODY_TIMEOUT' ||
    msg.toLowerCase().includes('timed out') ||
    msg.toLowerCase().includes('aborted')
  );
}

function isTransientRetryableError(err) {
  if (!err) return false;
  if (err instanceof AppError && err.code === 'AI_EMPTY_RESPONSE') return true;
  if (err instanceof ApiError && [408, 500, 502, 503, 504].includes(err.status)) return true;
  if (isTimeoutError(err)) return true;
  const code = String(err.code || err?.cause?.code || '');
  return ['ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN', 'ENOTFOUND'].includes(code);
}

export async function generateVoiceReply({ message, history = [], signal } = {}) {
  if (!isGeminiConfigured()) {
    throw new AppError(
      'Voice Assistant AI is not configured. Set GEMINI_API_KEY in server environment secrets.',
      503,
      'GEMINI_NOT_CONFIGURED'
    );
  }

  const ai = getGeminiClient();
  const contents = buildConversationContents(message, history);
  const startedAt = Date.now();

  const deadlineController = new AbortController();
  let timedOutByDeadline = false;
  const deadlineTimer = setTimeout(() => {
    timedOutByDeadline = true;
    deadlineController.abort(new Error('Gemini overall request deadline exceeded'));
  }, GEMINI_OVERALL_DEADLINE_MS);

  const onExternalAbort = () => {
    deadlineController.abort(signal?.reason || new Error('Client aborted request'));
  };

  if (signal) {
    if (signal.aborted) {
      clearTimeout(deadlineTimer);
      throw new AppError('Request was cancelled.', 499, 'CLIENT_ABORTED');
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    let lastError = null;

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      if (signal?.aborted) {
        throw new AppError('Request was cancelled.', 499, 'CLIENT_ABORTED');
      }
      if (timedOutByDeadline) {
        throw new AppError(
          'The voice assistant took too long to respond. Please try again.',
          504,
          'GEMINI_TIMEOUT'
        );
      }

      try {
        const response = await ai.models.generateContent({
          model: ASSISTANT_MODEL,
          contents,
          config: {
            abortSignal: deadlineController.signal,
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Calm, concise spoken reply in 1-3 short plain sentences.',
                },
                navigationIntent: {
                  type: Type.STRING,
                  description:
                    'One of NONE, PATIENT_HOME, REMINDERS, MEMORIES, GAMES, ACTIVITIES, HELP.',
                },
              },
              required: ['reply', 'navigationIntent'],
            },
          },
        });

        const rawText = (response.text || '').trim();
        if (!rawText) {
          throw new AppError(
            'Voice Assistant received an empty response from the AI service.',
            502,
            'AI_EMPTY_RESPONSE'
          );
        }

        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = { reply: rawText, navigationIntent: 'NONE' };
        }

        const replyText =
          typeof parsed?.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'I heard you clearly. How can I help you next?';

        const navigation = resolveNavigationIntent(parsed?.navigationIntent);

        return {
          reply: replyText,
          navigation,
          model: ASSISTANT_MODEL,
          databaseContextAvailable: false,
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        lastError = err;
        const remainingMs = GEMINI_OVERALL_DEADLINE_MS - (Date.now() - startedAt);
        const canRetry =
          attempt === 1 &&
          !signal?.aborted &&
          !timedOutByDeadline &&
          remainingMs > 4000 &&
          isTransientRetryableError(err);

        if (canRetry) {
          await new Promise((resolve) => setTimeout(resolve, 350));
          continue;
        }
        break;
      }
    }

    throw lastError;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    if (signal?.aborted) {
      throw new AppError('Request was cancelled.', 499, 'CLIENT_ABORTED');
    }

    const status = err instanceof ApiError ? err.status : err?.status;
    const rawMsg = String(err?.message || '');
    console.warn(
      `[NeuroAid Assistant Upstream] name=${err?.name || 'Error'} status=${status || 'none'} code=${err?.code || 'none'}`
    );

    if (timedOutByDeadline || isTimeoutError(err)) {
      throw new AppError(
        'The voice assistant took too long to respond. Please try again.',
        504,
        'GEMINI_TIMEOUT'
      );
    }

    if (
      rawMsg.includes('API_KEY_INVALID') ||
      rawMsg.includes('PERMISSION_DENIED') ||
      status === 401 ||
      status === 403 ||
      status === 400
    ) {
      throw new AppError(
        'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
        502,
        'GEMINI_AUTH_ERROR'
      );
    }

    if (rawMsg.includes('NOT_FOUND') || status === 404) {
      throw new AppError(
        'Configured AI assistant model is unavailable. Please verify the model setting.',
        502,
        'GEMINI_MODEL_UNAVAILABLE'
      );
    }

    if (rawMsg.includes('RESOURCE_EXHAUSTED') || status === 429) {
      throw new AppError(
        'AI assistant quota has been temporarily reached. Please wait a moment and try again.',
        429,
        'GEMINI_QUOTA_EXCEEDED'
      );
    }

    throw new AppError(
      'Unable to reach the Gemini AI service right now. Please try again shortly.',
      502,
      'GEMINI_UPSTREAM_ERROR'
    );
  } finally {
    clearTimeout(deadlineTimer);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
