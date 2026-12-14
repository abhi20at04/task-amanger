import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './routes/auth.js';
import todoRoutes from './routes/todo.js';

const app = express();

app.use(express.json());

// Configure CORS to allow your frontend origin
const corsOptions = {
  origin: [
    'https://task-manager-frontend-wine-rho.vercel.app',
    'http://localhost:3000', // For local development
    'http://localhost:5173' // Vite default port
  ],
  credentials: true, // Allow cookies and auth headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

const MONGODB_URI = process.env.MONGODB_URI;
// Listen immediately; models fall back to in-memory if MongoDB is unavailable.
app.get("/", (req, res) => res.json({ status: "ok", service: "task-manager-backend", database: mongoose.connection.readyState === 1 ? "mongodb" : "in-memory-fallback" }));
app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
if (MONGODB_URI) { mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).then(() => console.log("MongoDB connected")).catch((err) => console.error("MongoDB failed, in-memory fallback:", err.message)); } else { console.warn("MONGODB_URI not set, in-memory fallback"); }
