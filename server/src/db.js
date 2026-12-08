import mysql from "mysql2/promise";
import { config } from "./config.js";

// dateStrings: DATE/TIME chegam como texto ("2026-11-28", "08:00:00"),
// sem conversão de fuso pelo driver.
export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  charset: "utf8mb4",
});

/** Executa `fn` dentro de uma transação e devolve o resultado dela. */
export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
