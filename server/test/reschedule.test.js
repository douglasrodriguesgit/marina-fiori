import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReschedule } from "../src/lib/validate.js";
import { changeBlocker } from "../src/services/appointments.js";

// 2026-11-27 (sexta) às 09:00, com a regra de 24h de antecedência.
const ctx = { now: { date: "2026-11-27", minutes: 9 * 60 }, rules: { cancelMinHours: 24 } };
const row = (extra) => ({ status: "pending", appt_date: "2026-11-30", start_time: "10:00:00", ...extra });

test("reserva ativa com mais de 24h pode ser alterada", () => {
  assert.equal(changeBlocker(row(), ctx), null);
  assert.equal(changeBlocker(row({ status: "confirmed" }), ctx), null);
});

test("exatamente 24h antes ainda pode; 1 minuto depois, não", () => {
  assert.equal(changeBlocker(row({ appt_date: "2026-11-28", start_time: "09:00:00" }), ctx), null);
  const err = changeBlocker(row({ appt_date: "2026-11-28", start_time: "08:59:00" }), ctx, "Remarcações");
  assert.equal(err.code, "CHANGE_WINDOW_CLOSED");
  assert.match(err.message, /^Remarcações pelo site só com 24h/);
});

test("reserva cancelada, concluída ou com falta não pode ser alterada", () => {
  for (const status of ["cancelled", "done", "no_show"]) {
    assert.equal(changeBlocker(row({ status }), ctx).code, "NOT_CHANGEABLE");
  }
});

test("parseReschedule exige telefone, data e horário válidos", () => {
  assert.throws(
    () => parseReschedule({ phone: "123", date: "2026-02-30", time: "9h" }),
    (err) => {
      assert.equal(err.status, 422);
      assert.deepEqual(Object.keys(err.fields).sort(), ["date", "phone", "time"]);
      return true;
    },
  );
  assert.deepEqual(parseReschedule({ phone: "(19) 99876-5432", date: "2026-12-04", time: "11:00" }), {
    phone: "19998765432",
    date: "2026-12-04",
    time: "11:00",
  });
});
