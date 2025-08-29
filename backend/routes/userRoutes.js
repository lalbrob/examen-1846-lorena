import { Router } from 'express';
import { authRequired } from '../middleware/authMiddleware.js';
import { me, allUsers } from '../controllers/userController.js';

const router = Router();
router.get('/me', authRequired, me);
// optional: list users (could be admin-only in real app)
router.get('/', authRequired, allUsers);

export default router;
