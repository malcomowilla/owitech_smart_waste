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

// ---- forgot password (public, no login) ----
// identifier is the account's email
export const forgotPassword = (identifier) =>
  send("/api/collector/password/forgot", "POST", { identifier });
export const resetPassword = ({ identifier, code, password }) =>
  send("/api/collector/password/reset", "POST", { identifier, code, password });

// ---- profile (signed in) ----
export const fetchProfile = () => fetch("/api/collector/profile").then(handle);
export const updateProfile = ({ username, currentPassword }) =>
  send("/api/collector/profile", "PATCH", { username, current_password: currentPassword });
export const changePassword = ({ currentPassword, password, confirmation }) =>
  send("/api/collector/profile/password", "POST", {
    current_password: currentPassword, password, password_confirmation: confirmation,
  });

// ---- buildings & customers ----
export const createBuilding = ({ name, area, units }) =>
  send("/api/collector/buildings", "POST", { name, area, units });
export const updateBuilding = (id, { name, area, units }) =>
  send(`/api/collector/buildings/${id}`, "PATCH", { name, area, units });
export const deleteBuilding = (id) => send(`/api/collector/buildings/${id}`, "DELETE");

// monthlyFee is optional: blank means "use the company default (KSh 200)"
export const createCustomer = ({ name, phone, unit, buildingId, monthlyFee }) =>
  send("/api/collector/customers", "POST", {
    name, phone, unit, collector_building_id: buildingId, monthly_fee: monthlyFee || null,
  });
export const updateCustomer = (id, { name, phone, unit, buildingId, monthlyFee }) =>
  send(`/api/collector/customers/${id}`, "PATCH", {
    name, phone, unit, collector_building_id: buildingId, monthly_fee: monthlyFee || null,
  });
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

// ---- invoices (flat monthly fee, no packs) ----
export const fetchInvoices = (month) => fetch(`/api/collector/invoices?month=${month}`).then(handle);
export const createInvoice = ({ customerId, month }) =>
  send("/api/collector/invoices", "POST", { customer_id: customerId, month });
export const createBulkInvoices = ({ month }) =>
  send("/api/collector/invoices/bulk", "POST", { month });
export const deleteInvoice = (id) => send(`/api/collector/invoices/${id}`, "DELETE");

// ---- bag inventory ----
export const fetchBags = () => fetch("/api/collector/bags").then(handle);
export const addBagMovement = ({ kind, quantity, customerId, note }) =>
  send("/api/collector/bags", "POST", {
    kind, quantity, customer_id: customerId || null, note: note || null,
  });

// ---- collection schedule ----
export const fetchSchedules = () => fetch("/api/collector/schedules").then(handle);
export const saveSchedule = (buildingId, body) =>
  send(`/api/collector/schedules/${buildingId}`, "PUT", body);
export const markPickup = (body) => send("/api/collector/pickups", "POST", body);

// ---- accounting ----
const accountingParams = ({ period, month, year, basis, kind }) => {
  const q = new URLSearchParams({ period, basis });
  if (period === "month") q.set("month", month);
  else q.set("year", year);
  if (kind) q.set("kind", kind);
  return q.toString();
};
export const fetchAccounting = (opts) => fetch(`/api/collector/accounting?${accountingParams(opts)}`).then(handle);
export const accountingExportUrl = (opts) => `/api/collector/accounting/export?${accountingParams(opts)}`;

export const fetchEntries = () => fetch("/api/collector/entries").then(handle);
export const addEntry = ({ kind, category, amount, date, description }) =>
  send("/api/collector/entries", "POST", {
    kind, category: kind === "expense" ? category : null, amount, entry_date: date, description,
  });
export const deleteEntry = (id) => send(`/api/collector/entries/${id}`, "DELETE");



// ---- market (buyers who want collectors' waste) ----
export const fetchMarket = ({ material, area } = {}) => {
  const q = new URLSearchParams();
  if (material) q.set("material", material);
  if (area) q.set("area", area);
  return fetch(`/api/collector/market?${q}`).then(handle);
};
export const trackMarket = (id, kind) =>
  send(`/api/collector/market/${id}/track`, "POST", { kind });