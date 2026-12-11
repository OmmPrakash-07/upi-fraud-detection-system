# UPI Fraud Detection System

### Real-Time Transaction Fraud Detection Using Machine Learning

<p align="center">
  <strong>An ML-powered fraud detection prototype for identifying potentially fraudulent digital payment transactions.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Scikit--Learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white" alt="Scikit-learn"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite"/>
</p>

---

## 📌 Overview

The **UPI Fraud Detection System** is a machine learning-based application designed to analyze digital payment transactions and identify potentially fraudulent activities.

The system uses transaction attributes such as transaction amount, transaction type, and transaction step to estimate the probability of fraud.

A trained Random Forest classifier generates a fraud probability score and classifies transactions into risk categories. The backend is developed using FastAPI, while SQLite stores transaction records and prediction results.

The project uses the PaySim synthetic mobile-money transaction dataset to develop and evaluate its machine learning models.

## 🎯 Objectives

- Detect potentially fraudulent digital payment transactions.
- Apply machine learning algorithms to transaction data.
- Estimate the probability of fraudulent activity.
- Classify transactions into LOW, MEDIUM, and HIGH risk categories.
- Store transaction details and prediction history.
- Provide dashboard statistics for transaction monitoring.
- Develop a modular full-stack fraud detection application.

## ✨ Key Features

### Machine Learning
- Exploratory Data Analysis (EDA).
- Data cleaning and preprocessing.
- One-hot encoding of transaction types.
- Handling highly imbalanced transaction data.
- Logistic Regression, Random Forest, and XGBoost model training.
- Model evaluation using Precision, Recall, F1-score, PR-AUC, and ROC-AUC.
- Threshold-based fraud classification.

### Backend
- RESTful APIs using FastAPI.
- Random Forest model integration.
- Input validation using Pydantic.
- Automatic prediction storage.
- SQLite database integration.
- Transaction history and transaction details APIs.
- Dashboard statistics API.
- Interactive Swagger API documentation.

### Frontend — Development Roadmap
- React-based dashboard.
- Transaction fraud analysis interface.
- Transaction history.
- Fraud analytics and visualizations.
- Responsive user interface.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python, JavaScript |
| Frontend | React.js, Vite |
| Backend | FastAPI |
| Machine Learning | Scikit-learn, XGBoost |
| Data Processing | Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn |
| Database | SQLite, SQLAlchemy |
| Data Validation | Pydantic |
| Model Serialization | Joblib |
| API Testing | Swagger UI, Postman |
| Version Control | Git, GitHub |

## 🧠 Machine Learning Approach

Three machine learning algorithms were trained and evaluated:

1. Logistic Regression
2. Random Forest
3. XGBoost

### Dataset Information

**Dataset:** PaySim Synthetic Mobile Money Transaction Dataset

**Original dataset size:** 6,362,620 records

**Number of features:** 11

**Fraud distribution:**

| Transaction Class | Records |
|---|---:|
| Legitimate | 6,354,407 |
| Fraudulent | 8,213 |
| Total | 6,362,620 |

Fraudulent transactions represent approximately 0.129% of the dataset, making this a highly imbalanced classification problem.

### Selected Features

The initial model uses seven input features:

- `step`
- `amount`
- `type_CASH_IN`
- `type_CASH_OUT`
- `type_DEBIT`
- `type_PAYMENT`
- `type_TRANSFER`

The target variable is `isFraud`.

Raw transaction identifiers and selected post-transaction fields were excluded from the initial feature set to reduce leakage risks.

### Data Preprocessing

- Selected relevant transaction features.
- Applied one-hot encoding to transaction types.
- Used stratified train-test splitting.
- Training data: 80%
- Testing data: 20%
- Preserved the original fraud-class distribution.

**Training dataset:** 5,090,096 records

**Testing dataset:** 1,272,524 records

### Model Evaluation

The following results were obtained on the held-out test dataset using validation-selected classification thresholds.

| Model | Threshold | Precision | Recall | F1-Score | PR-AUC | ROC-AUC |
|---|---:|---:|---:|---:|---:|---:|
| Random Forest | 0.70 | 63.42% | 22.58% | 33.30% | 0.2836 | 0.9224 |
| XGBoost | 0.90 | 8.88% | 52.22% | 15.18% | 0.2572 | 0.9598 |
| Logistic Regression | 0.99 | 5.33% | 10.23% | 7.00% | 0.0207 | 0.9194 |

**Selected model: Random Forest**

Random Forest achieved the highest F1-score and PR-AUC among the evaluated models at the selected thresholds. It also produced fewer false positives than the other two models.

The current prediction API uses a classification threshold of `0.70`.

**Note:** Random Forest was trained on a stratified 500,000-record sample, XGBoost on a 500,000-record sample, and Logistic Regression on the full training dataset. Therefore, this comparison is useful for model selection but is not a fully controlled benchmark.

## 🏗️ System Architecture

```text
                 User
                  |
                  v
          React Frontend
                  |
                  v
             FastAPI
                  |
          +-------+-------+
          |               |
          v               v
    Prediction API   Dashboard API
          |
          v
    Random Forest Model
          |
          v
    Fraud Probability
          |
          v
    Risk Classification
          |
          v
      SQLite Database
          |
          v
    Transaction History
```

## 📂 Project Structure

