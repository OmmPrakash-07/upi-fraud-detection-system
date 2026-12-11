
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionHistoryResponse

router = APIRouter(
    prefix="/api/v1/transactions",
    tags=["Transaction History"]
)


@router.get("/", response_model=list[TransactionHistoryResponse])
def get_transactions(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Invalid pagination parameters"
        )

    transactions = (
        db.query(Transaction)
        .order_by(Transaction.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return transactions


@router.get("/{transaction_id}", response_model=TransactionHistoryResponse)
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id)
        .first()
    )

    if transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return transaction
