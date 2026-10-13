"""Serves the built React front-end from Flask (single-server deployment).

Only active when frontend/dist exists. Real files (JS, CSS, images) are served
as-is; every other non-API path returns index.html so React Router can handle
client-side routes such as /menu or /gallery on a page refresh.
"""
from flask import abort, send_from_directory


def register_frontend(app):
    """Add the catch-all route that serves FRONTEND_DIST; does nothing if the app hasn't been built."""
    dist = app.config["FRONTEND_DIST"]
    if not (dist / "index.html").is_file():
        return

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path):
        """Serve a built file if it exists, otherwise index.html (send_from_directory blocks ../ paths)."""
        if path.startswith(("api/", "admin/")):
            abort(404)  # unknown API route: keep the JSON 404, don't return HTML
        if path and (dist / path).is_file():
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")
