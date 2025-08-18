/**
 * Legacy logger middleware - replaced by Winston logger
 * @deprecated Use server/config/logger.js instead
 */

const winstonLogger = require('../config/logger');

const logger = (req, res, next) => {
  // Use Winston HTTP middleware instead
  return winstonLogger.httpMiddleware(req, res, next);
};

module.exports = logger;
