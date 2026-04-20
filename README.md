# 🛡️ DeepShield

A full-stack web platform designed to help victims of deepfake abuse **detect AI-generated videos, trace their presence online, and take action through platform-specific reporting tools**.

---

## 🚀 Key Features

* 🎥 Upload videos for deepfake analysis
* 🤖 AI-powered detection using Hive AI
* 📊 View detection results with confidence scores
* 🌐 Identify platforms where content may be reported
* 📩 Generate and track takedown requests
* 🔐 Secure authentication with JWT

---

## 🧱 Tech Stack

| Layer          | Technology                                       |
| -------------- | ------------------------------------------------ |
| Frontend       | React 18, React Router v6, Axios, React Dropzone |
| Backend        | Node.js, Express.js                              |
| Database       | MongoDB (Mongoose)                               |
| AI Integration | Hive AI Deepfake Detection API                   |
| Authentication | JWT (jsonwebtoken + bcryptjs)                    |
| File Handling  | Multer                                           |

---

## 📁 Project Structure

```
deepshield/
├── backend/
├── frontend/
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone <your-repo-url>
cd deepshield
```

---

### 2️⃣ Install dependencies

```bash
npm install
cd frontend && npm install
cd ../backend && npm install
```

---

### 3️⃣ Environment setup

Inside `backend/`:

```bash
cp .env.example .env
```

Update `.env`:

```
MONGODB_URI=mongodb://localhost:27017/deepshield
JWT_SECRET=your_secret_key
HIVE_API_KEY=your_api_key
FRONTEND_URL=http://localhost:3000
```

---

### 4️⃣ Run the project

```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm start
```

---

## 🔌 API Overview

### Auth

* POST `/api/auth/register`
* POST `/api/auth/login`
* GET `/api/auth/me`

### Videos

* POST `/api/videos`
* GET `/api/videos`
* GET `/api/videos/:id`

### Detection

* POST `/api/detection/:videoId`

### Reports

* POST `/api/reports`
* GET `/api/reports`

---

## 🧠 How It Works

1. User uploads a video
2. Backend stores file securely
3. Video is sent to Hive AI for analysis
4. Results are stored and displayed
5. User can generate reports for platforms

---

## 🔒 Privacy & Security

* Files stored locally (or cloud in production)
* Secure JWT-based authentication
* Sensitive data managed via `.env`
* No unnecessary third-party sharing

---

## 🚧 Future Improvements

* 🌍 Multi-platform automatic scanning
* 📡 Real-time detection updates
* ☁️ AWS S3 integration for storage
* 📱 Mobile responsiveness improvements

---

## 📜 License

MIT License

---

## 👨‍💻 Author

Developed by **Jashan**
