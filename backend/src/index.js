import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import postRoutes from "./routes/post.route.js";
import statsRoutes from "./routes/stats.route.js";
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

if (process.env.NODE_ENV === "production") {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in production");
  }
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), payment=(), usb=()");
  if (process.env.NODE_ENV === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
  next();
});

app.use(cors(corsOptions));
app.use(express.json({ limit: "12mb" }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/stats", statsRoutes);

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
