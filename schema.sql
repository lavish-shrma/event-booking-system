CREATE DATABASE IF NOT EXISTS event_booking_system;
USE event_booking_system;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  date DATETIME NOT NULL,
  total_capacity INT UNSIGNED NOT NULL,
  remaining_tickets INT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  booking_code VARCHAR(36) NOT NULL UNIQUE,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_bookings_event FOREIGN KEY (event_id) REFERENCES events(id)
);

CREATE TABLE IF NOT EXISTS event_attendance (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  booking_id INT UNSIGNED NOT NULL UNIQUE,
  entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attendance_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_attendance_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

INSERT INTO users (name, email) VALUES
  ('Aarav Mehta', 'aarav.mehta@example.com'),
  ('Nisha Kapoor', 'nisha.kapoor@example.com'),
  ('Rohan Sharma', 'rohan.sharma@example.com');

INSERT INTO events (title, description, date, total_capacity, remaining_tickets) VALUES
  ('Node.js Backend Bootcamp', 'Hands-on backend workshop for Node.js fundamentals and APIs.', '2030-06-15 10:00:00', 120, 120),
  ('Cloud Native Meetup', 'Community meetup focused on containers, microservices, and deployment.', '2030-07-20 18:30:00', 80, 80);
