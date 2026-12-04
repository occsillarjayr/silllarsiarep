# KatitikLumina — Meeting Minutes and Action Items

KatikitLumina is a React + Vite frontend backed by a PHP API and MySQL database.

## Project layout

```text
katitiklumina/
├── api/                 # PHP endpoints, authentication, and database connection
├── frontend/            # React pages, components, styles, and Vite config
├── database.sql         # MySQL schema and demo records
├── PROJECT.md           # Project requirements and grading checklist
├── STUDENT-GUIDE.md     # Student usage/development guide
└── reference/legacy/    # Older duplicate files kept for reference only
```

The active application uses only `frontend/`, `api/`, and `database.sql`. The files under
`reference/legacy/` are retained for comparison and are not used by the running application.

## Local setup (XAMPP)

1. Copy the project folder into your XAMPP `htdocs` directory.
2. Start Apache and MySQL.
3. Create your local database by importing `database.sql` in phpMyAdmin. **This SQL file drops and recreates the `katitiklumina` database; do not import it over a database containing data you need to keep.**
4. Copy `api/config.local.example.php` to `api/config.local.php` and set your local database username/password.
5. Open a terminal in `frontend/`, then run:

   ```bash
   npm ci
   npm run dev
   ```

6. Open the local Vite URL shown in the terminal. The Vite proxy forwards `/api/...` requests to the PHP API in this project.

## Staging deployment checklist

- Push the project with the active folders at the repository root: `api/`, `frontend/`, and `database.sql`.
- Build the frontend from `frontend/` using `npm ci` and `npm run build`.
- Configure the hosting account's private `config.php` one directory above the project root with this PHP array shape:

  ```php
  <?php
  return [
      'db_host' => 'YOUR_DATABASE_HOST',
      'db_name' => 'YOUR_DATABASE_NAME',
      'db_user' => 'YOUR_DATABASE_USER',
      'db_pass' => 'YOUR_DATABASE_PASSWORD',
  ];
  ```

- Import the schema and sample data into the staging database once, after confirming the target database is safe to initialize.
- Confirm the hosting platform serves the Vite production build from `frontend/dist/` (or configure its document root/build output accordingly) and routes `/api/` requests to the PHP files in `api/`.
- Test login, logout, secretary CRUD, member permissions, attendee filtering, and action-item status on the actual staging URL.

The PHP database connector checks the private hosting `../../config.php` first, then the ignored
local `api/config.local.php`. Do not commit real database credentials.

## Code-reading guide

- `frontend/src/App.jsx`: login form, session state, and logout.
- `frontend/src/Dashboard.jsx`: role-aware navigation between modules.
- `frontend/src/Meetings.jsx`: meeting list and secretary CRUD form.
- `frontend/src/Attendees.jsx`: meeting attendance management.
- `frontend/src/ActionItems.jsx`: action-item list, assignment, editing, and status.
- `frontend/src/main.jsx`: React startup and global Bootstrap imports.
- `api/_auth.php`: login verification and PHP session creation.
- `api/_auth_check.php`: server-side login and secretary permission checks.
- `api/meetings.php`: meeting database operations.
- `api/attendees.php`: attendee database operations.
- `api/action_items.php`: action-item database operations.
- `api/db.php`: shared PDO database connection.
- `database.sql`: database tables, relationships, and demo accounts.

Short comments are placed above important files and logic sections to explain their purpose. Existing
application behavior and SQL business rules are otherwise preserved.
