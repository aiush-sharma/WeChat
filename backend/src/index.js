import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import postRoutes from "./routes/post.route.js";
import dotenv from "dotenv";
import { connectDB } from "./lib/db.js";
import { corsOptions, getAllowedOrigins, initializeSocket } from "./lib/socket.js";

const backendEnv = dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), "../.env"),
});
if (process.env.NODE_ENV === "development") {
  process.env.EMAIL_MODE = backendEnv.parsed?.EMAIL_MODE || "smtp";
}
const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 5000;

app.use(cors(corsOptions));
app.use(express.json({ limit: "12mb" }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/posts", postRoutes);

initializeSocket(server);

const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(
      `Server is running on port ${PORT} (NODE_ENV=${process.env.NODE_ENV || "unset"}, CORS=${getAllowedOrigins().join(", ")})`,
    );
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exitCode = 1;
});
