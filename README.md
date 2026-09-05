# Production-Grade Auth & RBAC Microservice

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen.svg)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-19.x-blue.svg)](https://react.dev/)
[![License](https://img.shields.io/badge/license-ISC-blue.svg)](#license)

A defense-in-depth Authentication and Role-Based Access Control (RBAC) microservice engineered with Node.js, Express, MongoDB, and React. Built specifically to demonstrate production backend security patterns, token lifecycle rotation, replay attack prevention, and concurrent silent session refresh.

---

## 🏗️ Architecture & Security Model

```
 ┌────────────────────────────────────────────────────────┐
 │                   Client Application                   │
 │  • Access Token in JS Closure Memory (XSS-Safe)        │
 │  • Refresh Token in LocalStorage (Rotated on use)      │
 │  • Axios Interceptor with Concurrent Request Queue     │
 └───────────────────────────┬────────────────────────────┘
                             │ HTTPS / Bearer Token
                             ▼
 ┌────────────────────────────────────────────────────────┐
 │                     Express API                        │
 │  • Helmet Security Headers & Dynamic CORS              │
 │  • IP-based Rate Limiter (5 attempts / 15m)            │
 │  • Input Sanitization via express-validator            │
 └─────────────┬───────────────────────────┬──────────────┘
               │                           │
   authMiddleware (JWT Verify)   roleMiddleware (RBAC Guard)
               │                           │
               ▼                           ▼
 ┌────────────────────────────────────────────────────────┐
 │                   MongoDB Atlas                        │
 │  • Users Collection (Bcrypt Salt Rounds = 10)          │
 │  • BlacklistedTokens Collection (7-Day TTL Index)      │
 └────────────────────────────────────────────────────────┘
```

### Core Security Highlights

1. **XSS Mitigation (In-Memory Access Tokens):**
   Short-lived JWT access tokens (15m expiry) are stored strictly in JavaScript module closures (`tokenStore`), preventing malicious third-party scripts from reading tokens via `localStorage` or `document.cookie`.
2. **Refresh Token Rotation & Replay Defense:**
   Upon renewing an access token, the incoming refresh token is verified, immediately revoked, and placed in a `BlacklistedTokens` collection. A new cryptographically distinct refresh token pair is issued. Any replay of an old token triggers a `403 Revoked` rejection.
3. **Automated Database Hygiene (TTL Indexes):**
   Blacklisted tokens are indexed with MongoDB `expireAfterSeconds: 604800` (7 days), automatically pruning stale records from the cluster without manual cron jobs.
4. **Asynchronous Axios Concurrency Queue:**
   When multiple asynchronous requests hit the server during token expiry, an Axios response interceptor holds downstream requests in an in-flight promise queue, executes a single silent refresh, and automatically retries all queued requests once the new token arrives.
5. **Brute-Force & Credential Stuffing Defense:**
   The `/api/auth/login` endpoint is protected by an IP-based rate limiter capping attempts at 5 requests per 15-minute window.
6. **Self-Demotion Safeguards:**
   Admins cannot accidentally demote their own account role via `PUT /api/users/:id/role`, preventing administrative lockout.

---

## 📡 API Endpoints

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a new user (`user` tier by default) with bcrypt hashed password. |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticates credentials; returns Access Token + Refresh Token. |
| `POST` | `/api/auth/refresh` | Public | Validates and rotates refresh token; issues new access token pair. |
| `POST` | `/api/auth/logout` | Authenticated | Clears refresh token on user document and blacklists the token. |
| `GET` | `/api/health` | Public | Returns service uptime and operational status. |
| `GET` | `/api/user-dashboard` | `user`, `manager`, `admin` | Protected user workspace data. |
| `GET` | `/api/manager-dashboard` | `manager`, `admin` | Operational metrics and team data. |
| `GET` | `/api/admin` | `admin` | Administrative console payload. |
| `GET` | `/api/users` | `admin` | Retrieves full user directory (passwords & tokens omitted). |
| `PUT` | `/api/users/:id/role` | `admin` | Updates a user's role (`user`, `manager`, `admin`). |

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js v18 or higher
- MongoDB Atlas cluster or local MongoDB instance

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/auth-rbac-system.git
cd auth-rbac-system

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

**Backend (`server/.env`):**
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/auth_rbac
JWT_SECRET=your_super_secret_jwt_key
REFRESH_TOKEN_SECRET=your_super_secret_refresh_key
CLIENT_URL=http://localhost:5173
```

**Frontend (`client/.env`):**
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run Applications
In terminal 1 (Backend):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```

### 4. Create an Admin Account
Register an account through the UI at `http://localhost:5173/register`, then elevate it via CLI:
```bash
cd server
node makeAdmin.js your_email@example.com
```

---

## 🌐 Live Cloud Deployment Guide

### Option A: Backend on Render + Frontend on Vercel (Recommended Free Tier)

#### 1. Deploy Backend to Render:
1. Create a free account on [Render.com](https://render.com).
2. Click **New +** -> **Web Service** and connect your GitHub repository.
3. Configure the service:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add Environment Variables:
   - `MONGO_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *Random secure string (min 32 chars)*
   - `REFRESH_TOKEN_SECRET`: *Random secure string (min 32 chars)*
   - `CLIENT_URL`: *Your future frontend URL (e.g., https://your-app.vercel.app)*
5. Click **Deploy Web Service**. Note your Render URL (e.g., `https://auth-rbac-api.onrender.com`).

#### 2. Deploy Frontend to Vercel:
1. Create a free account on [Vercel](https://vercel.com).
2. Click **Add New...** -> **Project** and import your repository.
3. Configure project settings:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
4. Add Environment Variable:
   - `VITE_API_URL`: *Your Render backend URL (e.g., https://auth-rbac-api.onrender.com)*
5. Click **Deploy**.
6. Copy the Vercel URL and paste it back into Render's `CLIENT_URL` environment variable.

---

## 🧪 Interactive Developer Console

The frontend includes a built-in **Developer Console** specifically designed for technical demos and interviews:
- **Live RBAC Endpoint Tester:** Direct test triggers for `/api/admin`, `/api/manager-dashboard`, and `/api/user-dashboard` with real-time HTTP status (`200 OK`, `403 Forbidden`), latency measurement, and JSON payload inspector.
- **Dual-Token State Inspector:** Visualizes in-memory access token claims, remaining time-to-live countdown, and manual "Test Token Rotation" button.
- **User Management Table:** Enables admins to inspect registered users and promote/demote roles on the fly.
"# auth-rbac-system" 
