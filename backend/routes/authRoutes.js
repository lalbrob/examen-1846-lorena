import { Router } from 'express';
import { login, register } from '../controllers/authController.js';

const router = Router();
router.post('/registrar', register);
router.post('/iniciar-sesion', login);
export default router;
