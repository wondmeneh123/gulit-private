import { Router } from 'express';
import * as controller from './controller';
import { requireAuth } from './middleware';

export const authRouter = Router();
authRouter.post('/login', controller.login);
authRouter.post('/logout', requireAuth, controller.logout);
authRouter.get('/me', requireAuth, controller.me);
