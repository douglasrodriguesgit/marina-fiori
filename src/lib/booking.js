// Formatação usada pela página de agendamento. As datas chegam da API como "AAAA-MM-DD".
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTHS_LONG = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export function dateParts(date) {
  const [, month, day] = date.split("-").map(Number);
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return { day: String(day).padStart(2, "0"), month: month - 1, weekday: WEEKDAYS[weekday] };
}

/** "Sáb, 28 Nov" */
export function formatDate(date) {
  const { day, month, weekday } = dateParts(date);
  return `${weekday}, ${day} ${MONTHS[month]}`;
}

const WEEKDAYS_LONG = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

/** "04 de Dezembro" */
export function formatDateLong(date) {
  const { day, month } = dateParts(date);
  return `${day} de ${MONTHS_LONG[month]}`;
}

/** "Sexta-feira" */
export const weekdayLong = (date) => WEEKDAYS_LONG[new Date(`${date}T00:00:00Z`).getUTCDay()];

/** "Hoje" no fuso do atelier, como "AAAA-MM-DD" (en-CA formata assim). */
export const todayInAtelier = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

/** Soma dias a uma data "AAAA-MM-DD", sem depender do fuso do aparelho. */
export function addDaysTo(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Código da reserva: só letras e números, maiúsculo, até 8 caracteres. */
export const cleanCode = (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);

/** Rótulo do intervalo exibido na grade: "Novembro" ou "Novembro / Dez" */
export function monthRange(dates) {
  if (dates.length === 0) return "";
  const first = dateParts(dates[0]).month;
  const last = dateParts(dates[dates.length - 1]).month;
  return first === last ? MONTHS_LONG[first] : `${MONTHS_LONG[first]} / ${MONTHS[last]}`;
}

export const formatCents = (cents) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: cents % 100 ? 2 : 0 });

/** 90 → "1h30" */
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

/** Máscara progressiva: (19) 99876-5432 */
export function maskPhone(value) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const PERIODS = { manha: "Manhã", tarde: "Tarde" };

/** Mesmas regras de server/src/lib/validate.js; a API valida de novo. */
export function validateBooking({ name, phone, serviceId, date, time }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Informe seu nome completo.";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) errors.phone = "Informe um telefone com DDD.";
  if (!serviceId) errors.serviceId = "Escolha o procedimento.";
  if (!date) errors.date = "Escolha uma data.";
  if (!time) errors.time = "Escolha um horário.";
  return errors;
}
