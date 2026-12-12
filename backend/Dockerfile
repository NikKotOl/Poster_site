FROM python:3.13-slim

WORKDIR /backend
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && useradd --create-home api \
    && mkdir uploads && chown api:api uploads

COPY app/ app/
COPY alembic/ alembic/
COPY alembic.ini .
USER api
EXPOSE 8000
VOLUME ["/backend/uploads"]

CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port 8000"]
