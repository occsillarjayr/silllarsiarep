
import { useEffect, useState } from 'react';

function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [formMessage, setFormMessage] = useState('');

  // ==========================================
  // CREATE MEETING FORM
  // Stores information for a new meeting
  // ==========================================
  const [formData, setFormData] = useState({
    title: '',
    meeting_date: '',
    location: '',
    minutes: '',
  });

  // ==========================================
  // EDIT MEETING STATES
  // Stores the ID and information being edited
  // ==========================================
  const [editingId, setEditingId] = useState(null);

  const [editData, setEditData] = useState({
    title: '',
    meeting_date: '',
    location: '',
    minutes: '',
  });

  // ==========================================
  // FETCH MEETINGS
  // Gets meeting records from the PHP API
  // ==========================================
  async function fetchMeetings() {
    try {
      const response = await fetch(
        'http://localhost/it304-3a-sillar-romoe-jr/api/meetings.php',
        {
          method: 'GET',
          credentials: 'include',
        }
      );

      const data = await response.json();

      if (data.success) {
        setMeetings(
          [...data.meetings].sort(
            (a, b) =>
              new Date(b.meeting_date) - new Date(a.meeting_date)
          )
        );
      } else {
        setMessage(data.message || 'Unable to load meetings.');
      }
    } catch (error) {
      setMessage('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // HANDLE CREATE FORM CHANGES
  // Updates the values entered in the create form
  // ==========================================
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  // ==========================================
  // CREATE NEW MEETING
  // Sends new meeting information to the PHP API
  // ==========================================
  async function handleSubmit(event) {
    event.preventDefault();
    setFormMessage('');

    try {
      const response = await fetch(
        'http://localhost/it304-3a-sillar-romoe-jr/api/meetings.php',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: formData.title,
            meeting_date:
              formData.meeting_date.replace('T', ' ') + ':00',
            location: formData.location,
            minutes: formData.minutes,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormMessage(data.message);

        setFormData({
          title: '',
          meeting_date: '',
          location: '',
          minutes: '',
        });

        await fetchMeetings();
      } else {
        setFormMessage(data.message || 'Unable to create meeting.');
      }
    } catch (error) {
      setFormMessage('Unable to connect to the server.');
    }
  }

  // ==========================================
  // OPEN EDIT MEETING FORM
  // Gets the selected meeting's information
  // ==========================================
  function handleEdit(meeting) {
    setEditingId(meeting.meeting_id);

    setEditData({
      title: meeting.title,
      meeting_date: meeting.meeting_date
        ? meeting.meeting_date.replace(' ', 'T').slice(0, 16)
        : '',
      location: meeting.location,
      minutes: meeting.minutes || '',
    });
  }

  // ==========================================
  // HANDLE EDIT FORM CHANGES
  // Updates the values in the edit form
  // ==========================================
  function handleEditChange(event) {
    const { name, value } = event.target;

    setEditData({
      ...editData,
      [name]: value,
    });
  }

  // ==========================================
  // UPDATE MEETING
  // Sends the edited information to the PHP API
  // ==========================================
  async function handleUpdate(event) {
    event.preventDefault();

    try {
      const response = await fetch(
        'http://localhost/it304-3a-sillar-romoe-jr/api/meetings.php',
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            meeting_id: editingId,
            title: editData.title,
            meeting_date:
              editData.meeting_date.replace('T', ' ') + ':00',
            location: editData.location,
            minutes: editData.minutes,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormMessage(data.message || 'Meeting updated successfully!');
        setEditingId(null);
        await fetchMeetings();
      } else {
        alert(data.message || 'Unable to update meeting.');
      }
    } catch (error) {
      alert('Unable to connect to the server.');
    }
  }

  // ==========================================
  // CANCEL EDITING
  // Closes the edit form without saving changes
  // ==========================================
  function handleCancelEdit() {
    setEditingId(null);
  }

  // ==========================================
// DELETE MEETING
// Removes a meeting from the database
// ==========================================
async function handleDelete(meetingId) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this meeting?'
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(
      'http://localhost/it304-3a-sillar-romoe-jr/api/meetings.php',
      {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          meeting_id: meetingId,
        }),
      }
    );

    const data = await response.json();

    if (data.success) {
      setFormMessage(data.message || 'Meeting deleted successfully!');
      await fetchMeetings();
    } else {
      alert(data.message || 'Unable to delete meeting.');
    }
  } catch (error) {
    alert('Unable to connect to the server.');
  }
}

  // ==========================================
  // LOAD MEETINGS WHEN THE PAGE OPENS
  // ==========================================
  useEffect(() => {
    fetchMeetings();
  }, []);

  if (loading) {
    return <p className="text-center mt-5">Loading meetings...</p>;
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-2">Meetings</h2>

      <p className="text-muted mb-4">
        View meeting schedules and minutes.
      </p>

      {/* ==========================================
          CREATE NEW MEETING FORM
          ========================================== */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Create New Meeting</h5>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Meeting Title</label>
              <input
                type="text"
                className="form-control"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Meeting Date and Time</label>
              <input
                type="datetime-local"
                className="form-control"
                name="meeting_date"
                value={formData.meeting_date}
                onChange={handleChange}
                required
                step="60"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Meeting Minutes</label>
              <textarea
                className="form-control"
                name="minutes"
                rows="3"
                value={formData.minutes}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Create Meeting
            </button>
          </form>

          {formMessage && (
            <div className="alert alert-info mt-3 mb-0">
              {formMessage}
            </div>
          )}
        </div>
      </div>

      {message && (
        <div className="alert alert-danger">{message}</div>
      )}

      {/* ==========================================
          MEETING CARDS
          Displays meetings in descending date order
          ========================================== */}
      {meetings.length === 0 && !message ? (
        <div className="alert alert-info">No meetings found.</div>
      ) : (
        <div className="row g-4">
          {meetings.map((meeting) => (
            <div className="col-md-6 col-lg-4" key={meeting.meeting_id}>
              <div className="card shadow-sm border-0 h-100">
                <div className="card-body p-4 d-flex flex-column">

                  {editingId === meeting.meeting_id ? (
                    <>
                      <h5 className="fw-bold mb-3">Edit Meeting</h5>

                      <form onSubmit={handleUpdate}>
                        <div className="mb-3">
                          <label className="form-label">Meeting Title</label>
                          <input
                            type="text"
                            className="form-control"
                            name="title"
                            value={editData.title}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="mb-3">
                          <label className="form-label">
                            Meeting Date and Time
                          </label>
                          <input
                            type="datetime-local"
                            className="form-control"
                            name="meeting_date"
                            value={editData.meeting_date}
                            onChange={handleEditChange}
                            required
                            step="60"
                          />
                        </div>

                        <div className="mb-3">
                          <label className="form-label">Location</label>
                          <input
                            type="text"
                            className="form-control"
                            name="location"
                            value={editData.location}
                            onChange={handleEditChange}
                            required
                          />
                        </div>

                        <div className="mb-3">
                          <label className="form-label">
                            Meeting Minutes
                          </label>
                          <textarea
                            className="form-control"
                            name="minutes"
                            rows="3"
                            value={editData.minutes}
                            onChange={handleEditChange}
                          />
                        </div>

                        <div className="d-flex gap-2">
                          <button
                            type="submit"
                            className="btn btn-primary"
                          >
                            Save Changes
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={handleCancelEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <>
                      <h5 className="fw-bold">{meeting.title}</h5>

                      <p className="text-muted mb-2">
                        Date: {meeting.meeting_date}
                      </p>

                      <p className="mb-2">
                        Location: {meeting.location}
                      </p>

                      <p className="mb-3">
                        Minutes: {meeting.minutes || 'No minutes available.'}
                      </p>

                      <div className="mt-auto pt-3 d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => handleEdit(meeting)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleDelete(meeting.meeting_id)}
                      >
                        Delete
                      </button>
                    </div>
                    </>
                  )}

                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Meetings;
