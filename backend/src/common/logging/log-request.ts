import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('Http');

// Writes the line when the answer is sent, because only then the status and the time are known.
export function logRequest(request: Request, response: Response, next: NextFunction): void {
  const startedAt = Date.now();
  response.on('finish', () => {
    const duration = Date.now() - startedAt;
    logger.log(`${request.method} ${request.originalUrl} ${response.statusCode} ${duration}ms`);
  });
  next();
}
