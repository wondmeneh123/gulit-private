import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../../types';
import { asyncHandler, sendOk } from '../common/http';
import * as service from './service';

const createSchema = z.object({
  fullName: z.string().min(2),
  mobile: z.string().min(5),
  nationalId: z.string().min(2),
  address: z.string().optional()
});

const updateSchema = createSchema.partial();

export const createBorrower = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createSchema.parse(req.body);
  sendOk(res, await service.createBorrower({ ...input, createdByAdminId: req.user!.id }));
});

export const listBorrowers = asyncHandler(async (req, res) =>
  sendOk(
    res,
    await service.listBorrowers({
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 20),
      search: req.query.search as string
    })
  )
);

export const getBorrower = asyncHandler(async (req, res) => sendOk(res, await service.getBorrowerById(Number(req.params.id))));

export const updateBorrower = asyncHandler(async (req, res) => {
  const input = updateSchema.parse(req.body);
  sendOk(res, await service.updateBorrower(Number(req.params.id), input));
});
