import { Logger } from '@nestjs/common';

// A plugin can fail when its call has ended already, e.g. in a setTimeout or after a forgotten await.
// runSafely can't see that, and Node would stop the whole server.
export function catchLateErrors(): void {
  const logger = new Logger('LateErrors');
  process.on('uncaughtException', (error) => logger.error(error));
  process.on('unhandledRejection', (reason) => logger.error(reason));
}
