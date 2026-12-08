// Cria o banco (se o usuário tiver permissão), as tabelas e os dados iniciais.
// Uso: npm run db:setup
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import { config } from "../src/config.js";

const sql = (name) => readFile(new URL(`../database/${name}`, import.meta.url), "utf8");

const { database, ...server } = config.db;

try {
  const root = await mysql.createConnection(server);
  await root.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await root.end();
} catch (err) {
  // Em hospedagem gerenciada o banco já vem criado e o usuário não pode criar outro.
  if (!["ER_DBACCESS_DENIED_ERROR", "ER_ACCESS_DENIED_ERROR"].includes(err.code)) throw err;
  console.warn(`Sem permissão para criar o banco "${database}"; seguindo com o banco existente.`);
}

const conn = await mysql.createConnection({ ...config.db, multipleStatements: true });
try {
  await conn.query(await sql("schema.sql"));
  console.log("Tabelas criadas/conferidas.");
  await conn.query(await sql("seed.sql"));
  const [[{ services }]] = await conn.query("SELECT COUNT(*) AS services FROM services");
  const [[{ slots }]] = await conn.query("SELECT COUNT(*) AS slots FROM time_slots");
  console.log(`Dados iniciais ok: ${services} procedimentos, ${slots} horários na grade semanal.`);
} finally {
  await conn.end();
}
