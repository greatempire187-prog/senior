import { NextFunction, Request, Response } from 'express';
import { NODE_ENV } from '../config/env';

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const error = err instanceof Error ? err : new Error(String(err));
  
  console.error('Error:', {
    message: error.message,
    stack: NODE_ENV === 'development' ? error.stack : undefined,
  });

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    error: 'Internal server error',
    ...(NODE_ENV === 'development' && { details: error.message }),
  });
};
