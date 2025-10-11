import { Context, Next } from 'elysia';
import { ResponseUtil } from '@shared/utils/response.util';
import { InputValidator } from '../../infrastructure/validation/input-validator';

export const validationMiddleware = async (ctx: Context, next: Next) => {
  try {
    const body = ctx.body as any;
    let validationResult;

    // Validação específica por endpoint
    if (ctx.path.includes('/register')) {
      validationResult = InputValidator.validateRegisterInput(body);
    } else if (ctx.path.includes('/login')) {
      validationResult = InputValidator.validateLoginInput(body);
    } else if (ctx.path.includes('/refresh')) {
      validationResult = InputValidator.validateRefreshTokenInput(body);
    } else if (ctx.path.includes('/logout')) {
      validationResult = InputValidator.validateLogoutInput(body);
    }

    if (validationResult && !validationResult.isValid) {
      if (ctx.set) {
        ctx.set.status = 400;
      }
      return ResponseUtil.error(
        'Validation failed',
        'Invalid input data',
        400,
        { errors: validationResult.errors }
      );
    }

    await next();
  } catch (error) {
    if (ctx.set) {
      ctx.set.status = 400;
    }
    return ResponseUtil.error(
      error instanceof Error ? error.message : 'Validation failed',
      'Invalid input',
      400
    );
  }
};
