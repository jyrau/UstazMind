-- UstazMind дерекқоры (MySQL 8 / MariaDB 10.6+).
-- Сервер бұл кестелерді іске қосылғанда өзі жасайды.
-- Қолмен жасау керек болса: phpMyAdmin-де «ustazmind» дерекқорын (utf8mb4_unicode_ci)
-- ашып, «Импорт» арқылы осы файлды жүктеңіз.

-- Мұғалімдер
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  pass_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  category VARCHAR(40) NOT NULL,
  subject VARCHAR(20) NOT NULL,
  photo MEDIUMTEXT NULL,
  consent_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Email-ге жіберілген растау кодтары (кодтың өзі емес, HMAC хэші сақталады)
CREATE TABLE IF NOT EXISTS email_codes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  purpose VARCHAR(10) NOT NULL,
  code_hash CHAR(64) NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  ip VARCHAR(45) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_codes_email (email, purpose, id),
  KEY idx_codes_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Кіру сессиялары (cookie токенінің SHA-256 хэші)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (token_hash),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Тапсырылған тесттер
CREATE TABLE IF NOT EXISTS attempts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  subject VARCHAR(20) NOT NULL,
  total SMALLINT UNSIGNED NOT NULL,
  correct SMALLINT UNSIGNED NOT NULL,
  percent TINYINT UNSIGNED NOT NULL,
  seconds INT UNSIGNED NOT NULL,
  mistakes_mode TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_attempts_user (user_id, id),
  CONSTRAINT fk_attempts_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- «Қателерді қайталау» үшін қате жауап берілген сұрақтар
CREATE TABLE IF NOT EXISTS mistakes (
  user_id INT UNSIGNED NOT NULL,
  question_id SMALLINT UNSIGNED NOT NULL,
  subject VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (user_id, question_id),
  KEY idx_mistakes_subject (user_id, subject),
  CONSTRAINT fk_mistakes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
