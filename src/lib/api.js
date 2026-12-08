// Cliente da API de agendamento (pasta server/).
// Em desenvolvimento o Vite encaminha /api para http://localhost:3333 (vite.config.js).
// Em produção, defina VITE_API_URL no build com o endereço público da API.
const BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor({ status = 0, code = "NETWORK_ERROR", message, fields } = {}) {
    super(message || "Não foi possível falar com a agenda. Tente novamente.");
    this.status = status;
    this.code = code;
    this.fields = fields || {};
  }
}

async function request(path, { method = "GET", body, signal, token } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError();
  }

  if (response.status === 204) return {}; // sucesso sem corpo (ex.: DELETE)
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ApiError({ status: response.status, code: "HTTP_ERROR", ...(data?.error || {}) });
  }
  return data;
}

export const api = {
  getAvailability: (signal) => request("/availability", { signal }),
  getServices: (signal) => request("/services", { signal }).then((d) => d.services),
  createAppointment: (payload) => request("/appointments", { method: "POST", body: payload }).then((d) => d.appointment),
  getAppointment: (code, signal) =>
    request(`/appointments/${encodeURIComponent(code)}`, { signal }).then((d) => d.appointment),
  rescheduleAppointment: (code, payload) =>
    request(`/appointments/${encodeURIComponent(code)}/reschedule`, { method: "POST", body: payload }).then(
      (d) => d.appointment,
    ),
};

// Rotas do painel da Marina. Todas exigem o ADMIN_TOKEN (Authorization: Bearer).
export const adminApi = {
  listAppointments: (token, { from, to }, signal) =>
    request(`/admin/appointments?from=${from}&to=${to}`, { token, signal }).then((d) => d.appointments),
  setStatus: (token, id, status) =>
    request(`/admin/appointments/${id}`, { method: "PATCH", token, body: { status } }).then((d) => d.appointment),
  listBlockedDates: (token, signal) => request("/admin/blocked-dates", { token, signal }).then((d) => d.blockedDates),
  blockDate: (token, date, reason) =>
    request("/admin/blocked-dates", { method: "POST", token, body: { date, reason } }).then((d) => d.blockedDate),
  unblockDate: (token, date) => request(`/admin/blocked-dates/${date}`, { method: "DELETE", token }),
};
