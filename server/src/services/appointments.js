import { randomInt } from "node:crypto";
import { withTransaction } from "../db.js";
import { badRequest, conflict, notFound } from "../lib/errors.js";
import { addDays, minutesUntil, shortTime, weekdayOf } from "../lib/time.js";

// Sem 0/O e 1/I/L, para o código ser fácil de ditar pelo WhatsApp.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");

const toPublic = (row) => ({
  code: row.code,
  status: row.status,
  date: row.appt_date,
  time: shortTime(row.start_time),
  durationMin: row.duration_min,
  service: { id: row.service_slug, name: row.service_name, priceCents: row.price_cents },
  customer: { name: row.customer_name },
});

const SELECT_APPOINTMENT = `
  SELECT a.id, a.code, a.status, a.appt_date, a.start_time, a.duration_min, a.price_cents,
         a.notes, a.created_at, s.slug AS service_slug, s.name AS service_name,
         c.name AS customer_name, c.phone AS customer_phone
    FROM appointments a
    JOIN services s  ON s.id = a.service_id
    JOIN customers c ON c.id = a.customer_id`;

const ACTIVE_STATUSES = ["pending", "confirmed"];

/** Data dentro da janela de agendamento e horário com a antecedência mínima. Sem I/O. */
function assertBookableTime(date, time, { now, rules }) {
  if (date < now.date || date > addDays(now.date, rules.bookingWindowDays - 1)) {
    throw badRequest("Data fora do período de agendamento.", { date: "Escolha uma data disponível." });
  }
  if (minutesUntil(now, date, time) < rules.minLeadMinutes) {
    throw conflict("SLOT_UNAVAILABLE", "Este horário não está mais disponível.");
  }
}

/** O horário existe na grade semanal ativa e o dia não está bloqueado. */
async function assertSlotOpen(conn, date, time) {
  const [[slot]] = await conn.query(
    "SELECT id FROM time_slots WHERE weekday = ? AND start_time = ? AND active = 1",
    [weekdayOf(date), time],
  );
  const [[blocked]] = await conn.query("SELECT 1 AS b FROM blocked_dates WHERE blocked_date = ?", [date]);
  if (!slot || blocked) throw conflict("SLOT_UNAVAILABLE", "Não há atendimento neste dia e horário.");
}

/** ER_DUP_ENTRY em uq_appointments_slot: outra pessoa ficou com o horário primeiro. */
const isSlotTaken = (err) => err.code === "ER_DUP_ENTRY" && String(err.message).includes("uq_appointments_slot");

/**
 * Por que a cliente não pode mais alterar (cancelar ou remarcar) este agendamento pelo site?
 * Devolve o erro, ou null se pode. Função pura: recebe a linha do banco e o "agora".
 */
export function changeBlocker(row, { now, rules }, action = "Alterações") {
  if (!ACTIVE_STATUSES.includes(row.status)) {
    return conflict("NOT_CHANGEABLE", "Este agendamento não pode mais ser alterado pelo site.");
  }
  if (minutesUntil(now, row.appt_date, shortTime(row.start_time)) < rules.cancelMinHours * 60) {
    return conflict(
      "CHANGE_WINDOW_CLOSED",
      `${action} pelo site só com ${rules.cancelMinHours}h de antecedência. Fale com a Marina pelo WhatsApp.`,
    );
  }
  return null;
}

/**
 * Cria um agendamento. Todas as regras são revalidadas aqui, no servidor:
 * a tela só mostra o que a API libera, mas não é fonte de verdade.
 */
