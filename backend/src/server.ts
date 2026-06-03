import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import { Server } from "socket.io";

import authRoutes from "./routes/auth";
import researchRoutes from "./routes/research";
import dashboardRoutes from "./routes/dashboard";

dotenv.config();


const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Server Running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/research", researchRoutes);
app.use("/api/dashboard", dashboardRoutes);

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

mongoose
  .connect(process.env.MONGODB_URI!)
  .then(() => {
    console.log("MongoDB Connected");

    server.listen(process.env.PORT || 8000, () => {
      console.log("Server Running");
    });
  })
  .catch(console.error);