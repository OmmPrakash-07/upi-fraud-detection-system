
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
} from "lucide-react";
import { getTransactions } from "../services/api";

const PAGE_SIZE = 10;

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  async function loadTransactions() {
    setLoading(true);
    setError("");

    try {
      // Load up to 100 records for local search, filtering and pagination.
      const data = await getTransactions(0, 100);
      setTransactions(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load transactions. Check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !searchValue ||
        String(transaction.id).includes(searchValue) ||
        (transaction.transaction_type || "")
          .toLowerCase()
          .includes(searchValue);

      const matchesRisk =
        riskFilter === "ALL" ||
        (transaction.risk_level || "").toUpperCase() === riskFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "FRAUD"
          ? transaction.is_fraud === true
          : transaction.is_fraud === false);

      return matchesSearch && matchesRisk && matchesStatus;
    });
  }, [transactions, search, riskFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * PAGE_SIZE;

  const visibleTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function handleRiskChange(value) {
    setRiskFilter(value);
    setCurrentPage(1);
  }

  function handleStatusChange(value) {
    setStatusFilter(value);
    setCurrentPage(1);
  }

  return (
    <div className="transactions-page">
      <div className="page-heading">
        <div>
          <h1>Transactions</h1>
          <p>View and manage recorded transaction history.</p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={loadTransactions}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="dashboard-panel transactions-page-panel">
        <div className="transactions-toolbar">
          <div className="transactions-search">
            <Search size={18} />
            <input
              type="text"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search by ID or transaction type..."
            />
          </div>

          <select
            value={riskFilter}
            onChange={(event) => handleRiskChange(event.target.value)}
            aria-label="Filter by risk level"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="LOW">Low Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="HIGH">High Risk</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            aria-label="Filter by transaction status"
          >
            <option value="ALL">All Statuses</option>
            <option value="FRAUD">Fraud</option>
            <option value="LEGITIMATE">Legitimate</option>
          </select>
        </div>

        <div className="transactions-summary">
          <div>
            <ReceiptText size={17} />
            <span>
              {filteredTransactions.length} matching transactions
            </span>
          </div>

          <span>
            {transactions.length} records loaded from backend
          </span>
        </div>

        {error && (
          <div className="transactions-error">
            {error}
            <button type="button" onClick={loadTransactions}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="transactions-empty">Loading transactions...</div>
        ) : !error && visibleTransactions.length === 0 ? (
          <div className="transactions-empty">
            <ReceiptText size={32} />
            <h3>No transactions found</h3>
            <p>Try changing your search or filter criteria.</p>
          </div>
        ) : !error ? (
          <>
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
                    <th>Model</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>#{transaction.id}</td>
                      <td>{transaction.transaction_type}</td>
                      <td>{formatCurrency(transaction.amount)}</td>
                      <td>
                        {(
                          Number(transaction.fraud_probability) * 100
                        ).toFixed(2)}%
                      </td>
                      <td>
                        <span
                          className={`risk-badge ${
                            (transaction.risk_level || "").toLowerCase()
                          }`}
                        >
                          {transaction.risk_level || "N/A"}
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
                      <td>{transaction.model_name || "—"}</td>
                      <td>{formatDate(transaction.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="transactions-pagination">
              <span>
                Showing {startIndex + 1}–
                {Math.min(startIndex + PAGE_SIZE, filteredTransactions.length)}{" "}
                of {filteredTransactions.length}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span>
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={safePage === totalPages}
                  aria-label="Next page"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