```text
upi-fraud-detection-system/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── connection.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── transaction.py
│   │   │
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── prediction.py
│   │   │   ├── transactions.py
│   │   │   └── dashboard.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── transaction.py
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── model_service.py
│   │   │   └── prediction_service.py
│   │   │
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   └── React application
│
├── ml/
│   ├── dataset/
│   │   ├── raw/
│   │   └── processed/
│   │
│   ├── notebooks/
│   │   └── 01_eda.ipynb
│   │
│   ├── saved_models/
│   │
│   └── src/
│       ├── preprocessing.py
│       ├── train.py
│       ├── train_random_forest.py
│       ├── train_xgboost.py
│       ├── evaluate_threshold.py
│       ├── evaluate_rf_threshold.py
│       ├── evaluate_xgb_threshold.py
│       ├── final_evaluation.py
│       └── compare_final_models.py
│
├── docs/
│   ├── api_documentation/
│   │   └── backend_api.md
│   └── project_report/
│       └── model_comparison.md
│
├── .gitignore
├── README.md
└── requirements.txt
```

*The structure above shows the principal project files; some generated datasets, model artifacts, and local database files are excluded from Git.*

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Python 3.11 or later
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/OmmPrakash-07/upi-fraud-detection-system.git

cd upi-fraud-detection-system
```

### 2. Create and activate Python virtual environment

Windows PowerShell:

```powershell
python -m venv venv

.\venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

```powershell
pip install -r backend/requirements.txt
```

### 4. Prepare the dataset

Download the PaySim synthetic mobile-money transaction dataset and place the original CSV inside:

```text
ml/dataset/raw/
```

The preprocessing script expects:

```text
PS_20174392719_1491204439457_log.csv
```

### 5. Run data preprocessing

From the project root:

```powershell
python ml/src/preprocessing.py
```

### 6. Train the Random Forest model

```powershell
python ml/src/train_random_forest.py
```

Ensure the trained model is available at:

```text
ml/saved_models/random_forest_model.joblib
```

The backend expects this model file to exist before the first prediction request.

### 7. Start FastAPI backend

From the project root:

```powershell
uvicorn app.main:app --reload --app-dir backend
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

### 8. Start React frontend

Open a separate terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## 🔌 API Endpoints

Base URL:

```text
http://127.0.0.1:8000
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Health check |
| GET | `/model/status` | Model loading status |
| POST | `/api/v1/predict` | Predict transaction fraud |
| GET | `/api/v1/transactions/` | Retrieve transaction history |
| GET | `/api/v1/transactions/{transaction_id}` | Retrieve transaction details |
| GET | `/api/v1/dashboard/stats` | Retrieve dashboard statistics |

### Example: Fraud Prediction

**Request**

```http
POST /api/v1/predict
```

```json
{
  "step": 120,
  "amount": 7500,
  "type": "TRANSFER"
}
```

**Example response**

```json
{
  "is_fraud": false,
  "fraud_probability": 0.274755,
  "risk_level": "LOW",
  "model_name": "Random Forest",
  "threshold": 0.7
}
```

### Risk Classification

| Probability | Risk Level |
|---|---|
| Below 30% | LOW |
| 30% to below 70% | MEDIUM |
| 70% or above | HIGH |

The fraud classification is based on the 70% threshold. Risk levels are application-defined categories.

## 🧪 Testing

The backend APIs have been tested using FastAPI Swagger UI.

Verified functionality includes:

- Successful transaction prediction.
- Invalid transaction type validation.
- Negative amount validation.
- Model loading and status verification.
- Saving predictions to SQLite.
- Retrieving transaction history.
- Retrieving individual transaction details.
- Handling non-existent transaction IDs.
- Calculating dashboard statistics.

## 🔐 Data and Security Considerations

- Dataset files and trained model artifacts are excluded from Git.
- Local SQLite database files are excluded from Git.
- Input validation is handled through Pydantic.
- CORS is configured for the local React development server.
- No real banking credentials, UPI PINs, or OTPs are collected.

## 🚀 Future Enhancements

- Complete React dashboard and frontend integration.
- PostgreSQL database migration.
- Advanced fraud analytics and visualizations.
- SHAP-based model explainability.
- Improved model performance and threshold calibration.
- Authentication and role-based access control.
- Real-time transaction monitoring.
- Cloud deployment using suitable hosting services.
- Automated model retraining and monitoring.

## ⚠️ Limitations and Disclaimer

This project is an academic prototype built using the PaySim synthetic mobile-money dataset.

PaySim does not represent actual UPI banking transaction records. Consequently:

- Predictions are based on synthetic transaction patterns.
- The model has not been validated on real UPI transaction data.
- Fraud probability scores are model estimates, not guaranteed real-world probabilities.
- The current system is not integrated with any bank, UPI application, or payment gateway.
- It is not intended for production financial decision-making.

## 👨‍💻 Developer

**Omm Prakash Parida**

B.Tech Student | Full Stack Developer | Machine Learning Enthusiast

GitHub: [OmmPrakash-07](https://github.com/OmmPrakash-07)

Project Repository: [UPI Fraud Detection System](https://github.com/OmmPrakash-07/upi-fraud-detection-system)

---

<p align="center">
  <strong>Built as a Final Year B.Tech Major Project</strong>
  <br/>
  Machine Learning • Fraud Detection • Full Stack Development
</p>
