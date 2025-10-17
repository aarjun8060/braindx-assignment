import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import passport from "passport";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { responseHandler } from "./utils/response/responseHandler.js";
import { JWT } from "./constants.js";

//  All Routes
// ------------- USER Routes--------------------
import userRouter from "./routes/USERAPP/user.routes.js";
import projectRouter from "./routes/USERAPP/project.routes.js";
import taskRouter from "./routes/USERAPP/task.routes.js";
import notificationRouter from "./routes/USERAPP/notification.routes.js";

// Strategy Passport
import { userappPassportStrategy } from "../src/config/userappPassportStrategy.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

console.log('Socket.IO server initialized');
console.log('CORS origin:', process.env.CORS_ORIGIN || "http://localhost:3000");

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(responseHandler);

app.use(passport.initialize());
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

userappPassportStrategy(passport);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Server is running",
    websocket: "Socket.IO server initialized",
    timestamp: new Date().toISOString()
  });
});

//  User Routes
app.use("/api/v1/userapp/auth", userRouter);
app.use("/api/v1/userapp/projects", projectRouter);
app.use("/api/v1/userapp/tasks", taskRouter);
app.use("/api/v1/userapp/notifications", notificationRouter);

// WebSocket authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  console.log('Socket auth attempt - Token:', token ? 'Present' : 'Missing');
  
  if (!token) {
    console.log('Socket auth failed: No token provided');
    return next(new Error('Authentication error'));
  }
  
  try {
    const decoded = jwt.verify(token, JWT.USERAPP_SECRET);
    console.log('Socket auth success for user:', decoded.name, decoded.email);
    socket.userId = decoded._id;
    socket.userEmail = decoded.email;
    socket.userName = decoded.name;
    next();
  } catch (err) {
    console.log('Socket auth failed: Token verification error', err.message);
    next(new Error('Authentication error'));
  }
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id} (${socket.userName})`);

  // Join user-specific notification room
  socket.join(`notifications-${socket.userId}`);

  socket.on('task-status-update', (data) => {
    const { taskId, projectId, status, message } = data;
    console.log(`Task ${taskId} status updated to ${status} by ${socket.userName}`);
    
    // Broadcast to all project members
    io.to(`project-${projectId}`).emit('task-status-changed', {
      taskId,
      projectId,
      status,
      updatedBy: {
        userId: socket.userId,
        userName: socket.userName,
        userEmail: socket.userEmail
      },
      message,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id} (${socket.userName})`);
  });
});

app.set('io', io);

// Add WebSocket server status logging
io.engine.on("connection_error", (err) => {
  console.log("WebSocket connection error:", err.req, err.code, err.message, err.context);
});

console.log('WebSocket server ready and listening for connections');

export { app, server };
