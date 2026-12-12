
import { useState } from "react";
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import { predictTransaction } from "../services/api";

const transactionTypes = [
  "CASH_IN",
  "CASH_OUT",
  "DEBIT",
  "PAYMENT",
  "TRANSFER",
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function FraudAnalyzer() {
  const [form, setForm] = useState({
    step: "120",
    amount: "",
    type: "TRANSFER",
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    const step = Number(form.step);
    const amount = Number(form.amount);

    if (!Number.isInteger(step) || step < 1) {
      setError("Simulation step must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Transaction amount must be greater than zero.");
      return;
    }

    setLoading(true);

    try {
      const prediction = await predictTransaction({
        step,
        amount,
        type: form.type,
      });

      setResult(prediction);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Prediction failed. Please check that the backend and ML model are running."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      step: "120",
      amount: "",
      type: "TRANSFER",
    });
    setResult(null);
    setError("");
  }

  const riskLevel = result?.risk_level?.toUpperCase();
  const isFraud = result?.is_fraud;

  return (
    <div className="analyzer-page">
      <div className="page-heading">
        <div>
          <h1>Fraud Analyzer</h1>
          <p>Analyze a transaction using the trained machine learning model.</p>
        </div>
      </div>

      <div className="analyzer-grid">
        <section className="dashboard-panel analyzer-form-panel">
          <div className="analyzer-panel-heading">
            <div className="analyzer-heading-icon">
              <Search size={21} />
            </div>
            <div>
              <h3>Transaction Details</h3>
              <p>Enter the transaction information below.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="analyzer-form">
            <div className="form-group">
              <label htmlFor="step">Simulation Step</label>
              <input
                id="step"
                name="step"
                type="number"
                min="1"
                step="1"
                value={form.step}
                onChange={handleChange}
                placeholder="Example: 120"
                required
              />
              <small>Positive integer representing the PaySim simulation step.</small>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Transaction Amount (₹)</label>
              <input
                id="amount"
                name="amount"
                type="number"
                min="0.01"
                step="any"
                value={form.amount}
                onChange={handleChange}
                placeholder="Enter transaction amount"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="type">Transaction Type</label>
              <select
                id="type"
                name="type"
                value={form.type}
                onChange={handleChange}
                required
              >
                {transactionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="analyzer-error">
                <AlertTriangle size={17} />
                <span>{error}</span>
              </div>
            )}

            <div className="analyzer-actions">
              <button
                type="submit"
                className="analyze-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="spinning" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Analyze Transaction
                  </>
                )}
              </button>

              <button
                type="button"
                className="reset-button"
                onClick={resetForm}
                disabled={loading}
              >
                <RotateCcw size={17} />
                Reset
              </button>
            </div>
          </form>
        </section>

        <section className="dashboard-panel result-panel">
          <div className="result-heading">
            <h3>Prediction Result</h3>
            <p>Machine learning analysis output</p>
          </div>

          {!result ? (
            <div className="result-empty">
              <div className="result-empty-icon">
                <ShieldCheck size={38} />
              </div>
              <h4>Waiting for Analysis</h4>
              <p>
                Enter transaction details and click Analyze Transaction to
                view the prediction.
              </p>
            </div>
          ) : (
            <div className="prediction-result">
              <div
                className={`prediction-status ${
                  isFraud ? "fraud-result" : "safe-result"
                }`}
              >
                {isFraud ? (
                  <ShieldAlert size={32} />
                ) : (
                  <ShieldCheck size={32} />
                )}

                <div>
                  <span>Model Decision</span>
                  <h2>{isFraud ? "Potential Fraud" : "Legitimate Transaction"}</h2>
                </div>
              </div>

              <div className="probability-card">
                <span>Fraud Probability</span>
                <h2>
                  {(Number(result.fraud_probability) * 100).toFixed(2)}%
                </h2>
                <div className="probability-track">
                  <div
                    className={`probability-fill ${
                      isFraud ? "fraud-fill" : "safe-fill"
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(result.fraud_probability) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="result-details">
                <div>
                  <span>Risk Level</span>
                  <strong className={`risk-badge ${riskLevel?.toLowerCase()}`}>
                    {riskLevel || "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Transaction Amount</span>
                  <strong>{formatCurrency(Number(form.amount))}</strong>
                </div>

                <div>
                  <span>Transaction Type</span>
                  <strong>{form.type}</strong>
                </div>

                <div>
                  <span>Model</span>
                  <strong>{result.model_name || "Random Forest"}</strong>
                </div>

                <div>
                  <span>Decision Threshold</span>
                  <strong>
                    {(Number(result.threshold ?? 0.7) * 100).toFixed(0)}%
                  </strong>
                </div>
              </div>

              <div className="result-note">
                <AlertTriangle size={16} />
                <p>
                  This is an ML-based prediction from simulated transaction
                  data. It is not a confirmed real-world fraud determination.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
