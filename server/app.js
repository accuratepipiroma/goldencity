const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const fileUpload = require("express-fileupload");
const cors = require("cors");
const userRouter = require("./routes/userRoute");
const productRouter = require("./routes/productRoute");
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const noteRoutes = require('./routes/noteRoute');

const app = express();

// config
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: "backend/config/config.env" });
}

// CORS configuration - MUST be before routes
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(logger);

console.log('🔧 [APP] Setting up routes...');
app.use('/api/user', userRouter);
app.use('/api/notes', noteRoutes);
app.use('/api', productRouter);



console.log('✅ [APP] Routes configured: /api/user, /api/notes, /api/products (from original system)');

__dirname = path.resolve();
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/build")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "build", "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Server is Running! 🚀");
  });
}

app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3099;
app.listen(PORT, () => {
  console.log(`🚀 [SERVER] Backend server running on port ${PORT}`);
  console.log(`📝 [SERVER] Notes API available at: http://localhost:${PORT}/api/notes`);
  console.log(`📦 [SERVER] Products API available at: http://localhost:${PORT}/api/products (original system)`);
});

module.exports = app;
