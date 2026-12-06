const handle = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data.error ||
      (Array.isArray(data.errors) && data.errors.join(", ")) ||
      data.message ||
      "Something went wrong";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
};

const jsonHeaders = { "Content-Type": "application/json" };
const send = (url, method, body) =>
  fetch(url, { method, headers: jsonHeaders, body: body ? JSON.stringify(body) : undefined }).then(handle);

export const fetchDashboard = () => fetch("/api/collector/dashboard").then(handle);

// ---- buildings & customers ----
export const createBuilding = ({ name, area, units }) =>
  send("/api/collector/buildings", "POST", { name, area, units });
export const updateBuilding = (id, { name, area, units }) =>
  send(`/api/collector/buildings/${id}`, "PATCH", { name, area, units });
export const deleteBuilding = (id) => send(`/api/collector/buildings/${id}`, "DELETE");

export const createCustomer = ({ name, phone, unit, buildingId }) =>
  send("/api/collector/customers", "POST", { name, phone, unit, collector_building_id: buildingId });
export const updateCustomer = (id, { name, phone, unit, buildingId }) =>
  send(`/api/collector/customers/${id}`, "PATCH", { name, phone, unit, collector_building_id: buildingId });
export const deleteCustomer = (id) => send(`/api/collector/customers/${id}`, "DELETE");

// cash received by the collector (paybill payments are recorded automatically by the server)
export const recordCashPayment = (customerId, amount) =>
  send(`/api/collector/customers/${customerId}/pay`, "POST", { amount });

export const requestWithdrawal = ({ amount, password }) =>
  send("/api/collector/withdrawals", "POST", { amount, password });

// ---- statistics ----
export const fetchStats = (year) =>
  fetch(`/api/collector/stats${year ? `?year=${year}` : ""}`).then(handle);

// ---- reports ----
const reportParams = ({ period, month, year, kind }) => {
  const q = new URLSearchParams({ period });
  if (period === "month") q.set("month", month);
  else q.set("year", year);
  if (kind) q.set("kind", kind);
  return q.toString();
};
export const fetchReport = (opts) => fetch(`/api/collector/reports?${reportParams(opts)}`).then(handle);
export const reportCsvUrl = (opts) => `/api/collector/reports.csv?${reportParams(opts)}`;

// ---- invoices ----
export const fetchInvoices = (month) => fetch(`/api/collector/invoices?month=${month}`).then(handle);
export const createInvoice = ({ customerId, month, packs = 1 }) =>
  send("/api/collector/invoices", "POST", { customer_id: customerId, month, packs });
export const createBulkInvoices = ({ month, packs = 1 }) =>
  send("/api/collector/invoices/bulk", "POST", { month, packs });
export const deleteInvoice = (id) => send(`/api/collector/invoices/${id}`, "DELETE");