import { HttpException } from '@nestjs/common';
import { PluginError, type ErrorBody } from '@platform/contract';
import { AppError } from './app-error.ts';

export interface ErrorResponse {
  status: number;
  body: ErrorBody;
}

export function toErrorResponse(error: unknown): ErrorResponse {
  // AppError comes from the host, PluginError from a plugin. Both carry a status and a code.
  if (error instanceof AppError || error instanceof PluginError) {
    return createResponse(error.status, error.code, error.message);
  }
  // thrown by Nest itself, e.g. for an address that does not exist
  if (error instanceof HttpException) {
    const code = error.getStatus() === 404 ? 'NOT_FOUND' : 'BAD_REQUEST';
    return createResponse(error.getStatus(), code, error.message);
  }
  // The real message is only in the log, not in the response.
  return createResponse(500, 'INTERNAL_ERROR', 'Something went wrong');
}

function createResponse(status: number, code: string, message: string): ErrorResponse {
  return { status, body: { error: { code, message } } };
}
