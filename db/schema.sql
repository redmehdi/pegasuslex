-- Pegasus Justice — esquema MySQL / MariaDB
-- Se aplica automáticamente al primer envío de formulario (CREATE TABLE IF NOT EXISTS),
-- con `npm run db:migrate`, o importándolo en phpMyAdmin (hPanel → Bases de datos).
-- Compatible con MySQL 5.7+/8 y MariaDB 10.3+.

CREATE TABLE IF NOT EXISTS registrations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  kind VARCHAR(32) NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NULL,
  country VARCHAR(80) NULL,
  city VARCHAR(80) NULL,
  languages VARCHAR(200) NULL,
  message TEXT NOT NULL,
  locale VARCHAR(8) NOT NULL DEFAULT 'es',
  newsletter_opt_in TINYINT(1) NOT NULL DEFAULT 0,
  consent_privacy_version VARCHAR(20) NOT NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'nuevo',
  PRIMARY KEY (id),
  KEY idx_registrations_created (created_at),
  KEY idx_registrations_email (email),
  KEY idx_registrations_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  name VARCHAR(120) NULL,
  locale VARCHAR(8) NOT NULL DEFAULT 'es',
  status VARCHAR(16) NOT NULL DEFAULT 'pendiente',
  source VARCHAR(32) NULL,
  confirm_token_hash CHAR(64) NULL,
  confirm_expires_at DATETIME NULL,
  unsubscribe_token CHAR(43) NOT NULL,
  consent_privacy_version VARCHAR(20) NOT NULL,
  consent_at DATETIME NOT NULL,
  confirmed_at DATETIME NULL,
  unsubscribed_at DATETIME NULL,
  ip_hash CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_newsletter_email (email),
  UNIQUE KEY uq_newsletter_unsubscribe (unsubscribe_token),
  KEY idx_newsletter_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
