"""Entry point: `flask run` (uses FLASK_APP=wsgi.py from .env)."""
from app import create_app

app = create_app()
