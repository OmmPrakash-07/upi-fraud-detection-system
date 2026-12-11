
# Machine Learning Model Comparison Report

## 1. Overview

Three classification algorithms were implemented and evaluated for the UPI-inspired fraud detection prototype.

- Logistic Regression
- Random Forest
- XGBoost

The models were evaluated using the PaySim synthetic mobile money dataset.

## 2. Dataset

- Total transactions: 6,362,620
- Fraud transactions: 8,213
- Legitimate transactions: 6,354,407
- Training records: 5,090,096
- Testing records: 1,272,524
- Selected features: 7

## 3. Model Configuration

| Model | Training configuration |
|---|---|
| Logistic Regression | Full training dataset, class_weight=balanced, lbfgs |
| Random Forest | 500,000 samples, 100 estimators, max_depth=16 |
| XGBoost | 500,000 samples, 300 estimators, max_depth=6 |

Random Forest and XGBoost used stratified training and validation samples.

## 4. Final Test Results

| Metric | Logistic Regression | Random Forest | XGBoost |
|---|---:|---:|---:|
| Threshold | 0.99 | 0.70 | 0.90 |
| Precision | 0.0533 | 0.6342 | 0.0888 |
| Recall | 0.1023 | 0.2258 | 0.5222 |
| F1-score | 0.0700 | 0.3330 | 0.1518 |
| PR-AUC | 0.0207 | 0.2836 | 0.2572 |
| ROC-AUC | 0.9194 | 0.9224 | 0.9598 |

## 5. Random Forest Confusion Matrix

| Actual / Predicted | Legitimate | Fraud |
|---|---:|---:|
| Legitimate | 1,270,667 | 214 |
| Fraud | 1,272 | 371 |

## 6. XGBoost Confusion Matrix

| Actual / Predicted | Legitimate | Fraud |
|---|---:|---:|
| Legitimate | 1,262,081 | 8,800 |
| Fraud | 785 | 858 |

## 7. Selected Model

Random Forest was selected as the current preferred model based on:

- Highest Precision.
- Highest F1-score.
- Highest PR-AUC.
- Lower false-positive count at its selected threshold.

The selected decision threshold is 0.70.

XGBoost achieved higher Recall and ROC-AUC, making it an alternative when broader fraud detection is prioritized.

## 8. Limitations

- Random Forest and XGBoost were trained on 500,000 sampled records rather than the entire training dataset.
- Logistic Regression used the full training dataset.
- The selected thresholds were determined using validation data.
- The dataset is synthetic and does not represent actual UPI banking transactions.
- The selected model is an academic prototype, not a production-ready fraud prevention system.

## 9. Conclusion

Random Forest achieved the strongest Precision, F1-score, and PR-AUC among the evaluated models on the final test dataset.

Further improvements are required to increase fraud Recall while controlling false positives.
