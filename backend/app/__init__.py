"""Café Fausse API application factory."""
from flask import Flask, jsonify
from flask_cors import CORS

from .config import Config
from .extensions import db, migrate


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    from .routes.health import bp as health_bp

    app.register_blueprint(health_bp, url_prefix="/api")

    # Return JSON (not HTML) for errors so the front-end can show friendly messages.
    @app.errorhandler(404)
    def not_found(_err):
        return jsonify(error="Resource not found."), 404

    @app.errorhandler(500)
    def server_error(_err):
        return jsonify(error="Something went wrong on our end. Please try again."), 500

    return app
