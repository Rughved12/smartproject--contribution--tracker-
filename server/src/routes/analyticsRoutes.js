import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getTeamAnalytics, getTeamActivity } from '../controllers/analyticsController.js';

const router = Router();

router.use(authenticate);

router.get('/team/:teamId', getTeamAnalytics);
router.get('/team/:teamId/activity', getTeamActivity);

export default router;
