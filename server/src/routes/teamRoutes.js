import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createTeam,
  listMyTeams,
  getTeamById,
  joinByInviteCode,
  inviteMemberByEmail,
} from '../controllers/teamController.js';

const router = Router();

router.use(authenticate);

router.get('/', listMyTeams);
router.post('/', createTeam);
router.post('/join', joinByInviteCode);
router.get('/:teamId', getTeamById);
router.post('/:teamId/invite', inviteMemberByEmail);

export default router;
