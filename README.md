# OSINT FRS (Face Recognition & Search)

> High-performance, bloat-free internal tool for reverse facial analysis, open-source intelligence (OSINT) pivots, and cross-referencing public identity sources.

---

## Architecture Overview

```
OSINT_FRS/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI REST API endpoints
│   │   ├── face_detector.py   # Deterministic face detection & normalized feature hashing
│   │   └── osint_engine.py    # Intelligence aggregator & direct OSINT query generators
│   ├── tests/
│   │   └── test_api.py        # Automated test suite (Pytest + TestClient)
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Cyberpunk-style investigation dashboard
│   │   ├── index.css          # Design tokens & responsive styling
│   │   └── main.tsx           # React DOM bootstrap
│   ├── package.json           # Vite + React + Lucide dependencies
│   └── vite.config.ts         # Vite configuration
├── run_backend.bat            # Windows 1-click backend runner
├── run_frontend.bat           # Windows 1-click frontend runner
└── README.md                  # System documentation & usage guide
```

---

## Features

- **Real-Time Biometric Preprocessing**: Performs EXIF normalization, face bounding-box detection, confidence scoring, and 128-dimensional projection feature extraction.
- **Direct OSINT Reverse Face Engine Pivots**: Integrated one-click pivots to state-of-the-art public face and visual engines:
  - **PimEyes** (Billions of indexed web facial surfaces)
  - **FaceCheck.ID** (Public records, news, registries)
  - **Yandex Visual Search** (Eastern European, CIS, VK social graph)
  - **Google Lens** (Global visual entity index)
  - **Bing Visual Search** (Enterprise directories, LinkedIn)
  - **TinEye** (Historical provenance & crawl timestamps)
- **Local / Internal Database Correlation**: Instant correlation against mock and custom internal breach datasets with category tagging and social handle pivots.
- **Investigation Dorks**: Auto-generated target dorks (Telegram, LinkedIn, VK) with one-click clipboard copying.
- **Clean Cyberpunk UI**: Built with React 19, TypeScript, and Lucide icons without bulky frameworks or bloated trackers.

---

## Prerequisites

- **Python 3.10+** (tested on Python 3.13)
- **Node.js 18+** & **npm**

---

## Quickstart Guide

### 1. Backend Setup & Run

Open a terminal in the root directory:

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API will be live at `http://127.0.0.1:8000`.
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

### 2. Frontend Setup & Run

Open a second terminal in the root directory:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

---

## Running Automated Tests

To execute the automated backend test suite:

```bash
# In project root:
# Windows PowerShell:
$env:PYTHONPATH='backend'; python -m pytest backend/tests -v

# Linux / macOS:
PYTHONPATH=backend pytest backend/tests -v
```

Expected output:
```
backend/tests/test_api.py::test_health PASSED
backend/tests/test_api.py::test_engines PASSED
backend/tests/test_api.py::test_search_face_valid PASSED
backend/tests/test_api.py::test_search_invalid_filetype PASSED
4 passed in 0.5s
```

---

## API Specification

### `GET /health`
Returns system status and timestamp.

### `GET /api/engines`
Returns list of configured OSINT reverse search engines and metadata.

### `POST /api/search`
Multipart form upload expecting `file` (image).
Returns:
```json
{
  "status": "success",
  "meta": {
    "image_dimensions": [800, 600],
    "execution_time_ms": 14.2,
    "detected_faces_count": 1
  },
  "detected_face": {
    "box": [160, 90, 640, 510],
    "confidence": 0.95,
    "crop_base64": "data:image/jpeg;base64,..."
  },
  "intelligence": {
    "image_hash": "...",
    "internal_matches": [...],
    "osint_engines": [...],
    "pivots": {
      "dorks": [...],
      "recommended_actions": [...]
    }
  }
}
```

---

## Docker / Production Deployment (Optional)

You can containerize the backend using:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```
