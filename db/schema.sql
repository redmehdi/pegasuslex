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

-- ---------------------------------------------------------------------------
-- Pegasus Network (PJ-11 → PJ-15). Private fields (representative email,
-- professional registration, responder emails) never leave the server.
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS org_profiles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending_verification',
  feature_key VARCHAR(40) NULL,
  name VARCHAR(160) NOT NULL,
  website VARCHAR(300) NULL,
  profile_type VARCHAR(16) NOT NULL,
  country VARCHAR(80) NOT NULL,
  region VARCHAR(80) NULL,
  city VARCHAR(80) NULL,
  service_area VARCHAR(300) NOT NULL,
  languages VARCHAR(200) NOT NULL,
  services TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  how_to_ask TEXT NULL,
  public_email VARCHAR(254) NULL,
  public_phone VARCHAR(40) NULL,
  public_url VARCHAR(300) NULL,
  pending_changes TEXT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'en',
  rep_name VARCHAR(120) NOT NULL,
  rep_role VARCHAR(120) NULL,
  rep_email VARCHAR(254) NOT NULL,
  verify_token_hash CHAR(64) NULL,
  verify_expires_at DATETIME NULL,
  verified_at DATETIME NULL,
  manage_token_hash CHAR(64) NULL,
  reviewed_by VARCHAR(120) NULL,
  reviewed_at DATETIME NULL,
  review_note TEXT NULL,
  published_at DATETIME NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_org_slug (slug),
  KEY idx_org_status (status),
  KEY idx_org_feature (feature_key),
  UNIQUE KEY uq_org_verify (verify_token_hash),
  UNIQUE KEY uq_org_manage (manage_token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS org_resources (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  org_id INT UNSIGNED NULL,
  feature_key VARCHAR(40) NULL,
  title VARCHAR(200) NOT NULL,
  url VARCHAR(300) NOT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'en',
  status VARCHAR(16) NOT NULL DEFAULT 'pending_review',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_res_org (org_id),
  KEY idx_res_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lawyers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status VARCHAR(24) NOT NULL DEFAULT 'pending_verification',
  name VARCHAR(160) NOT NULL,
  firm VARCHAR(160) NULL,
  jurisdictions VARCHAR(300) NOT NULL,
  practice_areas VARCHAR(200) NOT NULL,
  languages VARCHAR(200) NOT NULL,
  modes VARCHAR(40) NOT NULL,
  offers VARCHAR(120) NOT NULL,
  capacity VARCHAR(200) NULL,
  contact_method VARCHAR(16) NOT NULL,
  contact_value VARCHAR(300) NOT NULL,
  bar_name VARCHAR(160) NOT NULL,
  bar_number VARCHAR(60) NOT NULL,
  bar_verified TINYINT(1) NOT NULL DEFAULT 0,
  private_email VARCHAR(254) NOT NULL,
  availability_confirmed_at DATETIME NULL,
  pending_changes TEXT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'en',
  verify_token_hash CHAR(64) NULL,
  verify_expires_at DATETIME NULL,
  verified_at DATETIME NULL,
  manage_token_hash CHAR(64) NULL,
  reviewed_by VARCHAR(120) NULL,
  reviewed_at DATETIME NULL,
  review_note TEXT NULL,
  published_at DATETIME NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_lawyer_status (status),
  UNIQUE KEY uq_lawyer_verify (verify_token_hash),
  UNIQUE KEY uq_lawyer_manage (manage_token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS opportunities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status VARCHAR(24) NOT NULL DEFAULT 'pending_verification',
  org_name VARCHAR(160) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(160) NOT NULL,
  languages VARCHAR(200) NOT NULL,
  time_needed VARCHAR(120) NOT NULL,
  deadline DATE NULL,
  how_respond TEXT NULL,
  contact_name VARCHAR(120) NOT NULL,
  private_email VARCHAR(254) NOT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'en',
  verify_token_hash CHAR(64) NULL,
  verify_expires_at DATETIME NULL,
  verified_at DATETIME NULL,
  manage_token_hash CHAR(64) NULL,
  reviewed_by VARCHAR(120) NULL,
  reviewed_at DATETIME NULL,
  review_note TEXT NULL,
  published_at DATETIME NULL,
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_opp_status (status),
  UNIQUE KEY uq_opp_verify (verify_token_hash),
  UNIQUE KEY uq_opp_manage (manage_token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS opportunity_responses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  opportunity_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  message TEXT NOT NULL,
  lang VARCHAR(8) NOT NULL DEFAULT 'en',
  consent_at DATETIME NOT NULL,
  ip_hash CHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_resp_opp (opportunity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(120) NOT NULL,
  type VARCHAR(16) NOT NULL,
  territory VARCHAR(120) NOT NULL,
  source_name VARCHAR(160) NOT NULL,
  source_url VARCHAR(400) NOT NULL,
  published_at DATE NOT NULL,
  substantive_updated_at DATE NULL,
  original_lang VARCHAR(8) NOT NULL DEFAULT 'en',
  editor VARCHAR(120) NULL,
  org_key VARCHAR(60) NULL,
  related_case VARCHAR(40) NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending_review',
  submitted_by_org INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_news_slug (slug),
  KEY idx_news_status (status, published_at),
  KEY idx_news_org (org_key),
  KEY idx_news_case (related_case)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_translations (
  news_id INT UNSIGNED NOT NULL,
  lang VARCHAR(8) NOT NULL,
  title VARCHAR(250) NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NULL,
  PRIMARY KEY (news_id, lang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS news_revisions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  news_id INT UNSIGNED NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  editor VARCHAR(120) NULL,
  note_en TEXT NULL,
  note_fr TEXT NULL,
  note_es TEXT NULL,
  note_ar TEXT NULL,
  PRIMARY KEY (id),
  KEY idx_rev_news (news_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS editors (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(200) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_editor_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS editor_sessions (
  token_hash CHAR(64) NOT NULL,
  editor_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_hash),
  KEY idx_session_editor (editor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
