import { Router } from 'express';
import {
  createPatient,
  deletePatient,
  getPatientById,
  listPatients,
  updatePatient,
} from '../controllers/patientController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import requireDatabase from '../middleware/requireDatabase.js';
import familyRoutes from './familyRoutes.js';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/', listPatients);
router.post('/', createPatient);
router.get('/:patientId', getPatientById);
router.put('/:patientId', updatePatient);
router.delete('/:patientId', deletePatient);

router.use('/:patientId/family', familyRoutes);

export default router;
