import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { HttpError } from "./lib/errors.js";
import adminRoutes from "./routes/admin.js";
import publicRoutes from "./routes/public.js";

export function createApp() {
  const app = express();

  // Atrás de proxy (Render, Railway, Nginx): usa o IP real no rate limit.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, methods: ["GET", "POST", "PATCH", "DELETE"] }));
  app.use(express.json({ limit: "10kb" }));

  app.use("/api/admin", adminRoutes);
  app.use("/api", publicRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Rota não encontrada." } });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
    }
    if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Corpo da requisição inválido." } });
    }
    console.error(err);
    return res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Erro interno. Tente novamente." } });
  });

  return app;
}
