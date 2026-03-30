import type { Request, Response, NextFunction } from 'express';
import { logErrorToDb } from '../utils/logger';

interface ExtendedRequest extends Request {
  user?: any;
}

export const errorHandler = (err: any, req: ExtendedRequest, res: Response, next: NextFunction) => {
  console.error('[Error Caught]:', err.message || err);

  // Asynchronous logging to DB
  logErrorToDb(err, {
    path: req.path,
    method: req.method,
    userId: req.user?.id,
  }).catch(e => console.error('Error logging to DB:', e));

  const status = err.status || 500;
  
  return res.status(status).json({
    success: false,
    error: {
      status,
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'Something went wrong',
      details: err.details || null,
    },
  });
};
