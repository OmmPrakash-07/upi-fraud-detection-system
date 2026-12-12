
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export default api;

// Dashboard statistics
export const getDashboardStats = async () => {
  const response = await api.get("/api/v1/dashboard/stats");
  return response.data;
};

// Transaction history
export const getTransactions = async (skip = 0, limit = 50) => {
  const response = await api.get("/api/v1/transactions/", {
    params: { skip, limit },
  });
  return response.data;
};

// Individual transaction
export const getTransactionById = async (id) => {
  const response = await api.get(`/api/v1/transactions/${id}`);
  return response.data;
};

// Fraud prediction
export const predictTransaction = async (transaction) => {
  const response = await api.post("/api/v1/predict", transaction);
  return response.data;
};
