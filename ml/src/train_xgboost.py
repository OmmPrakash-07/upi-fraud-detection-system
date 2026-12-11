
from pathlib import Path
import time

import joblib
import pandas as pd
import xgboost as xgb

from sklearn.model_selection import train_test_split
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
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

# ---------------------------------------
# 2. Load training dataset
# ---------------------------------------

print("Loading training dataset...")

X = pd.read_csv(PROCESSED_DIR / "X_train.csv.gz")
y = pd.read_csv(PROCESSED_DIR / "y_train.csv.gz").squeeze("columns")

print("Dataset shape:", X.shape)

# ---------------------------------------
# 3. Create stratified samples
# ---------------------------------------

print("\nCreating training and validation samples...")

X_train, X_val, y_train, y_val = train_test_split(
    X,
    y,
    train_size=500_000,
    test_size=500_000,
    random_state=42,
    stratify=y
)

print("Training shape:", X_train.shape)
print("Validation shape:", X_val.shape)

# ---------------------------------------
# 4. Calculate class imbalance weight
# ---------------------------------------

negative_count = (y_train == 0).sum()
positive_count = (y_train == 1).sum()

scale_pos_weight = negative_count / positive_count

print("\nNegative samples:", negative_count)
print("Positive samples:", positive_count)
print("Scale positive weight:", scale_pos_weight)

# ---------------------------------------
# 5. Initialize XGBoost
# ---------------------------------------

model = xgb.XGBClassifier(
    n_estimators=300,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    scale_pos_weight=scale_pos_weight,
    objective="binary:logistic",
    eval_metric="aucpr",
    tree_method="hist",
    random_state=42,
    n_jobs=4
)

# ---------------------------------------
# 6. Train model
# ---------------------------------------

print("\nTraining XGBoost model...")

start_time = time.time()

model.fit(X_train, y_train)

training_time = time.time() - start_time

print(f"Training completed in {training_time:.2f} seconds")

# ---------------------------------------
# 7. Generate predictions
# ---------------------------------------

print("\nGenerating validation predictions...")

y_pred = model.predict(X_val)
y_probability = model.predict_proba(X_val)[:, 1]

# ---------------------------------------
# 8. Evaluate model
# ---------------------------------------

print("\n========== XGBOOST EVALUATION ==========")

print("\nClassification Report:")

print(classification_report(
    y_val,
    y_pred,
    target_names=["Legitimate", "Fraud"],
    zero_division=0
))

print("\nConfusion Matrix:")
print(confusion_matrix(y_val, y_pred))

print("\nPrecision:", precision_score(y_val, y_pred, zero_division=0))
print("Recall:", recall_score(y_val, y_pred, zero_division=0))
print("F1 Score:", f1_score(y_val, y_pred, zero_division=0))

print("PR-AUC:", average_precision_score(y_val, y_probability))
print("ROC-AUC:", roc_auc_score(y_val, y_probability))

print(f"\nTraining Time: {training_time:.2f} seconds")

# ---------------------------------------
# 9. Save trained model
# ---------------------------------------

model_path = MODEL_DIR / "xgboost_model.joblib"

joblib.dump(model, model_path, compress=3)

print("\nXGBoost model saved successfully!")
print("Model path:", model_path)
