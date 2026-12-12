
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import { getDashboardStats, getTransactions } from "../services/api";

const COLORS = {
  LOW: "#16a34a",
  MEDIUM: "#f59e0b",
  HIGH: "#dc2626",
};

const TYPE_COLORS = {
  CASH_IN: "#2563eb",
  CASH_OUT: "#8b5cf6",
  TRANSFER: "#0891b2",
  PAYMENT: "#f59e0b",
  DEBIT: "#ec4899",
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      try {
        const [statsData, transactionData] = await Promise.all([
          getDashboardStats(),
          getTransactions(0, 100),
        ]);

        if (active) {
          setStats(statsData);
          setTransactions(
            Array.isArray(transactionData) ? transactionData : []
          );
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load analytics. Check the backend connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAnalytics();

    return () => {
      active = false;
    };
  }, []);

  const typeData = useMemo(() => {
    const counts = {};

    transactions.forEach((transaction) => {
      const type = transaction.transaction_type;
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(([name, count]) => ({
      name,
      transactions: count,
    }));
  }, [transactions]);

  const riskData = useMemo(() => {
    const counts = { LOW: 0, MEDIUM: 0, HIGH: 0 };

    transactions.forEach((transaction) => {
      const risk = transaction.risk_level?.toUpperCase();
      if (Object.hasOwn(counts, risk)) counts[risk] += 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  const probabilityData = useMemo(() => {
    return [...transactions]
      .reverse()
      .map((transaction) => ({
        id: `#${transaction.id}`,
        probability: Number(
          (Number(transaction.fraud_probability) * 100).toFixed(2)
        ),
      }));
  }, [transactions]);

  const fraudCount = transactions.filter(
    (transaction) => transaction.is_fraud
  ).length;

  const legitimateCount = transactions.length - fraudCount;

  const averageProbability =
    transactions.length > 0
      ? transactions.reduce(
          (sum, transaction) =>
            sum + Number(transaction.fraud_probability || 0),
          0
        ) /
        transactions.length *
        100
      : 0;

  if (loading) {
    return <div className="page-loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="analytics-page">
      <div className="page-heading">
        <div>
          <h1>Analytics</h1>
          <p>Explore transaction patterns and fraud risk insights.</p>
        </div>
        <span className="analytics-record-label">
          {transactions.length} records analyzed
        </span>
      </div>

      {/* Overview cards */}
      <div className="analytics-kpi-grid">
        <div className="analytics-kpi">
          <span>Total Transactions</span>
          <h2>{stats?.total_transactions ?? transactions.length}</h2>
          <small>Overall database count</small>
        </div>

        <div className="analytics-kpi">
          <span>Fraud Transactions</span>
          <h2 className="analytics-red">{stats?.fraud_transactions ?? 0}</h2>
          <small>Marked as fraud</small>
        </div>

        <div className="analytics-kpi">
          <span>Legitimate Transactions</span>
          <h2 className="analytics-green">
            {stats?.legitimate_transactions ?? 0}
          </h2>
          <small>Marked as legitimate</small>
        </div>

        <div className="analytics-kpi">
          <span>Average Fraud Probability</span>
          <h2>{averageProbability.toFixed(2)}%</h2>
          <small>Of loaded transaction records</small>
        </div>
      </div>

      {/* Transaction type and risk charts */}
      <div className="analytics-charts-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Transaction Type Analysis</h3>
              <p>Number of saved transactions by type</p>
            </div>
          </div>

          {typeData.length > 0 ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="transactions"
                    name="Transactions"
                    radius={[5, 5, 0, 0]}
                  >
                    {typeData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={TYPE_COLORS[entry.name] || "#64748b"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">No transaction type data.</div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Risk Distribution</h3>
              <p>Risk classification of loaded records</p>
            </div>
          </div>

          {transactions.length > 0 ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {riskData.map((entry) => (
                      <Cell key={entry.name} fill={COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">No risk data available.</div>
          )}
        </section>
      </div>

      {/* Fraud probability chart */}
      <section className="dashboard-panel analytics-probability-panel">
        <div className="panel-heading">
          <div>
            <h3>Fraud Probability Analysis</h3>
            <p>Predicted fraud probability for each loaded transaction</p>
          </div>
          <span className="threshold-label">Decision threshold: 70%</span>
        </div>

        {probabilityData.length > 0 ? (
          <div className="analytics-chart analytics-line-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={probabilityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="id" />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Fraud Probability"]}
                />
                <Line
                  type="monotone"
                  dataKey="probability"
                  name="Fraud Probability"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">No probability data available.</div>
        )}
      </section>

      {/* Analysis summary */}
      <section className="dashboard-panel analytics-summary">
        <div className="panel-heading">
          <div>
            <h3>Analysis Summary</h3>
            <p>Summary based on loaded database records</p>
          </div>
        </div>

        <div className="analytics-summary-grid">
          <div>
            <span>Fraud Records</span>
            <strong>{fraudCount}</strong>
          </div>

          <div>
            <span>Legitimate Records</span>
            <strong>{legitimateCount}</strong>
          </div>

          <div>
            <span>Average Fraud Probability</span>
            <strong>{averageProbability.toFixed(2)}%</strong>
          </div>

          <div>
            <span>Model</span>
            <strong>
              {transactions[0]?.model_name || "Not available"}
            </strong>
          </div>
        </div>

        <p className="analytics-disclaimer">
          Analytics are calculated from saved transaction predictions.
          They do not represent independent model validation or real-world
          banking fraud statistics.
        </p>
      </section>
    </div>
  );
}
