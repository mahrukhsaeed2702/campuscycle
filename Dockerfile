# Packages the FastAPI backend. The React frontend is deployed separately.
#
# Build:  docker build -t campuscycle-api .
# Run:    docker run --rm -p 8000:8000 -e PORT=8000 campuscycle-api

FROM python:3.13-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1

# Installed before the code is copied, so Docker can reuse this slow step
# when only the code changes.
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# Only what the API needs. Notebooks, raw data and .env are not copied.
COPY data/processed/bikes_clean.csv data/processed/bikes_clean.csv
COPY data/CLEANING.md data/CLEANING.md
COPY knowledge knowledge
COPY pipeline pipeline
COPY ml ml
COPY backend backend

# Train here, so the saved model always matches the installed Scikit-learn.
RUN python -m ml.train_model

# Do not run the server as the administrator user.
RUN useradd --create-home app
USER app

# Render tells us which port to use through PORT.
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
