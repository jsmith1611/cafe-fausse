"""Café Fausse API application factory."""
import logging

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import db, migrate
from .services.validation import ApiError


def create_app(config_class=Config):
    app = Flask(__name__, static_folder=None)  # static files come from the React build instead
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    from . import models  # noqa: F401  (registers models with SQLAlchemy/Alembic)
    from .cli import register_cli
    from .frontend import register_frontend
    from .routes.health import bp as health_bp
    from .routes.newsletter import bp as newsletter_bp
    from .routes.reservations import bp as reservations_bp

    from .routes.admin import bp as admin_bp

    for bp in (health_bp, reservations_bp, newsletter_bp):
        app.register_blueprint(bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    register_frontend(app)
    register_cli(app)
    register_error_handlers(app)
    return app


def register_error_handlers(app):
    """Always answer with JSON {"error": "..."} so the front-end can show a friendly message (NFR-6)."""

    @app.errorhandler(ApiError)
    def api_error(err):
        db.session.rollback()
        return jsonify(error=err.message), err.status

    @app.errorhandler(HTTPException)
    def http_error(err):
        messages = {404: "Resource not found.", 405: "Method not allowed."}
        return jsonify(error=messages.get(err.code, err.description)), err.code

    @app.errorhandler(Exception)
    def unexpected_error(err):
        logging.getLogger(__name__).exception("Unhandled error")
        db.session.rollback()
        return jsonify(error="Something went wrong on our end. Please try again in a moment."), 500
