
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.connection import get_db
from app.models.transaction import Transaction

router = APIRouter(
    prefix="/api/v1/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):

    # Total transactions
    total_transactions = db.query(
        func.count(Transaction.id)
    ).scalar() or 0

    # Fraudulent transactions
    fraud_transactions = db.query(
        func.count(Transaction.id)
    ).filter(
        Transaction.is_fraud == True
    ).scalar() or 0

    # Legitimate transactions
    legitimate_transactions = (
        total_transactions - fraud_transactions
    )

    # Fraud percentage
    fraud_percentage = (
        (fraud_transactions / total_transactions) * 100
        if total_transactions > 0 else 0
    )

    # Risk distribution
    risk_results = (
        db.query(
            Transaction.risk_level,
            func.count(Transaction.id)
        )
        .group_by(Transaction.risk_level)
        .all()
    )

    risk_distribution = {
        "LOW": 0,
        "MEDIUM": 0,
        "HIGH": 0
    }

    for risk_level, count in risk_results:
        risk_distribution[risk_level] = count

    return {
        "total_transactions": total_transactions,
        "fraud_transactions": fraud_transactions,
        "legitimate_transactions": legitimate_transactions,
        "fraud_percentage": round(fraud_percentage, 2),
        "risk_distribution": risk_distribution
    }
