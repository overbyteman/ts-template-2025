import { ApiResponse, ErrorResponse } from '../types';

export class ResponseUtil {
  static success<T>(data: T, message?: string): ApiResponse<T> {
    return {
      success: true,
      data,
      message
    };
  }

  static error(error: string, message?: string, statusCode: number = 400): ErrorResponse {
    return {
      success: false,
      error,
      message: message || error,
      statusCode
    };
  }

  static notFound(resource: string = 'Resource'): ErrorResponse {
    return this.error(
      `${resource} not found`,
      `The requested ${resource.toLowerCase()} could not be found`,
      404
    );
  }

  static unauthorized(message: string = 'Unauthorized'): ErrorResponse {
    return this.error(
      'Unauthorized',
      message,
      401
    );
  }

  static forbidden(message: string = 'Forbidden'): ErrorResponse {
    return this.error(
      'Forbidden',
      message,
      403
    );
  }
}
