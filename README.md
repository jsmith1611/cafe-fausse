# Café Fausse

Full-stack restaurant website: React (Vite) front-end, Flask API, PostgreSQL database.

> Full setup and deployment documentation is completed in a later phase.

## Quick start (development)

Prerequisites: Docker Desktop, Python 3.11+, Node.js 20+.

```bash
# 1. Database (PostgreSQL 16 in Docker, exposed on host port 5544)
docker compose up -d

# 2. Back-end (http://localhost:5000)
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # macOS/Linux: cp .env.example .env
flask run

# 3. Front-end (http://localhost:5173), in a second terminal
cd frontend
npm install
npm run dev
```

Visit http://localhost:5173. The page shows "API ok, database ok" when everything is connected.
