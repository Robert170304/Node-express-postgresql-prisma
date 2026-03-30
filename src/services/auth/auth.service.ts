import prisma from '../../lib/prisma';
import { ApiError } from '../../utils/apiError';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

class AuthService {

  async register({ email, password, username }: any) {
    try {
      const exists = await prisma.user.findUnique({
        where: { email },
      });

      if (exists) {
        throw new ApiError(409, 'USER_EXISTS', 'Email already exists');
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          email,
          username,
          passwordHash: passwordHash,
        },
      });

      return {
        id: user.id,
        email: user.email,
        username: user.username,
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(500, 'DB_ERROR', 'Database operation failed');
    }
  };

  async login({ email, password, remember }: any) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      }

      if (user.isActive === false) {
        throw new ApiError(403, 'USER_INACTIVE', 'User account is inactive');
      }

      const expiresIn = remember ? '30d' : (process.env.JWT_EXPIRES_IN || '24h');
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET as string,
        { expiresIn: expiresIn as any }
      );
      
      return {
        token: token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
        },
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(500, 'DB_ERROR', 'Database operation failed');
    }
  };

  async logout() {
    return { message: 'Signed out successfully' };
  }
}

export default new AuthService();
