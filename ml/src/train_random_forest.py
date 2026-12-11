
from pathlib import Path
import time

import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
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

print("Original training data:", X.shape)

# ---------------------------------------
# 3. Create training and validation samples
# ---------------------------------------

print("\nCreating stratified samples...")

X_train, X_val, y_train, y_val = train_test_split(
    X,
    y,
    train_size=500_000,
    test_size=500_000,
    random_state=42,
    stratify=y
)

print("Model training samples:", X_train.shape)
print("Validation samples:", X_val.shape)

print("\nTraining fraud distribution:")
print(y_train.value_counts())

print("\nValidation fraud distribution:")
print(y_val.value_counts())

# ---------------------------------------
# 4. Initialize Random Forest
# ---------------------------------------

model = RandomForestClassifier(
    n_estimators=100,
    max_depth=16,
    min_samples_leaf=5,
    class_weight="balanced_subsample",
    random_state=42,
    n_jobs=-1
)

# ---------------------------------------
# 5. Train model
# ---------------------------------------

print("\nTraining Random Forest model...")

start_time = time.time()

model.fit(X_train, y_train)

training_time = time.time() - start_time

print(f"Training completed in {training_time:.2f} seconds")

# ---------------------------------------
# 6. Generate predictions
# ---------------------------------------

print("\nGenerating validation predictions...")

y_pred = model.predict(X_val)
y_probability = model.predict_proba(X_val)[:, 1]

# ---------------------------------------
# 7. Evaluate model
# ---------------------------------------

print("\n========== RANDOM FOREST EVALUATION ==========")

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
# 8. Save model
# ---------------------------------------

model_path = MODEL_DIR / "random_forest_model.joblib"

joblib.dump(model, model_path, compress=3)

print("\nRandom Forest model saved successfully!")
print("Model path:", model_path)
