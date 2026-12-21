import { Catch, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { toErrorResponse } from './to-error-response.ts';

// Every error of every route ends here, so all of them leave in the same shape.
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('ErrorFilter');

  catch(error: unknown, host: ArgumentsHost): void {
    const { status, body } = toErrorResponse(error);
    if (body.error.code === 'INTERNAL_ERROR') this.logger.error(error);
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}
