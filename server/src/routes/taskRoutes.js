import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  listTeamTasks,
  createTask,
  updateTask,
  submitWork,
  deleteTask,
} from '../controllers/taskController.js';

const router = Router();

router.use(authenticate);

router.get('/team/:teamId', listTeamTasks);
router.post('/team/:teamId', createTask);
router.patch('/:taskId', updateTask);
router.post('/:taskId/submissions', upload.array('files', 5), submitWork);
router.delete('/:taskId', deleteTask);

export default router;
