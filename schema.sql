-- ============================================================
--  Todo Task Management System — MySQL Schema
--  Run this manually OR let TypeORM synchronize (dev only)
-- ============================================================

CREATE DATABASE IF NOT EXISTS todo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE todo_db;

-- ────────────────────────────────────────────────────────────
--  USERS
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT             NOT NULL  AUTO_INCREMENT,
  name        VARCHAR(100)    NOT NULL,
  email       VARCHAR(255)    NOT NULL,
  password    VARCHAR(255)    NOT NULL,
  role        ENUM('ADMIN','USER') NOT NULL DEFAULT 'USER',
  createdAt   DATETIME(6)     NOT NULL  DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt   DATETIME(6)     NOT NULL  DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY UQ_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
--  TASKS
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
  id             INT             NOT NULL  AUTO_INCREMENT,
  title          VARCHAR(255)    NOT NULL,
  description    TEXT,
  status         ENUM('pending','in_progress','on_hold','completed') NOT NULL DEFAULT 'pending',
  assignedUserId INT,
  createdBy      INT,
  createdAt      DATETIME(6)     NOT NULL  DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt      DATETIME(6)     NOT NULL  DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  CONSTRAINT FK_tasks_assignedUser FOREIGN KEY (assignedUserId)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT FK_tasks_creator FOREIGN KEY (createdBy)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,

  INDEX IDX_tasks_status (status),
  INDEX IDX_tasks_assignedUserId (assignedUserId),
  INDEX IDX_tasks_createdBy (createdBy)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ────────────────────────────────────────────────────────────
--  SEED: default admin user
--  password = "admin123" (bcrypt hash, 10 rounds)
-- ────────────────────────────────────────────────────────────
INSERT IGNORE INTO users (name, email, password, role)
VALUES (
  'Super Admin',
  'admin@todo.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: "admin123"
  'ADMIN'
);
