import type { Request, Response } from 'express';
import { successResponse } from '../utils/response';
import { ApiError } from '../utils/apiError';

export const getHealth = async (req: Request, res: Response) => {
  successResponse(res, { status: 'ok' }, 'Service healthy');
};

// Example error
export const getUser = async (req: Request, res: Response) => {
  const user = null;

  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
  }

  successResponse(res, user);
};
