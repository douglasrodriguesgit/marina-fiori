import { Router } from "express";
import rateLimit from "express-rate-limit";
import { config } from "../config.js";
import { pool } from "../db.js";
import { asyncHandler, notFound } from "../lib/errors.js";
import { nowInZone } from "../lib/time.js";
import { parseBooking, parseReschedule } from "../lib/validate.js";
import { loadAvailability } from "../services/availability.js";
import { cancelByCode, createAppointment, getAppointmentByCode, rescheduleByCode } from "../services/appointments.js";

const router = Router();

const rules = {
  bookingWindowDays: config.bookingWindowDays,
  minLeadMinutes: config.minLeadMinutes,
  cancelMinHours: config.cancelMinHours,
  maxActivePerPhone: config.maxActivePerPhone,
};
const context = () => ({ now: nowInZone(config.timezone), rules });

const tooMany = { error: { code: "RATE_LIMITED", message: "Muitas tentativas. Aguarde alguns minutos." } };
const writeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: tooMany });
const lookupLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: tooMany });

const codeParam = (req) => {
  const code = String(req.params.code || "").toUpperCase();
  if (!/^[A-Z0-9]{8}$/.test(code)) throw notFound("Agendamento não encontrado.");
  return code;
};

router.get(
  "/health",
  asyncHandler(async (req, res) => {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  }),
);

router.get(
  "/services",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      "SELECT slug, name, price_cents, duration_min FROM services WHERE active = 1 ORDER BY sort_order, name",
    );
    res.json({
      services: rows.map((r) => ({ id: r.slug, name: r.name, priceCents: r.price_cents, durationMin: r.duration_min })),
    });
  }),
);

// Agenda dos próximos dias: cada dia traz os horários e o status de cada um.
router.get(
  "/availability",
  asyncHandler(async (req, res) => {
    const now = nowInZone(config.timezone);
    const days = await loadAvailability(pool, {
      now,
      days: config.bookingWindowDays,
      minLeadMinutes: config.minLeadMinutes,
    });
    res.set("Cache-Control", "no-store");
    res.json({ today: now.date, timezone: config.timezone, cancelMinHours: config.cancelMinHours, days });
  }),
);

router.post(
  "/appointments",
  writeLimiter,
  asyncHandler(async (req, res) => {
    const input = parseBooking(req.body);
    const appointment = await createAppointment(input, context());
    res.status(201).json({ appointment });
  }),
);

router.get(
  "/appointments/:code",
  lookupLimiter,
  asyncHandler(async (req, res) => {
    res.json({ appointment: await getAppointmentByCode(pool, codeParam(req), context()) });
  }),
);

// Remarcação: { "phone": "(19) 99876-5432", "date": "2026-12-04", "time": "11:00" }
router.post(
  "/appointments/:code/reschedule",
  writeLimiter,
  asyncHandler(async (req, res) => {
    const code = codeParam(req);
    const input = parseReschedule(req.body);
    res.json({ appointment: await rescheduleByCode(code, input, context()) });
  }),
);

router.post(
  "/appointments/:code/cancel",
  writeLimiter,
  asyncHandler(async (req, res) => {
    res.json({ appointment: await cancelByCode(codeParam(req), context()) });
  }),
);

export default router;
