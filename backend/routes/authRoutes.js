import { Router } from 'express';
import { getMe, login, logout, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import requireDatabase from '../middleware/requireDatabase.js';

const router = Router();

router.post('/register', requireDatabase, authRateLimiter, register);
router.post('/login', requireDatabase, authRateLimiter, login);
router.post('/logout', logout);
router.get('/me', requireDatabase, requireAuth, getMe);

export default router;
