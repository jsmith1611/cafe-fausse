# Staging

There is no public staging deployment. The application is run **locally only** (localhost), which the project brief allows.

To run it, follow [Running it locally](README.md#running-it-locally) in the README:

- **Development:** front-end at http://localhost:5173 (Vite), API at http://localhost:5000 (Flask), PostgreSQL in Docker on port 5544.
- **Single server:** after `npm run build` in `frontend/`, `flask run` serves the whole site at http://localhost:5000.

The single-server mode is also the starting point for hosting it publicly: build the front-end, run Flask behind a production WSGI server (e.g. Gunicorn) with `DATABASE_URL` pointing at a hosted PostgreSQL database, and run `flask db upgrade` once to create the tables.
