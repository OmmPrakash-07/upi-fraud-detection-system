
from pathlib import Path
import time

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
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
# 2. Load processed datasets
# ---------------------------------------

print("Loading processed datasets...")

X_train = pd.read_csv(PROCESSED_DIR / "X_train.csv.gz")
X_test = pd.read_csv(PROCESSED_DIR / "X_test.csv.gz")

y_train = pd.read_csv(PROCESSED_DIR / "y_train.csv.gz").squeeze("columns")
y_test = pd.read_csv(PROCESSED_DIR / "y_test.csv.gz").squeeze("columns")

print("Training data:", X_train.shape)
print("Testing data:", X_test.shape)

# ---------------------------------------
# 3. Create Logistic Regression pipeline
# ---------------------------------------

preprocessor = ColumnTransformer(
    transformers=[
        ("scale", StandardScaler(), ["step", "amount"])
    ],
    remainder="passthrough"
)

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", LogisticRegression(
    solver="lbfgs",
    class_weight="balanced",
    max_iter=100,
    tol=1e-3,
    random_state=42
))
])

# ---------------------------------------
# 4. Train model
# ---------------------------------------

print("\nTraining Logistic Regression model...")

start_time = time.time()

model.fit(X_train, y_train)

training_time = time.time() - start_time

print(f"Training completed in {training_time:.2f} seconds")

# ---------------------------------------
# 5. Make predictions
# ---------------------------------------

print("\nGenerating predictions...")

y_pred = model.predict(X_test)
y_probability = model.predict_proba(X_test)[:, 1]

# ---------------------------------------
# 6. Evaluate model
# ---------------------------------------

print("\n========== MODEL EVALUATION ==========")

print("\nClassification Report:")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Legitimate", "Fraud"],
    zero_division=0
))

print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))

print("\nPrecision:", precision_score(y_test, y_pred, zero_division=0))
print("Recall:", recall_score(y_test, y_pred, zero_division=0))
print("F1 Score:", f1_score(y_test, y_pred, zero_division=0))

print("PR-AUC:", average_precision_score(y_test, y_probability))
print("ROC-AUC:", roc_auc_score(y_test, y_probability))

print(f"\nTraining Time: {training_time:.2f} seconds")

# ---------------------------------------
# 7. Save trained model
# ---------------------------------------

model_path = MODEL_DIR / "logistic_regression_model.joblib"

joblib.dump(model, model_path)

print("\nModel saved successfully!")
print("Model path:", model_path)
