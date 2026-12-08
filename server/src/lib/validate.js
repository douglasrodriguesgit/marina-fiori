import { badRequest } from "./errors.js";
import { isValidDate, isValidTime } from "./time.js";

/** Só dígitos, com DDD e sem o 55 do país. Devolve "" se não for um telefone BR válido. */
export function normalizePhone(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  return digits.length === 10 || digits.length === 11 ? digits : "";
}

/** Valida o corpo de POST /api/appointments e devolve os dados limpos. */
export function parseBooking(body) {
  const fields = {};
  const data = body && typeof body === "object" ? body : {};

  const name = String(data.name ?? "").replace(/\s+/g, " ").trim();
  if (name.length < 2) fields.name = "Informe seu nome completo.";
  else if (name.length > 120) fields.name = "Nome muito longo.";

  const phone = normalizePhone(data.phone);
  if (!phone) fields.phone = "Informe um telefone com DDD.";

  const serviceId = String(data.serviceId ?? "").trim();
  if (!/^[a-z0-9-]{1,40}$/.test(serviceId)) fields.serviceId = "Escolha o procedimento.";

  const date = data.date;
  if (!isValidDate(date)) fields.date = "Escolha uma data.";

  const time = data.time;
  if (!isValidTime(time)) fields.time = "Escolha um horário.";

  const notes = String(data.notes ?? "").trim();
  if (notes.length > 500) fields.notes = "Use no máximo 500 caracteres.";

  if (Object.keys(fields).length > 0) throw badRequest("Confira os dados informados.", fields);
  return { name, phone, serviceId, date, time, notes: notes || null };
}

/** Valida o corpo de POST /api/appointments/:code/reschedule e devolve os dados limpos. */
export function parseReschedule(body) {
  const fields = {};
  const data = body && typeof body === "object" ? body : {};

  const phone = normalizePhone(data.phone);
  if (!phone) fields.phone = "Informe o telefone com DDD usado no agendamento.";

  const date = data.date;
  if (!isValidDate(date)) fields.date = "Escolha a nova data.";

  const time = data.time;
  if (!isValidTime(time)) fields.time = "Escolha o novo horário.";

  if (Object.keys(fields).length > 0) throw badRequest("Confira os dados informados.", fields);
  return { phone, date, time };
}
