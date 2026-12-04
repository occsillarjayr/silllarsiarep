-- KatikitLumina database setup.
-- Re-importing this file resets the demo database and recreates clean sample records.
DROP DATABASE IF EXISTS katitiklumina;
CREATE DATABASE katitiklumina CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE katitiklumina;

-- USER ACCOUNTS: passwords are stored as PHP password_hash() values.
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('secretary','member') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- MEETINGS: meeting schedule and minutes.
CREATE TABLE meetings (
  meeting_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  meeting_date DATETIME NOT NULL,
  location VARCHAR(150) NOT NULL,
  minutes TEXT DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ATTENDEES: connects each member to meetings they attended.
CREATE TABLE attendees (
  attendee_id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_id INT NOT NULL,
  user_id INT NOT NULL,
  UNIQUE KEY unique_meeting_attendee (meeting_id, user_id),
  CONSTRAINT fk_attendee_meeting FOREIGN KEY (meeting_id) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
  CONSTRAINT fk_attendee_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ACTION ITEMS: tasks recorded by the secretary.
CREATE TABLE action_items (
  action_id INT AUTO_INCREMENT PRIMARY KEY,
  meeting_id INT NOT NULL,
  owner_id INT NOT NULL,
  task_description TEXT NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('pending','in_progress','completed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_action_meeting FOREIGN KEY (meeting_id) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
  CONSTRAINT fk_action_owner FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- DEMO ACCOUNTS: password for all three accounts is 1234.
INSERT INTO users (user_id, username, password, role) VALUES
(1, 'sec_ana', '$2y$12$R1i61OYMiWysMIsFjPYCXuTvHqaRsY7ZJU2s01CVXTSj2kELICu0a', 'secretary'),
(2, 'mem_ben', '$2y$12$R1i61OYMiWysMIsFjPYCXuTvHqaRsY7ZJU2s01CVXTSj2kELICu0a', 'member'),
(3, 'mem_carla', '$2y$12$R1i61OYMiWysMIsFjPYCXuTvHqaRsY7ZJU2s01CVXTSj2kELICu0a', 'member');

INSERT INTO meetings (meeting_id, title, meeting_date, location, minutes) VALUES
(1, 'Weekly Planning', '2026-11-18 10:00:00', 'Room 201', 'Reviewed project timeline and assigned initial tasks.'),
(2, 'Next Sync', '2026-11-30 10:00:00', 'Room 201', 'Reviewed updates and carried over pending tasks.');

INSERT INTO attendees (meeting_id, user_id) VALUES
(1, 1), (1, 2), (2, 1), (2, 3);

INSERT INTO action_items (meeting_id, owner_id, task_description, due_date, status) VALUES
(1, 1, 'Prepare meeting summary report', '2026-12-08', 'pending'),
(1, 2, 'Draft initial UI layout', '2026-12-05', 'pending'),
(1, 3, 'Collect team feedback', '2026-12-06', 'completed');
