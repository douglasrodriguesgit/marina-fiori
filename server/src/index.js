import { createApp } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";

const server = createApp().listen(config.port, () => {
  console.log(`API de agendamento em http://localhost:${config.port}/api`);
});

pool
  .query("SELECT 1")
  .then(() => console.log(`MySQL conectado em ${config.db.host}:${config.db.port}/${config.db.database}`))
  .catch((err) => console.error(`MySQL indisponível (${err.code || err.message}). Confira o .env e rode "npm run db:up".`));

const shutdown = () => {
  server.close(() => pool.end().finally(() => process.exit(0)));
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
