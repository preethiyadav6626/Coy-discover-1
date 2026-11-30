import { ERROR_CODES } from '@coy/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: unknown,
    isOperational = true,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(
    message: string,
    code: string = ERROR_CODES.VALIDATION_ERROR,
    details?: unknown,
  ): AppError {
    return new AppError(400, code, message, details);
  }

  static forbidden(message: string, code: string = ERROR_CODES.SELF_SWIPE_FORBIDDEN): AppError {
    return new AppError(403, code, message);
  }

  static notFound(message: string, code: string = ERROR_CODES.NOT_FOUND): AppError {
    return new AppError(404, code, message);
  }

  static conflict(message: string, code: string = ERROR_CODES.DUPLICATE_SWIPE): AppError {
    return new AppError(409, code, message);
  }
}
