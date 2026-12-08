-- Atelier Marina Fiori · agenda online
-- MySQL 8+. Idempotente: pode rodar mais de uma vez (npm run db:setup).

SET NAMES utf8mb4;

-- Procedimentos oferecidos. O preço fica em centavos para evitar erro de arredondamento.
CREATE TABLE IF NOT EXISTS services (
  id           INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(40)       NOT NULL,
  name         VARCHAR(120)      NOT NULL,
  price_cents  INT UNSIGNED      NOT NULL,
  duration_min SMALLINT UNSIGNED NOT NULL DEFAULT 90,
  active       TINYINT(1)        NOT NULL DEFAULT 1,
  sort_order   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at   TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_services_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Grade semanal: um registro por horário de início em cada dia da semana.
-- weekday: 0 = domingo ... 6 = sábado. Dia sem registro ativo = fechado.
CREATE TABLE IF NOT EXISTS time_slots (
  id         INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  weekday    TINYINT UNSIGNED NOT NULL,
  start_time TIME             NOT NULL,
  active     TINYINT(1)       NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_time_slots (weekday, start_time),
  CONSTRAINT ck_time_slots_weekday CHECK (weekday BETWEEN 0 AND 6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datas sem atendimento (feriados, folgas, férias).
CREATE TABLE IF NOT EXISTS blocked_dates (
  blocked_date DATE         NOT NULL,
  reason       VARCHAR(160) NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocked_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clientes, identificadas pelo telefone (só dígitos, com DDD).
CREATE TABLE IF NOT EXISTS customers (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(120) NOT NULL,
  phone      VARCHAR(11)  NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_customers_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Agendamentos.
-- slot_lock vale 1 enquanto o agendamento ocupa o horário e NULL quando ele é
-- cancelado. Como o MySQL aceita vários NULL em índice único, uq_appointments_slot
-- impede dois agendamentos ativos no mesmo horário (mesmo em requisições
-- simultâneas) e ainda deixa o horário livre de novo depois de um cancelamento.
CREATE TABLE IF NOT EXISTS appointments (
  id           INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  code         CHAR(8)           NOT NULL,
  customer_id  INT UNSIGNED      NOT NULL,
  service_id   INT UNSIGNED      NOT NULL,
  appt_date    DATE              NOT NULL,
  start_time   TIME              NOT NULL,
  duration_min SMALLINT UNSIGNED NOT NULL,
  price_cents  INT UNSIGNED      NOT NULL,
  status       ENUM('pending', 'confirmed', 'done', 'no_show', 'cancelled') NOT NULL DEFAULT 'pending',
  notes        VARCHAR(500)      NULL,
  slot_lock    TINYINT GENERATED ALWAYS AS (IF(status = 'cancelled', NULL, 1)) STORED,
  created_at   TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP         NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_appointments_code (code),
  UNIQUE KEY uq_appointments_slot (appt_date, start_time, slot_lock),
  KEY ix_appointments_customer (customer_id, status, appt_date),
  CONSTRAINT fk_appointments_customer FOREIGN KEY (customer_id) REFERENCES customers (id),
  CONSTRAINT fk_appointments_service  FOREIGN KEY (service_id)  REFERENCES services (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
