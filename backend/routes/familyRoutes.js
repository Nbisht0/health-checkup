import { Router } from 'express';
import {
  createFamilyMember,
  deleteFamilyMember,
  listFamilyMembers,
  updateFamilyMember,
} from '../controllers/familyController.js';

const router = Router({ mergeParams: true });

router.get('/', listFamilyMembers);
router.post('/', createFamilyMember);
router.put('/:familyMemberId', updateFamilyMember);
router.delete('/:familyMemberId', deleteFamilyMember);

export default router;
