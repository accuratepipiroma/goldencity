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
  require("dotenv").config({ path: ".env" });
}

// CORS configuration - MUST be before routes (simplified for debugging)
app.use(cors({
  origin: true, // Allow all origins for now
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Request logging middleware (production-ready)
app.use(logger);

app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(logger);

// API Routes
app.use('/api/user', userRouter);
app.use('/api/notes', noteRoutes);
app.use('/api', productRouter);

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

module.exports = app;
