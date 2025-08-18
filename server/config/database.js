const mongoose = require("mongoose");
const logger = require('./logger');
const { setDatabaseStatus } = require('./metrics');

/**
 * MongoDB Atlas Connection (2025 Updated)
 * 
 * Connects to MongoDB Atlas with modern configuration.
 * No deprecated options, optimized for latest MongoDB driver.
 */
const connectDatabase = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    
    if (!MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not defined');
    }

    logger.database('Connecting to MongoDB Atlas...', {
      uri: MONGO_URI.replace(/:[^@]*@/, ':****@')
    });
    
    // MongoDB Atlas connection with proper options (2025)
    const conn = await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      connectTimeoutMS: 10000, // 10 second connection timeout
      socketTimeoutMS: 30000, // 30 second socket timeout
      family: 4, // Force IPv4 (Node.js 17+ uses IPv6 by default)
      maxPoolSize: 10, // Maximum number of connections
      retryWrites: true, // Retry writes on network failures
    });

    logger.database('MongoDB Atlas connected successfully!', {
      host: conn.connection.host,
      database: conn.connection.name,
      connectionState: conn.connection.readyState
    });
    
    // Update metrics
    setDatabaseStatus('mongodb', true);
    
    // Add connection event listeners
    mongoose.connection.on('connected', () => {
      logger.database('Mongoose connected to MongoDB Atlas');
    });
    
    mongoose.connection.on('error', (err) => {
      logger.error('Mongoose connection error', {
        category: 'DATABASE',
        error: err.message,
        stack: err.stack
      });
    });
    
    mongoose.connection.on('disconnected', () => {
      logger.warn('Mongoose disconnected from MongoDB Atlas', {
        category: 'DATABASE'
      });
      setDatabaseStatus('mongodb', false);
    });
    
  } catch (error) {
    logger.error('MongoDB Atlas connection failed', {
      category: 'DATABASE',
      error: error.message,
      code: error.code || 'No error code',
      name: error.name,
      possibleCauses: [
        'Network connectivity issues',
        'Incorrect credentials',
        'MongoDB Atlas cluster not running',
        'IP whitelist restrictions'
      ],
      note: 'Server will continue without MongoDB (API will return 503 errors)'
    });
    
    // Update metrics
    setDatabaseStatus('mongodb', false);
  }
};

module.exports = connectDatabase;
