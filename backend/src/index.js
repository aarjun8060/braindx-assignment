import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app, server } from "./app.js";

dotenv.config({
  path: "./.env",
});
let port = process.env.PORT || 5000;

console.log('🚀 Starting server...');
console.log('📡 WebSocket server should be initialized');

connectDB()
  .then(() => {
    console.log('📊 Database connected successfully');
    server.listen(port, () => {
      console.log(`🌐 Server is running at port : ${port}`);
      console.log(`🔌 WebSocket server should be available at ws://localhost:${port}`);
      console.log('📋 Health check available at: http://localhost:' + port + '/health');
    });
  })
  .catch((error) => {
    console.log("❌ MongoDb connection failed !!", error);
  });
