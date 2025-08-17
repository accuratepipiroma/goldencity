const mongoose = require("mongoose");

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

    console.log('🔄 [DATABASE] Connecting to MongoDB Atlas...');
    console.log(`🔍 [DATABASE] URI: ${MONGO_URI.replace(/:[^@]*@/, ':****@')}`); // Hide password
    
    // MongoDB Atlas connection with proper options (2025)
    const conn = await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      connectTimeoutMS: 10000, // 10 second connection timeout
      socketTimeoutMS: 30000, // 30 second socket timeout
      family: 4, // Force IPv4 (Node.js 17+ uses IPv6 by default)
      maxPoolSize: 10, // Maximum number of connections
      retryWrites: true, // Retry writes on network failures
    });

    console.log(`✅ [DATABASE] MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`📊 [DATABASE] Database: ${conn.connection.name}`);
    console.log(`🔗 [DATABASE] Connection state: ${conn.connection.readyState}`);
    
    // Add connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('🔌 [DATABASE] Mongoose connected to MongoDB Atlas');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ [DATABASE] Mongoose connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('🔌 [DATABASE] Mongoose disconnected from MongoDB Atlas');
    });
    
  } catch (error) {
    console.error('❌ [DATABASE] MongoDB Atlas connection failed:', error.message);
    console.error('🔍 [DATABASE] Error details:', error.code || 'No error code');
    console.log('💡 [DATABASE] Possible causes:');
    console.log('   - Network connectivity issues');
    console.log('   - Incorrect credentials');
    console.log('   - MongoDB Atlas cluster not running');
    console.log('   - IP whitelist restrictions');
    console.log('⚠️ [DATABASE] Server will continue without MongoDB (API will return 503 errors)');
  }
};

module.exports = connectDatabase;
