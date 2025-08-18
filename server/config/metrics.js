/**
 * =====================================================
 * GoldenCity - Prometheus Metrics Configuration
 * Application performance monitoring and metrics collection
 * =====================================================
 */

const promClient = require('prom-client');
const logger = require('./logger');

// Create a Registry to register the metrics
const register = new promClient.Registry();

// Add default metrics (CPU, memory, etc.)
promClient.collectDefaultMetrics({
  register,
  prefix: 'goldencity_',
  gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5]
});

// Custom Metrics

// HTTP Request Duration
const httpRequestDuration = new promClient.Histogram({
  name: 'goldencity_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

// HTTP Request Total
const httpRequestTotal = new promClient.Counter({
  name: 'goldencity_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

// Active Connections
const activeConnections = new promClient.Gauge({
  name: 'goldencity_active_connections',
  help: 'Number of active connections'
});

// Database Connection Status
const databaseConnectionStatus = new promClient.Gauge({
  name: 'goldencity_database_connection_status',
  help: 'Database connection status (1 = connected, 0 = disconnected)',
  labelNames: ['database']
});

// Notes API Metrics
const notesTotal = new promClient.Gauge({
  name: 'goldencity_notes_total',
  help: 'Total number of notes in the system'
});

const notesOperations = new promClient.Counter({
  name: 'goldencity_notes_operations_total',
  help: 'Total number of notes operations',
  labelNames: ['operation', 'status']
});

// Application Info
const appInfo = new promClient.Gauge({
  name: 'goldencity_app_info',
  help: 'Application information',
  labelNames: ['version', 'environment', 'node_version']
});

// API Response Time by Endpoint
const apiResponseTime = new promClient.Histogram({
  name: 'goldencity_api_response_time_seconds',
  help: 'API response time by endpoint',
  labelNames: ['endpoint', 'method'],
  buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5]
});

// Memory Usage
const memoryUsage = new promClient.Gauge({
  name: 'goldencity_memory_usage_bytes',
  help: 'Memory usage in bytes',
  labelNames: ['type']
});

// Register all custom metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeConnections);
register.registerMetric(databaseConnectionStatus);
register.registerMetric(notesTotal);
register.registerMetric(notesOperations);
register.registerMetric(appInfo);
register.registerMetric(apiResponseTime);
register.registerMetric(memoryUsage);

// Set application info
appInfo.set({
  version: process.env.npm_package_version || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  node_version: process.version
}, 1);

// Update memory usage periodically
const updateMemoryMetrics = () => {
  const memUsage = process.memoryUsage();
  memoryUsage.set({ type: 'rss' }, memUsage.rss);
  memoryUsage.set({ type: 'heapTotal' }, memUsage.heapTotal);
  memoryUsage.set({ type: 'heapUsed' }, memUsage.heapUsed);
  memoryUsage.set({ type: 'external' }, memUsage.external);
};

// Update memory metrics every 30 seconds
setInterval(updateMemoryMetrics, 30000);
updateMemoryMetrics(); // Initial call

// Middleware to collect HTTP metrics
const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  
  // Increment active connections
  activeConnections.inc();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    const labels = {
      method: req.method,
      route: route,
      status_code: res.statusCode
    };
    
    // Record metrics
    httpRequestDuration.observe(labels, duration);
    httpRequestTotal.inc(labels);
    
    // Decrement active connections
    activeConnections.dec();
    
    // Log performance metrics
    if (duration > 1) { // Log slow requests
      logger.performance('Slow HTTP request detected', {
        method: req.method,
        route: route,
        statusCode: res.statusCode,
        duration: `${duration.toFixed(3)}s`,
        userAgent: req.get('User-Agent')
      });
    }
  });
  
  next();
};

// Database metrics helpers
const setDatabaseStatus = (database, status) => {
  databaseConnectionStatus.set({ database }, status ? 1 : 0);
  logger.database(`Database ${database} status updated`, { 
    status: status ? 'connected' : 'disconnected' 
  });
};

// Notes metrics helpers
const updateNotesCount = (count) => {
  notesTotal.set(count);
};

const recordNotesOperation = (operation, success = true) => {
  notesOperations.inc({
    operation,
    status: success ? 'success' : 'error'
  });
};

// API endpoint metrics
const recordApiCall = (endpoint, method, duration) => {
  apiResponseTime.observe({ endpoint, method }, duration);
};

// Health check function
const getHealthMetrics = () => {
  const memUsage = process.memoryUsage();
  const uptime = process.uptime();
  
  return {
    status: 'healthy',
    uptime: `${Math.floor(uptime)}s`,
    memory: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`
    },
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development'
  };
};

// Export metrics endpoint handler
const metricsHandler = async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    logger.error('Failed to generate metrics', {
      error: error.message,
      stack: error.stack
    });
    res.status(500).end('Error generating metrics');
  }
};

// Graceful shutdown handler
const gracefulShutdown = () => {
  logger.info('Shutting down metrics collection...');
  register.clear();
};

// Handle process termination
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

module.exports = {
  register,
  metricsMiddleware,
  metricsHandler,
  setDatabaseStatus,
  updateNotesCount,
  recordNotesOperation,
  recordApiCall,
  getHealthMetrics,
  
  // Individual metrics for advanced usage
  metrics: {
    httpRequestDuration,
    httpRequestTotal,
    activeConnections,
    databaseConnectionStatus,
    notesTotal,
    notesOperations,
    appInfo,
    apiResponseTime,
    memoryUsage
  }
};
