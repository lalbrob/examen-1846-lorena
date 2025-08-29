import { Router } from 'express';
import { authRequired } from '../middleware/authMiddleware.js';
import { listTasks, addTask, editTask, removeTask } from '../controllers/taskController.js';

const router = Router();

router.use(authRequired);
router.get('/', listTasks);
router.post('/', addTask);
router.put('/:id', editTask);
router.delete('/:id', removeTask);

export default router;
