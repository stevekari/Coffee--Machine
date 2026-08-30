const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined"
    ? window.location.port === "5173" || window.location.port === "3000"
      ? "http://localhost:8080/api"
      : "/api"
    : "/api");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function loginUser(credentials) {
  return request("/auth/login", jsonOptions("POST", credentials));
}

export function registerUser(user) {
  return request("/auth/register", jsonOptions("POST", user));
}

export function getUserBudgets(userId) {
  return request(`/budget/user/${userId}`);
}

export function createBudget(budget) {
  return request("/budget", jsonOptions("POST", budget));
}

export function createOrUpdateBudget(budget) {
  return request("/budget/create-or-update", jsonOptions("POST", budget));
}

export function updateBudget(budgetId, budget) {
  return request(`/budget/${budgetId}`, jsonOptions("PUT", budget));
}

export function getBudgetSummary(budgetId) {
  return request(`/budget/${budgetId}/summary`);
}

export function getUserTransactions(userId) {
  return request(`/transactions/user/${userId}`);
}

export function createTransaction(transaction) {
  return request("/transactions", jsonOptions("POST", transaction));
}

export function deleteTransaction(transactionId) {
  return request(`/transactions/${transactionId}`, { method: "DELETE" });
}

export function updateTransaction(transactionId, changes) {
  return request(`/transactions/${transactionId}`, jsonOptions("PUT", changes));
}

