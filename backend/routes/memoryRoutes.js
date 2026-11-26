import { Router } from 'express';
import {
  createMemory,
  deleteMemory,
  getMemoryById,
  getMemoryPhoto,
  listCleanupTasks,
  listMemories,
  retryCleanupTasks,
  updateMemory,
} from '../controllers/memoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  memoryReadRateLimiter,
  uploadRateLimiter,
} from '../middleware/rateLimiter.js';
import requireDatabase from '../middleware/requireDatabase.js';
import {
  uploadOptionalPhoto,
  uploadSinglePhoto,
} from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/cleanup-tasks', memoryReadRateLimiter, listCleanupTasks);
router.post('/cleanup/retry', retryCleanupTasks);
router.get('/', memoryReadRateLimiter, listMemories);
router.get('/:id', memoryReadRateLimiter, getMemoryById);
router.get('/:id/photo', memoryReadRateLimiter, getMemoryPhoto);
router.post('/', uploadRateLimiter, uploadSinglePhoto, createMemory);
router.patch('/:id', uploadRateLimiter, uploadOptionalPhoto, updateMemory);
router.delete('/:id', deleteMemory);

export default router;
