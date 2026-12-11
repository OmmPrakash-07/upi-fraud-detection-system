
from pathlib import Path

import joblib
import pandas as pd

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score,
    average_precision_score,
    roc_auc_score
)

# ---------------------------------------
# 1. Project paths
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]

PROCESSED_DIR = BASE_DIR / "dataset" / "processed"
MODEL_PATH = BASE_DIR / "saved_models" / "random_forest_model.joblib"

# ---------------------------------------
# 2. Load untouched test dataset
# ---------------------------------------

print("Loading final test dataset...")

X_test = pd.read_csv(PROCESSED_DIR / "X_test.csv.gz")
y_test = pd.read_csv(PROCESSED_DIR / "y_test.csv.gz").squeeze("columns")

print("Test data shape:", X_test.shape)

# ---------------------------------------
# 3. Load selected model
# ---------------------------------------

print("\nLoading Random Forest model...")

model = joblib.load(MODEL_PATH)

# ---------------------------------------
# 4. Generate probabilities
# ---------------------------------------

print("\nGenerating predictions...")

y_probability = model.predict_proba(X_test)[:, 1]

# Selected using validation results
THRESHOLD = 0.70

y_pred = (y_probability >= THRESHOLD).astype(int)

# ---------------------------------------
# 5. Final evaluation
# ---------------------------------------

print("\n========== FINAL TEST EVALUATION ==========")

print("Selected model: Random Forest")
print("Decision threshold:", THRESHOLD)

print("\nClassification Report:")

print(classification_report(
    y_test,
    y_pred,
    target_names=["Legitimate", "Fraud"],
    zero_division=0
))

print("\nConfusion Matrix:")

print(confusion_matrix(y_test, y_pred))

print("\nPrecision:", precision_score(
    y_test, y_pred, zero_division=0
))

print("Recall:", recall_score(
    y_test, y_pred, zero_division=0
))

print("F1 Score:", f1_score(
    y_test, y_pred, zero_division=0
))

print("PR-AUC:", average_precision_score(
    y_test, y_probability
))

print("ROC-AUC:", roc_auc_score(
    y_test, y_probability
))

print("\nFinal test evaluation completed!")
