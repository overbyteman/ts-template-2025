import { Context, Next } from 'elysia';
import { container } from '../../infrastructure/container';

export interface AuthContext extends Context {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authMiddleware = async (ctx: AuthContext, next: Next) => {
  const authHeader = ctx.request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ctx.set.status = 401;
    return {
      success: false,
      error: 'Unauthorized',
      message: 'Missing or invalid authorization header'
    };
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  
  try {
    const tokenGenerator = container.tokenGenerator;
    const tokenData = tokenGenerator.verifyAccessToken(token);
    
    if (!tokenData) {
      ctx.set.status = 401;
      return {
        success: false,
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      };
    }

    const authRepository = container.authRepository;
    const user = await authRepository.findById(tokenData.userId);
    
    if (!user) {
      ctx.set.status = 401;
      return {
        success: false,
        error: 'Unauthorized',
        message: 'User not found'
      };
    }

    ctx.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };
    
    await next();
  } catch (error) {
    ctx.set.status = 401;
    return {
      success: false,
      error: 'Unauthorized',
      message: 'Invalid token'
    };
  }
};
