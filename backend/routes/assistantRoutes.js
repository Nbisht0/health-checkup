import { Router } from 'express';
import {
  converseWithAssistant,
  getAssistantStatus,
} from '../controllers/assistantController.js';
import { assistantRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/status', getAssistantStatus);
router.post('/chat', assistantRateLimiter, converseWithAssistant);

export default router;
