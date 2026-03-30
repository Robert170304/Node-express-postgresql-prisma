import prisma from '../lib/prisma';

/**
 * Log an error to the database
 * @param {any} err The error object
 * @param {Object} context Additional context (req, etc)
 */
export const logErrorToDb = async (err: any, context: { path?: string, method?: string, userId?: string } = {}) => {
  const { path, method, userId } = context;
  
  try {
    // Attempt to extract as much info as possible
    const message = err.message || 'Unknown Error';
    const stack = err.stack;
    
    // If it's an axios/RM error, we might want more details in the message
    let detailedMessage = message;
    if (err.response?.data) {
      const data = typeof err.response.data === 'string' 
        ? err.response.data 
        : JSON.stringify(err.response.data);
      detailedMessage = `${message} | RM Data: ${data}`;
    }

    await prisma.errorLog.create({
      data: {
        message: detailedMessage.substring(0, 1000), // Protect against huge messages
        stack,
        path: path || null,
        method: method || null,
        userId: userId || null,
      },
    });
  } catch (logError) {
    // Fallback to console if DB logging fails
    console.error('CRITICAL: Failed to log error to database:', logError);
    console.error('Original error that failed to log:', err);
  }
};
