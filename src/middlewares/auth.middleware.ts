import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';

interface AuthRequest extends Request {
  user?: any;
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'No token provided'));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return next(new ApiError(401, 'UNAUTHORIZED', 'No token provided'));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'TOKEN_EXPIRED', 'Token has expired'));
    } else {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Invalid token'));
    }
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
    }
    next();
  };
};
