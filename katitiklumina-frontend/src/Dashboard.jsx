
import { useState } from 'react';
import Meetings from './Meetings.jsx';
import Attendees from './Attendees.jsx';
import ActionItems from './ActionItems.jsx';

function Dashboard({ user }) {
    const [activePage, setActivePage] = useState('dashboard');
  return (
    <div className="min-vh-100 bg-light">
      {/* Navigation Bar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-4">
        <span className="navbar-brand fw-bold">
          KatitikLumina
        </span>

        <span className="text-white ms-auto">
          {user?.username} ({user?.role})
        </span>
      </nav>

      {/* Dashboard Content */}
      <div className="container py-5">
  {activePage === 'meetings' ? (
  <>
    <button
      className="btn btn-outline-primary mb-4"
      onClick={() => setActivePage('dashboard')}
    >
      Back to Dashboard
    </button>
    <Meetings />
  </>
) : activePage === 'attendees' ? (
  <>
    <button
      className="btn btn-outline-primary mb-4"
      onClick={() => setActivePage('dashboard')}
    >
      Back to Dashboard
    </button>
    <Attendees />
  </>
) : activePage === 'actionItems' ? (
  <>
    <button
      className="btn btn-outline-primary mb-4"
      onClick={() => setActivePage('dashboard')}
    >
      Back to Dashboard
    </button>
    <ActionItems />
  </>
) : (
  <>
    {/* Keep your existing dashboard heading and cards here */}
  </>
)}x

        <h2 className="fw-bold mb-2">
          Welcome, {user?.username}!
        </h2>

        <p className="text-muted mb-4">
          Meeting Minutes and Action Items Dashboard
        </p>

        {/* Dashboard Cards */}
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body p-4">
                <h5 className="fw-bold">Meetings</h5>
                <p className="text-muted">
                  View meeting schedules and minutes.
                </p>
                <button
                 className="btn btn-primary mt-auto align-self-center"
                onClick={() => setActivePage('meetings')}
                >
                    View Meetings
                </button>
              </div>
            </div>
          </div>

          {user?.role === 'secretary' && (
            <div className="col-md-4">
              <div className="card shadow-sm border-0 h-100">
                <div className="card-body p-4 d-flex flex-column">
                  <h5 className="fw-bold">Attendees</h5>
                  <p className="text-muted">
                    Manage meeting attendees.
                  </p>
                  <button className="btn btn-primary mt-auto align-self-center"
                  onClick={() => setActivePage('attendees')}
                  >
                    Manage Attendees
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="col-md-4">
            <div className="card shadow-sm border-0 h-100">
             <div className="card-body p-4 d-flex flex-column">
                <h5 className="fw-bold">Action Items</h5>
                <p className="text-muted">
                  View and track assigned tasks.
                </p>
                <button className="btn btn-primary mt-auto align-self-center"
                onClick={() => setActivePage('actionItems')}
                >
                  View Action Items
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
