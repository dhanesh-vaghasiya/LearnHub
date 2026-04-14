# Study Resource Hub

A full-stack learning resource manager with a Flask API backend and a React frontend.

## Tech Stack

- Frontend: React, Vite, JavaScript
- Backend: Python, Flask, SQLAlchemy
- Database: PostgreSQL

## Project Layout

- `frontend/` - React application
- `backend/` - Flask API, models, routes, and runtime assets
- `backend/static/` - backend uploads and shared assets
- `backend/requirements.txt` - Python dependencies for the backend

The backend defaults to:

`postgresql+psycopg2://postgres:12345@localhost:5432/learnhub`

## Run the Backend

```bash
cd backend
pip install -r requirements.txt
python run.py
```

The backend runs on `http://127.0.0.1:5050` by default.
Set `FRONTEND_URL` if your React app runs somewhere else.

## Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://127.0.0.1:5173` and proxies API requests to the Flask backend.
Set `VITE_API_TARGET` if the Flask backend is running on a different host or port.

## Build the Frontend

```bash
cd frontend
npm run build
```

## API Endpoints

- `GET /api/health`
- `GET /api/stats`
- `GET /api/auth/me`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/resources`
- `POST /api/resources`
- `GET /api/resources/:id`
- `DELETE /api/resources/:id`

## Notes

- Each resource is tied to the logged-in session user on the backend.
- Other accounts only see their own resources, stats, and delete actions.
- Uploaded files are stored under `backend/static/uploads/`.
- The React app uses session cookies through the Vite proxy, so login and logout feel seamless in development.
- If you want the frontend to talk to a different backend host, set `VITE_API_TARGET` in the `frontend/` environment.
- If you want Flask redirects to point at a different React URL, set `FRONTEND_URL`.
- If you run the frontend on a different origin without the Vite proxy, set `FRONTEND_ORIGIN` for CORS.
