import "dotenv/config";

const int = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const list = (value) =>
  (value || "")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);

export const config = {
  port: int(process.env.PORT, 3333),
  corsOrigins: list(process.env.CORS_ORIGINS || "http://localhost:5173"),
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: int(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "marina_fiori",
  },
  timezone: process.env.APP_TIMEZONE || "America/Sao_Paulo",
  bookingWindowDays: int(process.env.BOOKING_WINDOW_DAYS, 30) || 30,
  minLeadMinutes: int(process.env.MIN_LEAD_MINUTES, 120),
  cancelMinHours: int(process.env.CANCEL_MIN_HOURS, 24),
  maxActivePerPhone: int(process.env.MAX_ACTIVE_PER_PHONE, 2) || 2,
  adminToken: process.env.ADMIN_TOKEN || "",
};
