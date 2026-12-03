
import { useEffect, useState } from 'react';

function Attendees() {
  const [meetingId, setMeetingId] = useState('1');
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function fetchAttendees() {
    setLoading(true);
    setMessage('');
    setAttendees([]);

    try {
      const response = await fetch(
        `http://localhost/it304-3a-sillar-romoe-jr/api/attendees.php?meeting_id=${meetingId}`,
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

  useEffect(() => {
    fetchAttendees();
  }, []);

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-2">Attendees</h2>
      <p className="text-muted mb-4">
        View the attendees of a selected meeting.
      </p>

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

      {loading && (
        <p className="text-center">Loading attendees...</p>
      )}

      {message && (
        <div className="alert alert-danger">{message}</div>
      )}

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
