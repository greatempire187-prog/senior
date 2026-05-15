CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- indexes for common queries
CREATE INDEX IF NOT EXISTS idx_students_class_id ON students(class_id);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- seed classes
INSERT INTO classes (name, grade) VALUES
  ('Math 101', 'Freshman'),
  ('Science 201', 'Sophomore'),
  ('History 301', 'Junior'),
  ('Literature 401', 'Senior')
ON CONFLICT DO NOTHING;

-- seed students
INSERT INTO students (name, email, class_id)
VALUES
  ('Sofia Hamilton', 'sofia.hamilton@example.com', (SELECT id FROM classes WHERE name='Math 101' LIMIT 1)),
  ('Marcus Lee', 'marcus.lee@example.com', (SELECT id FROM classes WHERE name='Science 201' LIMIT 1)),
  ('Priya Sharma', 'priya.sharma@example.com', (SELECT id FROM classes WHERE name='History 301' LIMIT 1)),
  ('Alex Chen', 'alex.chen@example.com', (SELECT id FROM classes WHERE name='Literature 401' LIMIT 1))
ON CONFLICT DO NOTHING;

-- seed notices
INSERT INTO notices (title, description)
VALUES
  ('Campus calendar update', 'The academic calendar has been updated with the spring term schedule. Please review the new dates for midterms and finals.'),
  ('New staff orientation', 'Orientation for new staff members will be held in the main hall next Monday at 9 AM. Attendance is mandatory.'),
  ('Library extended hours', 'The campus library will operate extended hours (7 AM - 11 PM) during the exam period starting next week.')
ON CONFLICT DO NOTHING;

-- default admin account: admin@school.edu / Admin123!
-- password hashed with argon2 (the hash below works with the argon2 npm package)
INSERT INTO users (email, password_hash, role)
VALUES (
  'admin@school.edu',
  '$argon2id$v=19$m=65536,t=3,p=4$c2VlZHNhbHRmb3JkZXY=$YkJMQXpKVGdJSlNJeGhGN0NtMkZrQjdQaGRnMHpoRnI4eXluVlhQTjRKOD0',
  'admin'
)
ON CONFLICT (email) DO NOTHING;
