"""Application configuration loaded from environment variables.

Values come from the process environment or from backend/.env (copy
.env.example to get started). Every setting has a default that matches
docker-compose.yml, so the app runs locally with no changes.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

REPO_ROOT = Path(__file__).resolve().parents[2]


class Config:
    """Settings read by `create_app()`.

    Environment variables:
        DATABASE_URL    SQLAlchemy URL of the PostgreSQL database.
        FRONTEND_DIST   Folder of the built React app (default: frontend/dist).
        ADMIN_KEY       Key required by /admin/reservations; empty disables that page.
    """

    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", "postgresql+psycopg://cafe:cafe@localhost:5544/cafe_fausse"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # Built React app (`npm run build`). If present, Flask serves it so the whole
    # site runs from one server; in development the Vite dev server is used instead.
    FRONTEND_DIST = Path(os.getenv("FRONTEND_DIST", REPO_ROOT / "frontend" / "dist"))
    # Shared key for the read-only admin page (/admin/reservations?key=...).
    # If empty, the admin page is disabled.
    ADMIN_KEY = os.getenv("ADMIN_KEY", "")
