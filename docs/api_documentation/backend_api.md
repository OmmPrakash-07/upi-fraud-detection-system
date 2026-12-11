
# UPI Fraud Detection API Documentation

## Base URL
http://127.0.0.1:8000

## 1. Home
GET /

## 2. Health Check
GET /health

## 3. Model Status
GET /model/status

## 4. Fraud Prediction
POST /api/v1/predict

Example request:
{
  "step": 120,
  "amount": 7500,
  "type": "TRANSFER"
}

## 5. Transaction History
GET /api/v1/transactions/?skip=0&limit=50

## 6. Transaction Details
GET /api/v1/transactions/{transaction_id}

## 7. Dashboard Statistics
GET /api/v1/dashboard/stats

## Technologies
- FastAPI
- SQLAlchemy
- SQLite
- Scikit-learn
- Random Forest
- Pydantic

## Important
The model is trained using the PaySim synthetic mobile-money
dataset. This project is an UPI-inspired fraud detection prototype,
not a production banking integration.
