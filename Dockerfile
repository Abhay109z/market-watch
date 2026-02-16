FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
# Command to run your FastAPI app
CMD ["uvicorn", "src.dashboard_api:app", "--host", "0.0.0.0", "--port", "10000"]
