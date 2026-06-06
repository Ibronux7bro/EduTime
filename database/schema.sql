-- =============================================================
-- EduTime – Smart Scheduling System
-- Database Schema
-- PostgreSQL 14+
-- =============================================================

-- Drop tables in reverse dependency order (for clean re-runs)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS schedules CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================================
-- USERS
-- =============================================================
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password      TEXT NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role  ON users(role);

-- =============================================================
-- SCHEDULES
-- Teacher defines available time slots
-- =============================================================
CREATE TABLE schedules (
    id            SERIAL PRIMARY KEY,
    teacher_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         VARCHAR(150) NOT NULL DEFAULT 'Office Hours',
    date          DATE         NOT NULL,
    time_slot     VARCHAR(50)  NOT NULL,  -- e.g. "09:00 - 10:00"
    location      VARCHAR(200),
    is_available  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_teacher_date_slot UNIQUE (teacher_id, date, time_slot)
);

CREATE INDEX idx_schedules_teacher_id   ON schedules(teacher_id);
CREATE INDEX idx_schedules_date         ON schedules(date);
CREATE INDEX idx_schedules_is_available ON schedules(is_available);

-- =============================================================
-- BOOKINGS
-- Student books a teacher time slot
-- =============================================================
CREATE TABLE bookings (
    id            SERIAL PRIMARY KEY,
    student_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    schedule_id   INTEGER      NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    status        VARCHAR(20)  NOT NULL DEFAULT 'pending'
                               CHECK (status IN ('pending', 'confirmed', 'cancelled')),
    note          TEXT,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_schedule UNIQUE (student_id, schedule_id)
);

CREATE INDEX idx_bookings_student_id  ON bookings(student_id);
CREATE INDEX idx_bookings_schedule_id ON bookings(schedule_id);
CREATE INDEX idx_bookings_status      ON bookings(status);

-- =============================================================
-- NOTIFICATIONS
-- =============================================================
CREATE TABLE notifications (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message       TEXT         NOT NULL,
    is_read       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- =============================================================
-- FUNCTION: auto-update updated_at timestamp
-- =============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_schedules_updated_at
    BEFORE UPDATE ON schedules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================
-- SEED DATA (demo / development)
-- Passwords are bcrypt of "Password123!"
-- =============================================================
INSERT INTO users (name, email, password, role) VALUES
(
    'Admin User',
    'admin@edutime.edu',
    '$2b$12$4zL2Jy85HU423gY.b1hxZO7CQlxhTgQdIGCmleBh5IpclaqJhxmgq',
    'admin'
),
(
    'Dr. Sarah Johnson',
    'teacher@edutime.edu',
    '$2b$12$4zL2Jy85HU423gY.b1hxZO7CQlxhTgQdIGCmleBh5IpclaqJhxmgq',
    'teacher'
),
(
    'Alice Student',
    'student@edutime.edu',
    '$2b$12$4zL2Jy85HU423gY.b1hxZO7CQlxhTgQdIGCmleBh5IpclaqJhxmgq',
    'student'
);

-- Seed schedules for the teacher (id=2)
INSERT INTO schedules (teacher_id, title, date, time_slot, location, is_available) VALUES
(2, 'Office Hours',        CURRENT_DATE + INTERVAL '1 day', '09:00 - 10:00', 'Room 101', TRUE),
(2, 'Office Hours',        CURRENT_DATE + INTERVAL '1 day', '10:00 - 11:00', 'Room 101', TRUE),
(2, 'Consultation',        CURRENT_DATE + INTERVAL '1 day', '14:00 - 15:00', 'Online',   TRUE),
(2, 'Office Hours',        CURRENT_DATE + INTERVAL '2 days','09:00 - 10:00', 'Room 101', TRUE),
(2, 'Research Discussion', CURRENT_DATE + INTERVAL '2 days','11:00 - 12:00', 'Lab 3',    TRUE),
(2, 'Office Hours',        CURRENT_DATE + INTERVAL '3 days','15:00 - 16:00', 'Room 101', TRUE);
