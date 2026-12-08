-- Dados iniciais. INSERT IGNORE: rodar de novo não sobrescreve o que já foi
-- alterado no banco (preços, horários).

SET NAMES utf8mb4;

-- Mesmos procedimentos e valores de src/data/services.js
INSERT IGNORE INTO services (slug, name, price_cents, duration_min, sort_order) VALUES
  ('gel',       'Extensão de Unha',   9000,  90, 1),
  ('fibra',     'Fibra de Vidro',     12000, 90, 2),
  ('blindagem', 'Blindagem da Fibra', 13000, 90, 3);

-- Grade semanal, montada a partir do horário publicado no site (src/data/site.js):
-- segunda a sexta 08h–18h · sábado e domingo 08h–12h · atendimentos de 1h30.
-- weekday: 0 = domingo ... 6 = sábado.
INSERT IGNORE INTO time_slots (weekday, start_time) VALUES
  (1, '08:00'), (1, '09:30'), (1, '11:00'), (1, '13:30'), (1, '15:00'), (1, '16:30'),
  (2, '08:00'), (2, '09:30'), (2, '11:00'), (2, '13:30'), (2, '15:00'), (2, '16:30'),
  (3, '08:00'), (3, '09:30'), (3, '11:00'), (3, '13:30'), (3, '15:00'), (3, '16:30'),
  (4, '08:00'), (4, '09:30'), (4, '11:00'), (4, '13:30'), (4, '15:00'), (4, '16:30'),
  (5, '08:00'), (5, '09:30'), (5, '11:00'), (5, '13:30'), (5, '15:00'), (5, '16:30'),
  (6, '08:00'), (6, '09:30'),
  (0, '08:00'), (0, '09:30');
