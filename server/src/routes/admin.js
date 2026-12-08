import { createHash, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { config } from "../config.js";
import { pool } from "../db.js";
import { HttpError, asyncHandler, badRequest, notFound } from "../lib/errors.js";
import { addDays, isValidDate, nowInZone } from "../lib/time.js";
import { STATUSES, listAppointments, setStatus } from "../services/appointments.js";

const router = Router();

const digest = (value) => createHash("sha256").update(value).digest();

// Authorization: Bearer <ADMIN_TOKEN>. Comparação em tempo constante.
router.use((req, res, next) => {
  if (!config.adminToken) return next(new HttpError(503, "ADMIN_DISABLED", "Defina ADMIN_TOKEN no .env para usar o admin."));
  const [scheme, token] = String(req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token || !timingSafeEqual(digest(token), digest(config.adminToken))) {
    return next(new HttpError(401, "UNAUTHORIZED", "Token inválido."));
  }
  return next();
});

// GET /api/admin/appointments?from=2026-11-27&to=2026-12-27&status=pending
router.get(
  "/appointments",
  asyncHandler(async (req, res) => {
    const today = nowInZone(config.timezone).date;
    const from = req.query.from ?? today;
    const to = req.query.to ?? addDays(from, 30);
    const { status } = req.query;
    if (!isValidDate(from) || !isValidDate(to)) throw badRequest("Use datas no formato AAAA-MM-DD.");
    if (status && !STATUSES.includes(status)) throw badRequest(`status deve ser um de: ${STATUSES.join(", ")}.`);
    res.json({ appointments: await listAppointments(pool, { from, to, status }) });
  }),
);

// PATCH /api/admin/appointments/12  { "status": "confirmed" }
router.patch(
  "/appointments/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isInteger(id) || id <= 0) throw notFound("Agendamento não encontrado.");
    if (!STATUSES.includes(status)) throw badRequest(`status deve ser um de: ${STATUSES.join(", ")}.`);
    res.json({ appointment: await setStatus(pool, id, status) });
  }),
);

router.get(
  "/blocked-dates",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      "SELECT blocked_date, reason FROM blocked_dates WHERE blocked_date >= ? ORDER BY blocked_date",
      [nowInZone(config.timezone).date],
    );
    res.json({ blockedDates: rows.map((r) => ({ date: r.blocked_date, reason: r.reason })) });
  }),
);

// POST /api/admin/blocked-dates  { "date": "2026-12-25", "reason": "Natal" }
router.post(
  "/blocked-dates",
  asyncHandler(async (req, res) => {
    const date = req.body?.date;
    const reason = String(req.body?.reason ?? "").trim().slice(0, 160) || null;
    if (!isValidDate(date)) throw badRequest("Use a data no formato AAAA-MM-DD.");
    await pool.query(
      "INSERT INTO blocked_dates (blocked_date, reason) VALUES (?, ?) ON DUPLICATE KEY UPDATE reason = VALUES(reason)",
      [date, reason],
    );
    res.status(201).json({ blockedDate: { date, reason } });
  }),
);

router.delete(
  "/blocked-dates/:date",
  asyncHandler(async (req, res) => {
    if (!isValidDate(req.params.date)) throw badRequest("Use a data no formato AAAA-MM-DD.");
    await pool.query("DELETE FROM blocked_dates WHERE blocked_date = ?", [req.params.date]);
    res.status(204).end();
  }),
);

export default router;
