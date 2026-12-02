import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getTeamReport, exportTeamReportCsv } from '../controllers/reportController.js';

const router = Router();

router.use(authenticate);

router.get('/team/:teamId', getTeamReport);
router.get('/team/:teamId/csv', exportTeamReportCsv);

export default router;
