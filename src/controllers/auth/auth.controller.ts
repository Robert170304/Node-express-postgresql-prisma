import type { Request, Response, NextFunction } from 'express';
import authService from '../../services/auth/auth.service';
import { successResponse } from '../../utils/response';

class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.register(req.body);
      successResponse(res, user, 'User registered');
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.login(req.body);
      successResponse(res, data, 'Login successful');
    } catch (err) {
      next(err);
    } 
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.logout();
      successResponse(res, result, 'Logout successful');
    } catch (err) {
      next(err);
    }
  }
}

export default new AuthController();
