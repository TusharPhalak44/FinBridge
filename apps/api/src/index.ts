import { PrismaClient } from "@prisma/client";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./core/logging/logger.js";

const prisma = new PrismaClient();
const app = createApp(prisma);
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    credentials: true
  }
});

io.on("connection", (socket) => {
  logger.info({ socketId: socket.id }, "Socket connected");
});

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "FinBridge API started");
});
