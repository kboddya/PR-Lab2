FROM python:3.9.6

WORKDIR /app

COPY requirements.txt ./
RUN python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt

COPY . .
EXPOSE 80

CMD ["sh", "-c", ". .venv/bin/activate && uvicorn main:app --port 80 --host 0.0.0.0"]