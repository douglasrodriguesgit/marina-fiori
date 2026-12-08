import { addDays, minutesUntil, shortTime, timeToMinutes, weekdayOf } from "../lib/time.js";

const periodOf = (time) => (timeToMinutes(time) < 12 * 60 ? "manha" : "tarde");

/**
 * Monta a agenda dos próximos `days` dias. Função pura: recebe o que veio do
 * banco e o "agora", e não faz I/O (por isso é testada sem MySQL).
 *
 * slots:    [{ weekday, time }]      grade semanal ativa
 * blocked:  ["YYYY-MM-DD"]           datas sem atendimento
 * booked:   [{ date, time }]         horários já ocupados
 * now:      { date, minutes }        agora, no fuso do atelier
 *
 * Status de cada horário: free | booked | past (já passou ou está dentro da
 * antecedência mínima).
 */
export function buildAvailability({ slots, blocked, booked, now, days, minLeadMinutes }) {
  const blockedSet = new Set(blocked);
  const bookedSet = new Set(booked.map((b) => `${b.date} ${b.time}`));
  const byWeekday = new Map();
  for (const slot of slots) {
    if (!byWeekday.has(slot.weekday)) byWeekday.set(slot.weekday, []);
    byWeekday.get(slot.weekday).push(slot.time);
  }
  for (const times of byWeekday.values()) times.sort();

  const result = [];
  for (let i = 0; i < days; i += 1) {
    const date = addDays(now.date, i);
    const weekday = weekdayOf(date);
    const times = blockedSet.has(date) ? [] : byWeekday.get(weekday) || [];
    const daySlots = times.map((time) => {
      let status = "free";
      if (bookedSet.has(`${date} ${time}`)) status = "booked";
      else if (minutesUntil(now, date, time) < minLeadMinutes) status = "past";
      return { time, period: periodOf(time), status };
    });
    result.push({
      date,
      weekday,
      open: times.length > 0,
      free: daySlots.filter((s) => s.status === "free").length,
      slots: daySlots,
    });
  }
  return result;
}

/** Lê a agenda do banco e devolve o período de `now.date` em diante. */
export async function loadAvailability(db, { now, days, minLeadMinutes }) {
  const lastDate = addDays(now.date, days - 1);
  const [slotRows] = await db.query(
    "SELECT weekday, start_time FROM time_slots WHERE active = 1 ORDER BY weekday, start_time",
  );
  const [blockedRows] = await db.query(
    "SELECT blocked_date FROM blocked_dates WHERE blocked_date BETWEEN ? AND ?",
    [now.date, lastDate],
  );
  const [bookedRows] = await db.query(
    "SELECT appt_date, start_time FROM appointments WHERE slot_lock = 1 AND appt_date BETWEEN ? AND ?",
    [now.date, lastDate],
  );
  return buildAvailability({
    slots: slotRows.map((r) => ({ weekday: r.weekday, time: shortTime(r.start_time) })),
    blocked: blockedRows.map((r) => r.blocked_date),
    booked: bookedRows.map((r) => ({ date: r.appt_date, time: shortTime(r.start_time) })),
    now,
    days,
    minLeadMinutes,
  });
}
