import { useState } from 'react';
import Meetings from './Meetings.jsx';
import Attendees from './Attendees.jsx';
import ActionItems from './ActionItems.jsx';

// DASHBOARD: Shows modules based on the logged-in user's role.
// DASHBOARD: Routes users to the meeting modules and hides secretary-only pages from members.
function Dashboard({ user, onLogout, loggingOut = false }) {
  const [activePage, setActivePage] = useState('dashboard');
  const isSecretary = user?.role === 'secretary';

  function openPage(page) { setActivePage(page); }

  return (
    <div className="min-vh-100 bg-light">
      {/* TOP NAVIGATION: User information and logout stay visible on every page. */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-3 px-md-4">
        <span className="navbar-brand fw-bold">KatiktikLumina</span>
        <div className="ms-auto d-flex align-items-center gap-3">
          <span className="text-white small session-indicator">
            Logged in: <strong>{user?.username}</strong> · {user?.role}
          </span>
          <button
            type="button"
            className="btn btn-light btn-sm fw-semibold px-3"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="Log out of KatiktikLumina"
          >
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </nav>

      <main className="container py-4 py-md-5">
        {activePage !== 'dashboard' && (
          <button className="btn btn-outline-primary mb-4" onClick={() => openPage('dashboard')}>← Back to Dashboard</button>
        )}

        {activePage === 'meetings' && <Meetings role={user?.role} />}
        {activePage === 'attendees' && isSecretary && <Attendees />}
        {activePage === 'actionItems' && <ActionItems role={user?.role} />}

        {activePage === 'dashboard' && <>
          <h2 className="fw-bold mb-2">Welcome, {user?.username}!</h2>
          <p className="text-muted mb-4">Meeting Minutes and Action Items Dashboard</p>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card shadow-sm border-0 h-100"><div className="card-body p-4 d-flex flex-column">
                <h5 className="fw-bold">Meetings & Schedules</h5>
                <p className="text-muted">{isSecretary ? 'Create, update, delete, and view meeting records.' : 'View your meeting schedules and the meetings you attended.'}</p>
                <button className="btn btn-primary mt-auto w-100" onClick={() => openPage('meetings')}>View Meetings</button>
              </div></div>
            </div>
            {isSecretary && <div className="col-md-4"><div className="card shadow-sm border-0 h-100"><div className="card-body p-4 d-flex flex-column">
              <h5 className="fw-bold">Attendees</h5><p className="text-muted">Manage the members who attended each meeting.</p>
              <button className="btn btn-primary mt-auto w-100" onClick={() => openPage('attendees')}>Manage Attendees</button>
            </div></div></div>}
            <div className="col-md-4"><div className="card shadow-sm border-0 h-100"><div className="card-body p-4 d-flex flex-column">
              <h5 className="fw-bold">Action Items</h5>
              <p className="text-muted">{isSecretary ? 'Manage tasks assigned during meetings.' : 'View tasks assigned to your account.'}</p>
              <button className="btn btn-primary mt-auto w-100" onClick={() => openPage('actionItems')}>{isSecretary ? 'Manage Action Items' : 'View My Action Items'}</button>
            </div></div></div>
          </div>
          {!isSecretary && <div className="alert alert-info mt-4">Member access is view-only. You can view meeting schedules, attendance, and action items assigned to you. You cannot create, edit, or delete records.</div>}
        </>}
      </main>
    </div>
  );
}

export default Dashboard;
