import {
  generateVoiceReply,
  getAssistantStatusPayload,
} from '../services/assistantService.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { assertPlainString } from '../utils/validators.js';

function sanitizeHistory(rawHistory) {
  if (rawHistory === undefined || rawHistory === null) return [];
  if (!Array.isArray(rawHistory)) {
    throw new AppError('Conversation history must be an array.', 400, 'VALIDATION_ERROR');
  }

  return rawHistory.slice(-8).map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new AppError('Invalid conversation history item.', 400, 'VALIDATION_ERROR');
    }
    const role = entry.role === 'assistant' ? 'assistant' : 'user';
    const text = assertPlainString(entry.text, 'History message', {
      required: false,
      maxLength: 600,
    });
    return { role, text };
  });
}

export const getAssistantStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: getAssistantStatusPayload(),
  });
});

export const converseWithAssistant = asyncHandler(async (req, res) => {
  const message = assertPlainString(req.body?.message, 'Message', {
    required: true,
    minLength: 1,
    maxLength: 600,
  });
  const history = sanitizeHistory(req.body?.history);

  const abortController = new AbortController();
  const handleClose = () => {
    if (!res.writableEnded) {
      abortController.abort(new Error('Client disconnected'));
    }
  };
  res.on('close', handleClose);

  try {
    const result = await generateVoiceReply({
      message,
      history,
      signal: abortController.signal,
    });

    if (!res.writableEnded) {
      res.status(200).json({
        success: true,
        data: result,
      });
    }
  } finally {
    res.off('close', handleClose);
  }
});
