"""Café Fausse API application factory.

`create_app()` builds the Flask app: it loads configuration, connects the
database, registers the HTTP routes, CLI commands and error handlers, and
(when the React app has been built) serves the front-end as well.
"""
import logging

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import db, migrate
from .services.validation import ApiError


def create_app(config_class=Config):
    """Create and configure a Flask application.

    Args:
        config_class: settings to load; tests pass a subclass of `Config`
            that points at the test database.

    Routes registered:
        /api/health, /api/availability, /api/reservations, /api/newsletter
        /admin/reservations (read-only staff page)
        /* (the built React app, if frontend/dist exists)
    """
    app = Flask(__name__, static_folder=None)  # static files come from the React build instead
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Imported here, after the extensions exist, to avoid circular imports.
    from . import models  # noqa: F401  (registers models with SQLAlchemy/Alembic)
    from .cli import register_cli
    from .frontend import register_frontend
    from .routes.admin import bp as admin_bp
    from .routes.health import bp as health_bp
    from .routes.newsletter import bp as newsletter_bp
    from .routes.reservations import bp as reservations_bp

    for bp in (health_bp, reservations_bp, newsletter_bp):
        app.register_blueprint(bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    register_frontend(app)  # registered last so its catch-all route never shadows the API
    register_cli(app)
    register_error_handlers(app)
    return app


def register_error_handlers(app):
    """Always answer with JSON {"error": "..."} so the front-end can show a friendly message (NFR-6)."""

    @app.errorhandler(ApiError)
    def api_error(err):
        """Expected problems (bad input, slot full): undo any partial work and return the message."""
        db.session.rollback()
        return jsonify(error=err.message), err.status

    @app.errorhandler(HTTPException)
    def http_error(err):
        """Standard HTTP errors (404, 405, ...) as JSON rather than Flask's HTML pages."""
        messages = {404: "Resource not found.", 405: "Method not allowed."}
        return jsonify(error=messages.get(err.code, err.description)), err.code

    @app.errorhandler(Exception)
    def unexpected_error(err):
        """Anything unforeseen: log the details for developers, show the user a generic message."""
        logging.getLogger(__name__).exception("Unhandled error")
        db.session.rollback()
        return jsonify(error="Something went wrong on our end. Please try again in a moment."), 500
