
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.transaction import Transaction
from app.schemas.transaction import (
    TransactionRequest,
    PredictionResponse
)
from app.services.prediction_service import predict_transaction

router = APIRouter(prefix="/api/v1", tags=["Fraud Prediction"])


@router.post("/predict", response_model=PredictionResponse)
def predict(
    transaction: TransactionRequest,
    db: Session = Depends(get_db)
):
    try:
        # Generate prediction
        result = predict_transaction(transaction)

        # Save transaction and prediction to database
        db_transaction = Transaction(
            step=transaction.step,
            amount=transaction.amount,
            transaction_type=transaction.type,
            is_fraud=result["is_fraud"],
            fraud_probability=result["fraud_probability"],
            risk_level=result["risk_level"],
            model_name=result["model_name"],
            threshold=result["threshold"]
        )

        db.add(db_transaction)
        db.commit()
        db.refresh(db_transaction)

        return result

    except FileNotFoundError as error:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(error))

    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )
