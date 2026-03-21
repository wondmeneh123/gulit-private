import { Router } from 'express';
import * as controller from './controller';
import { requireRoles } from '../auth/middleware';

export const borrowersRouter = Router();
borrowersRouter.post('/', requireRoles('SUPER', 'MANAGER', 'OFFICER'), controller.createBorrower);
borrowersRouter.get('/', controller.listBorrowers);
borrowersRouter.get('/:id', controller.getBorrower);
borrowersRouter.patch('/:id', requireRoles('SUPER', 'MANAGER', 'OFFICER'), controller.updateBorrower);
