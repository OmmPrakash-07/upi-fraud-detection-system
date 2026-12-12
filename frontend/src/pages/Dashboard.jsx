
import { useEffect, useState } from "react";
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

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
} from "recharts";

import { getDashboardStats, getTransactions } from "../services/api";

const RISK_COLORS = {
  LOW: "#16a34a",
  MEDIUM: "#f59e0b",
  HIGH: "#dc2626",
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card-info">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
      <div className={`stat-icon ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [statsData, transactionData] = await Promise.all([
          getDashboardStats(),
          getTransactions(0, 50),
        ]);

        if (active) {
          setStats(statsData);
          setTransactions(transactionData);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load dashboard data. Check the backend connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  // Group transactions by simulation step.
  const activityMap = {};

  transactions.forEach((transaction) => {
    const step = transaction.step;
    activityMap[step] = (activityMap[step] || 0) + 1;
  });

  const activityData = Object.entries(activityMap)
    .map(([step, count]) => ({
      step: `Step ${step}`,
      transactions: count,
    }))
    .sort((a, b) => Number(a.step.split(" ")[1]) - Number(b.step.split(" ")[1]));

  // Calculate risk distribution from fetched transaction records.
  const riskCounts = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
  };

  transactions.forEach((transaction) => {
    const risk = transaction.risk_level?.toUpperCase();

    if (Object.hasOwn(riskCounts, risk)) {
      riskCounts[risk] += 1;
    }
  });

  const riskData = Object.entries(riskCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Monitor your transaction fraud detection system.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <StatCard
          title="Total Transactions"
          value={stats.total_transactions}
          icon={Activity}
          color="blue"
        />

        <StatCard
          title="Fraud Detected"
          value={stats.fraud_transactions}
          icon={ShieldAlert}
          color="red"
        />

        <StatCard
          title="Legitimate Transactions"
          value={stats.legitimate_transactions}
          icon={ShieldCheck}
          color="green"
        />

        <StatCard
          title="Fraud Percentage"
          value={`${stats.fraud_percentage}%`}
          icon={TrendingUp}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Transaction Activity</h3>
              <p>Transactions grouped by simulation step</p>
            </div>
          </div>

          {activityData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="step" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="transactions"
                    name="Transactions"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">No transaction activity available.</div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Risk Distribution</h3>
              <p>Risk levels in fetched transactions</p>
            </div>
          </div>

          {transactions.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {riskData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={RISK_COLORS[entry.name]}
                      />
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

      {/* Recent Transactions */}
      <section className="dashboard-panel transactions-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Transactions</h3>
            <p>Latest transactions processed by the system</p>
          </div>
          <span className="record-count">
            {transactions.length} records
          </span>
        </div>

        {transactions.length > 0 ? (
          <div className="table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Transaction Type</th>
                  <th>Amount</th>
                  <th>Fraud Probability</th>
                  <th>Risk Level</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>#{transaction.id}</td>
                    <td>{transaction.transaction_type}</td>
                    <td>{formatCurrency(transaction.amount)}</td>
                    <td>
                      {(transaction.fraud_probability * 100).toFixed(2)}%
                    </td>
                    <td>
                      <span
                        className={`risk-badge ${transaction.risk_level.toLowerCase()}`}
                      >
                        {transaction.risk_level}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          transaction.is_fraud ? "fraud" : "legitimate"
                        }`}
                      >
                        {transaction.is_fraud ? "Fraud" : "Legitimate"}
                      </span>
                    </td>
                    <td>{formatDate(transaction.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">No transactions found.</div>
        )}
      </section>
    </div>
  );
}
