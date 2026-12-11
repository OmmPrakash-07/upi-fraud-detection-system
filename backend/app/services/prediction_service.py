
import pandas as pd

from app.services.model_service import load_model

FRAUD_THRESHOLD = 0.70

FEATURE_COLUMNS = [
    "step",
    "amount",
    "type_CASH_IN",
    "type_CASH_OUT",
    "type_DEBIT",
    "type_PAYMENT",
    "type_TRANSFER"
]


def predict_transaction(transaction):
    model = load_model()

    # Initialize all one-hot encoded transaction types
    features = {
        "step": transaction.step,
        "amount": transaction.amount,
        "type_CASH_IN": 0,
        "type_CASH_OUT": 0,
        "type_DEBIT": 0,
        "type_PAYMENT": 0,
        "type_TRANSFER": 0
    }

    # Activate the selected transaction type
    features[f"type_{transaction.type}"] = 1

    # Preserve the exact training feature order
    input_df = pd.DataFrame(
        [features],
        columns=FEATURE_COLUMNS
    )

    # Get fraud probability
    fraud_probability = float(
        model.predict_proba(input_df)[0][1]
    )

    # Apply validation-selected threshold
    is_fraud = fraud_probability >= FRAUD_THRESHOLD

    if fraud_probability >= 0.70:
        risk_level = "HIGH"
    elif fraud_probability >= 0.30:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "is_fraud": is_fraud,
        "fraud_probability": round(fraud_probability, 6),
        "risk_level": risk_level,
        "model_name": "Random Forest",
        "threshold": FRAUD_THRESHOLD
    }
