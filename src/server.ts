import 'dotenv/config';
import app from './app';
import { logErrorToDb } from './utils/logger';

const PORT = process.env.PORT || 4000;

// Catch Uncaught Exceptions
process.on('uncaughtException', async (err: Error) => {
  console.error('[UNCAUGHT EXCEPTION]:', err);
  await logErrorToDb(err, { path: 'SYSTEM:UNCAUGHT_EXCEPTION' });
  process.exit(1);
});

// Catch Unhandled Rejections
process.on('unhandledRejection', async (reason: unknown) => {
  console.error('[UNHANDLED REJECTION]:', reason);
  const err = reason instanceof Error ? reason : new Error(String(reason));
  await logErrorToDb(err, { path: 'SYSTEM:UNHANDLED_REJECTION' });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
});
