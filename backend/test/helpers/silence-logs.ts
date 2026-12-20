import { Logger } from '@nestjs/common';

// The tests break plugins on purpose, the error logs would only be noise.
Logger.overrideLogger(false);
