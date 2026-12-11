from pathlib import Path

import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    average_precision_score
)

# 1. Paths
BASE_DIR = Path(__file__).resolve().parents[1]
PROCESSED_DIR = BASE_DIR / "dataset" / "processed"

# 2. Load training data only
print("Loading training data...")

X = pd.read_csv(PROCESSED_DIR / "X_train.csv.gz")
y = pd.read_csv(PROCESSED_DIR / "y_train.csv.gz").squeeze("columns")

# 3. Create training and validation sets
X_train, X_val, y_train, y_val = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("Training shape:", X_train.shape)
print("Validation shape:", X_val.shape)

# 4. Build model pipeline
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

# 5. Train on training subset
print("\nTraining Logistic Regression...")

model.fit(X_train, y_train)

# 6. Predict validation probabilities
y_probability = model.predict_proba(X_val)[:, 1]

print("\nValidation PR-AUC:",
      average_precision_score(y_val, y_probability))

# 7. Compare different thresholds
thresholds = [0.50, 0.70, 0.80, 0.90, 0.95, 0.99, 0.999]

results = []

for threshold in thresholds:
    y_pred = (y_probability >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_val, y_pred, labels=[0, 1]
    ).ravel()

    results.append({
        "threshold": threshold,
        "precision": precision_score(
            y_val, y_pred, zero_division=0
        ),
        "recall": recall_score(
            y_val, y_pred, zero_division=0
        ),
        "f1_score": f1_score(
            y_val, y_pred, zero_division=0
        ),
        "false_positives": fp,
        "false_negatives": fn,
        "true_positives": tp
    })

results_df = pd.DataFrame(results)

print("\n========== THRESHOLD COMPARISON ==========")
print(results_df.to_string(index=False))
