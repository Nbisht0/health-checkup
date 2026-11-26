import asyncHandler from '../utils/asyncHandler.js';
import { getHealthStatus } from '../services/healthService.js';

export const checkHealth = asyncHandler(async (_req, res) => {
  const payload = await getHealthStatus();
  res.status(200).json(payload);
});
