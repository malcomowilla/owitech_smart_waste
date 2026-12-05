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








export const recordPayment = async (customerId) => {
  const response = await fetch(`/api/collector/customers/${customerId}/pay`, {
    method: "POST",
  });
  return handle(response);
};

export const withdrawAll = async () => {
  const response = await fetch("/api/collector/withdrawals", { method: "POST" });
  return handle(response);
};