export async function createAppointment(input, { now, rules }) {
  const { name, phone, serviceId, date, time, notes } = input;

  assertBookableTime(date, time, { now, rules });

  return withTransaction(async (conn) => {
    const [[service]] = await conn.query(
      "SELECT id, price_cents, duration_min FROM services WHERE slug = ? AND active = 1",
      [serviceId],
    );
    if (!service) throw badRequest("Procedimento inválido.", { serviceId: "Escolha o procedimento." });

    await assertSlotOpen(conn, date, time);

    // Cadastra a cliente ou atualiza o nome de quem já agendou com este telefone.
    const [customerResult] = await conn.query(
      `INSERT INTO customers (name, phone) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), id = LAST_INSERT_ID(id)`,
      [name, phone],
    );
    const customerId = customerResult.insertId;

    const [[{ active }]] = await conn.query(
      `SELECT COUNT(*) AS active FROM appointments
        WHERE customer_id = ? AND status IN ('pending', 'confirmed') AND appt_date >= ?`,
      [customerId, now.date],
    );
    if (active >= rules.maxActivePerPhone) {
      throw conflict(
        "TOO_MANY_APPOINTMENTS",
        "Você já tem agendamentos em aberto. Fale com a Marina pelo WhatsApp para marcar outro horário.",
      );
    }

    let code;
    try {
      code = newCode();
      await conn.query(
        `INSERT INTO appointments
           (code, customer_id, service_id, appt_date, start_time, duration_min, price_cents, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [code, customerId, service.id, date, time, service.duration_min, service.price_cents, notes],
      );
    } catch (err) {
      if (isSlotTaken(err)) {
        throw conflict("SLOT_TAKEN", "Este horário acabou de ser reservado. Escolha outro, por favor.");
      }
      throw err;
    }

    const [[row]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.code = ?`, [code]);
    return toPublic(row);
  });
}

/** Consulta pelo código. `canChange` diz se a cliente ainda pode cancelar ou remarcar pelo site. */
export async function getAppointmentByCode(db, code, ctx) {
  const [[row]] = await db.query(`${SELECT_APPOINTMENT} WHERE a.code = ?`, [code]);
  if (!row) throw notFound("Agendamento não encontrado.");
  const blocker = changeBlocker(row, ctx);
  return { ...toPublic(row), canChange: !blocker, changeBlockedReason: blocker?.code ?? null };
}

/** Cancelamento pela cliente, com o código e respeitando a antecedência mínima. */
export async function cancelByCode(code, { now, rules }) {
  return withTransaction(async (conn) => {
    const [[row]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.code = ? FOR UPDATE`, [code]);
    if (!row) throw notFound("Agendamento não encontrado.");
    if (row.status === "cancelled") return toPublic(row);
    const blocker = changeBlocker(row, { now, rules }, "Cancelamentos");
    if (blocker) throw blocker;
    await conn.query("UPDATE appointments SET status = 'cancelled', cancelled_at = NOW() WHERE id = ?", [row.id]);
    return toPublic({ ...row, status: "cancelled" });
  });
}

/**
 * Remarcação pela cliente: código + telefone cadastrado, com a mesma antecedência
 * mínima do cancelamento. O novo horário passa pelas mesmas regras de um agendamento
 * novo, e o índice uq_appointments_slot continua impedindo horário duplicado.
 * A reserva volta para "pending": a Marina confirma o novo horário.
 */
export async function rescheduleByCode(code, input, { now, rules }) {
  const { phone, date, time } = input;

  assertBookableTime(date, time, { now, rules });

  return withTransaction(async (conn) => {
    const [[row]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.code = ? FOR UPDATE`, [code]);
    if (!row) throw notFound("Agendamento não encontrado.");
    if (row.customer_phone !== phone) {
      throw badRequest("O telefone não confere com o desta reserva.", {
        phone: "Use o mesmo telefone informado no agendamento.",
      });
    }

    const blocker = changeBlocker(row, { now, rules }, "Remarcações");
    if (blocker) throw blocker;

    const previous = { date: row.appt_date, time: shortTime(row.start_time) };
    if (previous.date === date && previous.time === time) {
      throw badRequest("Escolha um horário diferente do atual.", { time: "Este já é o seu horário." });
    }

    await assertSlotOpen(conn, date, time);

    try {
      await conn.query(
        "UPDATE appointments SET appt_date = ?, start_time = ?, status = 'pending' WHERE id = ?",
        [date, time, row.id],
      );
    } catch (err) {
      if (isSlotTaken(err)) {
        throw conflict("SLOT_TAKEN", "Este horário acabou de ser reservado. Escolha outro, por favor.");
      }
      throw err;
    }

    const [[updated]] = await conn.query(`${SELECT_APPOINTMENT} WHERE a.id = ?`, [row.id]);
    return { ...toPublic(updated), previous };
  });
}

// ---------- Admin ----------

const toAdmin = (row) => ({
  id: row.id,
  ...toPublic(row),
  customer: { name: row.customer_name, phone: row.customer_phone },
  notes: row.notes,
  createdAt: row.created_at,
});

export async function listAppointments(db, { from, to, status }) {
  const where = ["a.appt_date BETWEEN ? AND ?"];
  const params = [from, to];
  if (status) {
    where.push("a.status = ?");
    params.push(status);
  }
  const [rows] = await db.query(
    `${SELECT_APPOINTMENT} WHERE ${where.join(" AND ")} ORDER BY a.appt_date, a.start_time`,
    params,
  );
  return rows.map(toAdmin);
}

export const STATUSES = ["pending", "confirmed", "done", "no_show", "cancelled"];

export async function setStatus(db, id, status) {
  try {
    const [result] = await db.query(
      `UPDATE appointments
          SET status = ?, cancelled_at = IF(? = 'cancelled', NOW(), NULL)
        WHERE id = ?`,
      [status, status, id],
    );
    if (result.affectedRows === 0) throw notFound("Agendamento não encontrado.");
  } catch (err) {
    // Reativar um cancelado cujo horário já foi ocupado por outra cliente.
    if (err.code === "ER_DUP_ENTRY") throw conflict("SLOT_TAKEN", "O horário já está ocupado por outro agendamento.");
    throw err;
  }
  const [[row]] = await db.query(`${SELECT_APPOINTMENT} WHERE a.id = ?`, [id]);
  return toAdmin(row);
}
