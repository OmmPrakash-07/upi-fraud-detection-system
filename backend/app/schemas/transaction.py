
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal
from datetime import datetime


class TransactionRequest(BaseModel):
    step: int = Field(..., ge=1)
    amount: float = Field(..., gt=0)

    type: Literal[
        "CASH_IN",
        "CASH_OUT",
        "DEBIT",
        "PAYMENT",
        "TRANSFER"
    ]


class PredictionResponse(BaseModel):
    is_fraud: bool
    fraud_probability: float
    risk_level: str
    model_name: str
    threshold: float


class TransactionHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    step: int
    amount: float
    transaction_type: str
    is_fraud: bool
    fraud_probability: float
    risk_level: str
    model_name: str
    threshold: float
    created_at: datetime
