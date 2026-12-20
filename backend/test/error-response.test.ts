import { NotFoundException } from '@nestjs/common';
import { PluginError } from '@platform/contract';
import { describe, expect, it } from 'vitest';
import { AppError } from '../src/common/errors/app-error.ts';
import { toErrorResponse } from '../src/common/errors/to-error-response.ts';

describe('error responses', () => {
  it('keeps the status and code of our own errors', () => {
    expect(toErrorResponse(new AppError(409, 'PLUGIN_NOT_ENABLED', 'Not enabled'))).toEqual({
      status: 409,
      body: { error: { code: 'PLUGIN_NOT_ENABLED', message: 'Not enabled' } },
    });
    expect(toErrorResponse(new PluginError(400, 'NOTE_EMPTY', 'Empty')).status).toBe(400);
  });

  it('gives errors of Nest the same shape', () => {
    expect(toErrorResponse(new NotFoundException('No page')).body.error.code).toBe('NOT_FOUND');
  });

  it('hides the message of an unknown error', () => {
    const { status, body } = toErrorResponse(new Error('password is 1234'));
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toContain('1234');
  });
});
