import { Router } from 'express';
import assistantRoutes from './assistantRoutes.js';
import authRoutes from './authRoutes.js';
import healthRoutes from './healthRoutes.js';
import memoryRoutes from './memoryRoutes.js';
import patientRoutes from './patientRoutes.js';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/patients', patientRoutes);
apiRouter.use('/memories', memoryRoutes);
apiRouter.use('/assistant', assistantRoutes);

export default apiRouter;
