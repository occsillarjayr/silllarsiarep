
--  Users table: stores login info and role ('secretary' or 'member')
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
);

-- Meetings table: stores meeting details and minutes
CREATE TABLE meetings (
    meeting_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    meeting_date DATETIME NOT NULL,
    location VARCHAR(150) NOT NULL,
    minutes TEXT
);

--  Attendees table: links users to meetings they attended
CREATE TABLE attendees (
    attendee_id INT AUTO_INCREMENT PRIMARY KEY,
    meeting_id INT NOT NULL,
    user_id INT NOT NULL,
    FOREIGN KEY (meeting_id) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 5. Action items table: stores tasks, who owns them, due dates, and status
CREATE TABLE action_items (
    action_id INT AUTO_INCREMENT PRIMARY KEY,
    meeting_id INT NOT NULL,
    owner_id INT NOT NULL,
    task_description TEXT NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    FOREIGN KEY (meeting_id) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Sample data for testing in Postman
INSERT INTO users (username, password, role) VALUES
('sec_ana', '1234', 'secretary'),
('mem_ben', '1234', 'member'),
('mem_carla', '1234', 'member');

INSERT INTO meetings (title, meeting_date, location, minutes) VALUES
('Weekly Planning', '2026-11-18 10:00:00', 'Room 201', 'Reviewed project timeline and assigned initial tasks.'),
('Next Sync', '2026-11-30 10:00:00', 'Room 201', 'Upcoming agenda and carryover task check.');

INSERT INTO attendees (meeting_id, user_id) VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 3);

INSERT INTO action_items (meeting_id, owner_id, task_description, due_date, status) VALUES
(1, 1, 'Prepare meeting summary report', '2026-11-22', 'pending'),
(1, 2, 'Draft initial UI layout', '2026-11-20', 'overdue'),
(1, 3, 'Collect team feedback', '2026-11-19', 'completed');