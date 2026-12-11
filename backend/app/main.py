
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database imports
from app.database.connection import Base, engine
from app.models.transaction import Transaction

# Route imports
from app.routes.prediction import router as prediction_router
from app.routes.transactions import router as transactions_router
from app.services.model_service import get_model_status

from app.routes.dashboard import router as dashboard_router

# Initialize FastAPI application
app = FastAPI(
    title="UPI Fraud Detection API",
    description="Machine Learning Based Transaction Fraud Detection System",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(prediction_router)
app.include_router(transactions_router)

app.include_router(dashboard_router)


# Create database tables
@app.on_event("startup")
def create_database_tables():
    Base.metadata.create_all(bind=engine)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "UPI Fraud Detection API is running",
        "status": "success"
    }


# Health endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "UPI Fraud Detection API"
    }


# Model status endpoint
@app.get("/model/status")
def model_status():
    return get_model_status()
