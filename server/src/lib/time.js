// Datas trafegam como "YYYY-MM-DD" e horários como "HH:MM", sempre no fuso
// do atelier. Nada aqui depende do fuso do servidor.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Data e minutos desde a meia-noite, agora, no fuso informado. */
export function nowInZone(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function isValidDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export const isValidTime = (value) => typeof value === "string" && TIME_RE.test(value);

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = domingo ... 6 = sábado */
export const weekdayOf = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

export function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** "08:00:00" (MySQL) → "08:00" */
export const shortTime = (time) => String(time).slice(0, 5);

/** Minutos entre `from` e o horário (date, time); negativo se já passou. */
export function minutesUntil(from, date, time) {
  const dayMs = 24 * 60 * 60 * 1000;
  const days = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${from.date}T00:00:00Z`)) / dayMs);
  return days * 24 * 60 + timeToMinutes(time) - from.minutes;
}
