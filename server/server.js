console.log(`🔍 [DEBUG] Starting server.js - Process ID: ${process.pid}`);
console.log(`🔍 [DEBUG] Current working directory: ${process.cwd()}`);

const app = require('./app');
const connectDatabase = require('./config/database');
const cloudinary = require('cloudinary');
const PORT = 3099; // Fixed port for backend API

console.log(`🔍 [DEBUG] Loaded environment PORT: ${PORT}`);

// UncaughtException Error
process.on('uncaughtException', (err) => {
    console.log(`Error: ${err.message}`);
    process.exit(1);
});

connectDatabase();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log(`🚀 [DEBUG] Attempting to start server on port ${PORT}...`);

const server = app.listen(PORT, () => {
    console.log(`✅ [SERVER] Backend server successfully started on port ${PORT}`);
    console.log(`📝 [SERVER] Notes API available at: http://localhost:${PORT}/api/notes`);
    console.log(`📦 [SERVER] Products API available at: http://localhost:${PORT}/api/products`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ [SERVER] Port ${PORT} is already in use!`);
        console.error(`💡 [DEBUG] Another process is using port ${PORT}`);
        console.error(`🔍 [DEBUG] Check what's running: netstat -ano | findstr :${PORT}`);
        process.exit(1);
    } else {
        console.error(`❌ [SERVER] Server error:`, err);
        process.exit(1);
    }
});

// Unhandled Promise Rejection
process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`);
});
