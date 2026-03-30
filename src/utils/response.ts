import type { Response } from 'express';

export const successResponse = (res: Response, data: any, message: string | null = null, meta: any = {}) => {
  return res.json({
    success: true,
    data,
    message,
    meta,
  });
};

export const errorResponse = (res: Response, status: number, code: string, message: string, details: any = null) => {
  return res.status(status).json({
    success: false,
    error: {
      code,
      message,
      details,
    },
  });
};
