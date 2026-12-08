import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, isValidDate, minutesUntil, nowInZone, weekdayOf } from "../src/lib/time.js";
import { normalizePhone, parseBooking } from "../src/lib/validate.js";
import { buildAvailability } from "../src/services/availability.js";

// 2026-11-27 é uma sexta-feira.
const now = { date: "2026-11-27", minutes: 9 * 60 };
const slots = [
  { weekday: 5, time: "08:00" },
  { weekday: 5, time: "09:30" },
  { weekday: 5, time: "11:00" },
  { weekday: 5, time: "13:30" },
  { weekday: 6, time: "08:00" },
];
const build = (extra = {}) =>
  buildAvailability({ slots, blocked: [], booked: [], now, days: 3, minLeadMinutes: 120, ...extra });

test("datas: soma de dias, dia da semana e validação", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(weekdayOf("2026-11-27"), 5);
  assert.equal(isValidDate("2026-02-30"), false);
  assert.equal(isValidDate("2026-11-27"), true);
  assert.equal(minutesUntil(now, "2026-11-28", "08:00"), 23 * 60);
});

test("nowInZone usa o fuso do atelier, não o do servidor", () => {
  // 02:30 UTC ainda é 23:30 do dia anterior em São Paulo (UTC-3).
  const at = nowInZone("America/Sao_Paulo", new Date("2026-11-28T02:30:00Z"));
  assert.deepEqual(at, { date: "2026-11-27", minutes: 23 * 60 + 30 });
});

test("horário passado ou dentro da antecedência mínima não fica livre", () => {
  const [today] = build();
  assert.deepEqual(
    today.slots.map((s) => s.status),
    ["past", "past", "free", "free"], // 08:00 passou; 09:30 está a 30 min; 11:00 está a exatos 120 min
  );
  assert.equal(today.free, 2);
});

test("horário agendado aparece como ocupado e sai da contagem de vagas", () => {
  const [today] = build({ booked: [{ date: "2026-11-27", time: "13:30" }] });
  assert.equal(today.slots.at(-1).status, "booked");
  assert.equal(today.free, 1);
});

test("dia sem grade e data bloqueada ficam fechados", () => {
  const [, saturday, sunday] = build({ blocked: ["2026-11-28"] });
  assert.equal(saturday.open, false);
  assert.equal(sunday.open, false);
  assert.equal(build()[1].open, true);
});

test("telefone: aceita máscara e DDI 55, recusa número incompleto", () => {
  assert.equal(normalizePhone("(19) 99876-5432"), "19998765432");
  assert.equal(normalizePhone("+55 19 3232-1010"), "1932321010");
  assert.equal(normalizePhone("99876-5432"), "");
});

test("parseBooking devolve os erros por campo", () => {
  assert.throws(
    () => parseBooking({ name: "A", phone: "123", serviceId: "", date: "amanhã", time: "25:00" }),
    (err) => {
      assert.equal(err.status, 422);
      assert.deepEqual(Object.keys(err.fields).sort(), ["date", "name", "phone", "serviceId", "time"]);
      return true;
    },
  );
  const ok = parseBooking({
    name: "  Carolina   Mendonça ",
    phone: "(19) 99876-5432",
    serviceId: "fibra",
    date: "2026-11-28",
    time: "08:00",
  });
  assert.equal(ok.name, "Carolina Mendonça");
  assert.equal(ok.phone, "19998765432");
  assert.equal(ok.notes, null);
});
