# DeepShield 🛡️

A web platform helping victims of deepfake abuse detect AI-generated video, identify where it's been uploaded, and file takedown requests across major platforms.

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, react-dropzone |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| AI Detection | [Hive AI](https://thehive.ai/) deepfake detection API |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File uploads | Multer |

---

## Project structure

```
deepshield/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js              # JWT protect + restrictTo
│   │   └── upload.js            # Multer config + error handler
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Video.js             # Video + detection results schema
│   │   └── Report.js            # Platform report/tracking schema
│   ├── routes/
│   │   ├── auth.js              # /api/auth/*
│   │   ├── videos.js            # /api/videos/*
│   │   ├── detection.js         # /api/detection/*
│   │   └── reports.js           # /api/reports/*
│   ├── services/
│   │   ├── hiveDetection.js     # Hive AI API integration
│   │   └── platformReporting.js # Platform report URLs
│   ├── uploads/                 # Uploaded video files (gitignored)
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.js
        │   │   └── Footer.js
        │   └── pages/
        │       ├── LandingPage.js
        │       ├── LoginPage.js
        │       ├── RegisterPage.js
        │       ├── DashboardPage.js
        │       ├── UploadPage.js
        │       ├── ResultPage.js
        │       ├── ReportsPage.js
        │       └── ResourcesPage.js
        ├── context/
        │   └── AuthContext.js   # Global auth state
        ├── services/
        │   └── api.js           # Axios instance with JWT interceptors
        ├── App.js
        └── index.css            # Global design tokens + utility classes
```

---

## Quick start

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd deepshield
npm run install:all
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
MONGODB_URI=mongodb://localhost:27017/deepshield
JWT_SECRET=choose_a_long_random_string
HIVE_API_KEY=your_hive_api_key_here   # Get at https://thehive.ai/
FRONTEND_URL=http://localhost:3000
```

### 3. Start development servers

From the root directory:

```bash
npm run dev
```

This runs both backend (port 5000) and frontend (port 3000) concurrently.

Or start them separately:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

---

## Getting a Hive AI API key

1. Sign up at [https://thehive.ai/](https://thehive.ai/)
2. Create a project and enable the **Deepfake Detection** model
3. Copy your API key to `backend/.env` as `HIVE_API_KEY`

> **Development mode**: If `HIVE_API_KEY` is not set, the backend uses a mock detection result so you can develop and test the UI without API credits.

---

## API reference

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in, get JWT |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/me` | Update profile |

### Videos

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/videos` | Upload video (multipart/form-data) |
| GET | `/api/videos` | List user's videos |
| GET | `/api/videos/:id` | Get video detail |
| PATCH | `/api/videos/:id` | Update notes/urgency |
| DELETE | `/api/videos/:id` | Delete video + file |

### Detection

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/detection/:videoId` | Run Hive AI detection |
| GET | `/api/detection/:videoId/result` | Get cached result |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/platforms` | List supported platforms |
| POST | `/api/reports` | Create report case |
| GET | `/api/reports` | List user's reports |
| GET | `/api/reports/:id` | Get single report |
| PATCH | `/api/reports/:id` | Update status / ref number |

---

## Extending the platform

### Adding a new platform

Edit `backend/services/platformReporting.js` and add a new entry to `PLATFORM_CONFIGS`. Then add it to `PLATFORMS` in `frontend/src/components/pages/ResultPage.js`.

### Switching to cloud file storage (S3)

Replace the Multer `diskStorage` in `backend/middleware/upload.js` with `multer-s3`. Set the `AWS_*` environment variables in `.env`.

### Production deployment

- Set `NODE_ENV=production`
- Use a process manager (PM2) for the Node backend
- Build the React app: `cd frontend && npm run build`
- Serve the `build/` directory from Express or a CDN
- Use MongoDB Atlas for a managed database

---

## Privacy considerations

- Videos are stored locally in `backend/uploads/` by default. In production, use S3 with private bucket policies.
- Users can delete their video files at any time (the file is removed from disk on delete).
- No video data is sent to third parties other than Hive AI for detection.
- JWT tokens expire after 7 days.

---

## License

MIT
