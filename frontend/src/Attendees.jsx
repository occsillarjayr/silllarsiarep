
import { useEffect, useState } from 'react';

// ATTENDEES: Lets the secretary view and manage the users assigned to a meeting.
function Attendees() {
  // ==========================================
  // ATTENDEES STATES
  // Stores the selected meeting and attendee records
  // ==========================================
  const [meetingId, setMeetingId] = useState('1');
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // ==========================================
  // ADD ATTENDEE FORM STATES
  // Stores the user ID entered in the form
  // ==========================================
  const [userId, setUserId] = useState('');
  const [formMessage, setFormMessage] = useState('');

  // ==========================================
  // FETCH ATTENDEES
  // Gets attendees from the selected meeting
  // ==========================================
  async function fetchAttendees() {
    setLoading(true);
    setMessage('');
    setAttendees([]);

    try {
      const response = await fetch(
        `/api/attendees.php?meeting_id=${meetingId}`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );

      const data = await response.json();

      if (data.success) {
        setAttendees(data.attendees || []);
      } else {
        setMessage(data.message || 'Unable to load attendees.');
      }
    } catch (error) {
      setMessage('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // ADD ATTENDEE
  // Adds a user to the selected meeting
  // ==========================================
  async function handleAddAttendee(event) {
    event.preventDefault();
    setFormMessage('');

    try {
      const response = await fetch(
        '/api/attendees.php',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            meeting_id: meetingId,
            user_id: userId,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormMessage(data.message || 'Attendee added successfully!');
        setUserId('');
        await fetchAttendees();
      } else {
        setFormMessage(data.message || 'Unable to add attendee.');
      }
    } catch (error) {
      setFormMessage('Unable to connect to the server.');
    }
  }


  // ==========================================
  // REMOVE ATTENDEE
  // Removes a user from the selected meeting
  // ==========================================
  async function handleRemoveAttendee(attendeeId) {
    const confirmRemove = window.confirm(
      'Are you sure you want to remove this attendee?'
    );

    if (!confirmRemove) {
      return;
    }

    try {
      const response = await fetch(
        '/api/attendees.php',
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            attendee_id: attendeeId,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormMessage(data.message || 'Attendee removed successfully!');
        await fetchAttendees();
      } else {
        setFormMessage(data.message || 'Unable to remove attendee.');
      }
    } catch (error) {
      setFormMessage('Unable to connect to the server.');
    }
  }


  // ==========================================
  // LOAD ATTENDEES WHEN THE PAGE OPENS
  // Automatically fetches the default meeting
  // ==========================================
  useEffect(() => {
    fetchAttendees();
  }, []);

  // ==========================================
  // ATTENDEES PAGE DESIGN
  // Displays the search form, add form, and table
  // ==========================================
  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-2">Attendees</h2>

      <p className="text-muted mb-4">
        View the attendees of a selected meeting.
      </p>

      {/* ==========================================
          SEARCH MEETING
          Selects which meeting's attendees to display
          ========================================== */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            Meeting ID
          </label>

          <div className="d-flex gap-2">
            <input
              type="number"
              className="form-control"
              min="1"
              value={meetingId}
              onChange={(event) => setMeetingId(event.target.value)}
            />

            <button
              className="btn btn-primary"
              onClick={fetchAttendees}
              disabled={loading || !meetingId}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* ==========================================
          ADD ATTENDEE FORM
          Adds a user to the selected meeting
          ========================================== */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Add Attendee</h5>

          <form onSubmit={handleAddAttendee}>
            <div className="mb-3">
              <label className="form-label">User ID</label>

              <input
                type="number"
                className="form-control"
                min="1"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                placeholder="Enter user ID"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!meetingId || !userId || loading}
            >
              Add Attendee
            </button>
          </form>

          {/* ADD ATTENDEE SUCCESS OR ERROR MESSAGE */}
          {formMessage && (
            <div className="alert alert-info mt-3 mb-0">
              {formMessage}
            </div>
          )}
        </div>
      </div>

      {/* ==========================================
          LOADING MESSAGE
          Appears while attendees are being fetched
          ========================================== */}
      {loading && (
        <p className="text-center">Loading attendees...</p>
      )}

      {/* ==========================================
          ERROR MESSAGE
          Displays errors when fetching attendees
          ========================================== */}
      {message && (
        <div className="alert alert-danger">{message}</div>
      )}

      {/* ==========================================
          ATTENDEES TABLE
          Displays the attendees of the selected meeting
          ========================================== */}
      {!loading && !message && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-3">
              Meeting #{meetingId} Attendees
            </h5>

            {attendees.length === 0 ? (
              <div className="alert alert-info mb-0">
                No attendees found for this meeting.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Attendee ID</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendees.map((attendee) => (
                      <tr key={attendee.attendee_id}>
                        <td>{attendee.attendee_id}</td>
                        <td>{attendee.username}</td>
                        <td>
                          <span className="badge bg-primary">
                            {attendee.role}
                          </span>
                        </td>
                        <td>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleRemoveAttendee(attendee.attendee_id)}
                        >
                          Remove
                        </button>
                      </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendees;
