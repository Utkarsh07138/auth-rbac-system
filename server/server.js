const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");

dotenv.config();
const connectDB = require("./config/db");

// Connect to Database
connectDB();

const app = express();

// Security Headers
app.use(helmet());

// Cross-Origin Resource Sharing (CORS) configuration
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://localhost:4173"
];

if (process.env.CLIENT_URL) {
    process.env.CLIENT_URL.split(",").forEach((url) => {
        const trimmed = url.trim();
        if (trimmed && !allowedOrigins.includes(trimmed)) {
            allowedOrigins.push(trimmed);
        }
    });
}

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (curl, Postman, server-to-server) or in whitelist
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            // Allow dynamic Vercel / Netlify preview deploys or return true in development
            if (process.env.NODE_ENV !== "production") {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true
    })
);

app.use(express.json());

// Base & Health Check Endpoints
app.get("/", (req, res) => {
    res.json({
        service: "Auth & RBAC Microservice",
        status: "operational",
        timestamp: new Date().toISOString()
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Modular Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Protected RBAC Demo Endpoints (supported at root and /api prefixes)
const adminHandler = (req, res) => {
    res.json({
        message: "Welcome Admin. Access granted to root administrative privileges.",
        user: { id: req.user.id, role: req.user.role },
        timestamp: new Date().toISOString()
    });
};

const managerHandler = (req, res) => {
    res.json({
        message: "Manager dashboard access granted. Operational privileges active.",
        user: { id: req.user.id, role: req.user.role },
        timestamp: new Date().toISOString()
    });
};

const userHandler = (req, res) => {
    res.json({
        message: "User workspace access granted. Standard tier active.",
        user: { id: req.user.id, role: req.user.role },
        timestamp: new Date().toISOString()
    });
};

// Mount at both /api/... and root for full client compatibility
app.get("/admin", authMiddleware, roleMiddleware("admin"), adminHandler);
app.get("/api/admin", authMiddleware, roleMiddleware("admin"), adminHandler);

app.get("/manager-dashboard", authMiddleware, roleMiddleware("manager", "admin"), managerHandler);
app.get("/api/manager-dashboard", authMiddleware, roleMiddleware("manager", "admin"), managerHandler);

app.get("/user-dashboard", authMiddleware, roleMiddleware("user", "manager", "admin"), userHandler);
app.get("/api/user-dashboard", authMiddleware, roleMiddleware("user", "manager", "admin"), userHandler);

// Centralized 404 Handler
app.use((req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err.message);
    res.status(err.status || 500).json({
        error: err.message || "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});