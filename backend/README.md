# API

Run from the project root with `uv run uvicorn backend.main:app --port 8174`. See /docs on the local API for contracts. main.py handles HTTP, models.py validates input, store.py queries the roster and computes common-form progress, and database.py manages transactions and versioned SQL. Use RECRUITPRO_DB to isolate development data.
