-- Runs once when the Docker volume is first created (docker-entrypoint-initdb.d).
-- The main database (cafe_fausse) is created by POSTGRES_DB; this adds the one pytest uses.
CREATE DATABASE cafe_fausse_test;
