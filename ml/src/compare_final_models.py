
from pathlib import Path

import joblib
import pandas as pd

from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    average_precision_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)

# ---------------------------------------
# 1. Project paths
# ---------------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]

PROCESSED_DIR = BASE_DIR / "dataset" / "processed"
MODEL_DIR = BASE_DIR / "saved_models"

# ---------------------------------------
# 2. Load untouched test dataset
# ---------------------------------------

print("Loading final test dataset...")

X_test = pd.read_csv(PROCESSED_DIR / "X_test.csv.gz")

y_test = pd.read_csv(
    PROCESSED_DIR / "y_test.csv.gz"
).squeeze("columns")

print("Test dataset shape:", X_test.shape)

# ---------------------------------------
# 3. Define models and thresholds
# ---------------------------------------

models = {
    "Logistic Regression": {
        "path": MODEL_DIR / "logistic_regression_model.joblib",
        "threshold": 0.99
    },
    "Random Forest": {
        "path": MODEL_DIR / "random_forest_model.joblib",
        "threshold": 0.70
    },
    "XGBoost": {
        "path": MODEL_DIR / "xgboost_model.joblib",
        "threshold": 0.90
    }
}

results = []

# ---------------------------------------
# 4. Evaluate each model
# ---------------------------------------

for model_name, config in models.items():

    print("\n" + "=" * 55)
    print(f"EVALUATING: {model_name}")
    print("=" * 55)

    print("Loading model...")

    model = joblib.load(config["path"])

    threshold = config["threshold"]

    print("Threshold:", threshold)

    # Generate probabilities
    y_probability = model.predict_proba(X_test)[:, 1]

    # Apply selected threshold
    y_pred = (y_probability >= threshold).astype(int)

    # Calculate metrics
    precision = precision_score(
        y_test, y_pred, zero_division=0
    )

    recall = recall_score(
        y_test, y_pred, zero_division=0
    )

    f1 = f1_score(
        y_test, y_pred, zero_division=0
    )

    pr_auc = average_precision_score(
        y_test, y_probability
    )

    roc_auc = roc_auc_score(
        y_test, y_probability
    )

    tn, fp, fn, tp = confusion_matrix(
        y_test, y_pred, labels=[0, 1]
    ).ravel()

    print("\nClassification Report:")
    print(classification_report(
        y_test,
        y_pred,
        target_names=["Legitimate", "Fraud"],
        zero_division=0
    ))

    print("Confusion Matrix:")
    print([[tn, fp], [fn, tp]])

    print("\nPrecision:", precision)
    print("Recall:", recall)
    print("F1 Score:", f1)
    print("PR-AUC:", pr_auc)
    print("ROC-AUC:", roc_auc)

    results.append({
        "Model": model_name,
        "Threshold": threshold,
        "Precision": precision,
        "Recall": recall,
        "F1 Score": f1,
        "PR-AUC": pr_auc,
        "ROC-AUC": roc_auc,
        "True Positives": tp,
        "False Positives": fp,
        "False Negatives": fn,
        "True Negatives": tn
    })

# ---------------------------------------
# 5. Final comparison table
# ---------------------------------------

results_df = pd.DataFrame(results)

results_df = results_df.sort_values(
    by="PR-AUC",
    ascending=False
)

print("\n" + "=" * 65)
print("FINAL MACHINE LEARNING MODEL COMPARISON")
print("=" * 65)

print(results_df.to_string(index=False))

# ---------------------------------------
# 6. Save comparison results
# ---------------------------------------

output_path = MODEL_DIR / "model_comparison.csv"

results_df.to_csv(output_path, index=False)

print("\nComparison report saved successfully!")
print("File:", output_path)

print("\nFinal evaluation completed!")
