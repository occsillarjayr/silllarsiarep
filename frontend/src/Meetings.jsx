import { useEffect, useState } from 'react';

// MEETINGS: Members can only view meetings linked to their own attendance.
// Secretaries can also create, edit, and delete meeting records.
// MEETINGS: Displays meeting records; secretary-only controls handle creating, editing, and deleting.
function Meetings({ role }) {
  const isSecretary = role === 'secretary';
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const emptyForm = { title: '', meeting_date: '', location: '', minutes: '' };
  const [form, setForm] = useState(emptyForm);

  // READ: Load meetings from the PHP API. The API filters member records by session user ID.
  async function loadMeetings() {
    setLoading(true);
    try {
      const response = await fetch('/api/meetings.php', { credentials: 'include' });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to load meetings.');
      setMeetings(data.meetings || []);
      setMessage('');
    } catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadMeetings(); }, []);

  function updateField(event) { setForm({ ...form, [event.target.name]: event.target.value }); }

  // CREATE OR UPDATE: Only the secretary sees this form; PHP also checks the role.
  async function saveMeeting(event) {
    event.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const body = { ...form, meeting_id: editingId, meeting_date: form.meeting_date.replace('T', ' ') + ':00' };
    try {
      const response = await fetch('/api/meetings.php', { method, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to save meeting.');
      setMessage(data.message);
      setForm(emptyForm);
      setEditingId(null);
      await loadMeetings();
    } catch (error) { setMessage(error.message); }
  }

  // EDIT: Put the selected meeting details into the form.
  function editMeeting(meeting) {
    setEditingId(meeting.meeting_id);
    setForm({ title: meeting.title, meeting_date: meeting.meeting_date.replace(' ', 'T').slice(0, 16), location: meeting.location, minutes: meeting.minutes || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // DELETE: Ask for confirmation before removing a meeting.
  async function deleteMeeting(id) {
    if (!window.confirm('Are you sure you want to delete this meeting?')) return;
    try {
      const response = await fetch('/api/meetings.php', { method: 'DELETE', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ meeting_id: id }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to delete meeting.');
      setMessage(data.message);
      await loadMeetings();
    } catch (error) { setMessage(error.message); }
  }

  return <section>
    <h2 className="fw-bold mb-2">{isSecretary ? 'Meetings' : 'My Meetings & Schedules'}</h2>
    <p className="text-muted mb-4">{isSecretary ? 'Manage meeting schedules and minutes.' : 'These are the meetings you are listed as having attended.'}</p>
    {message && <div className="alert alert-info">{message}</div>}

    {isSecretary && <div className="card border-0 shadow-sm mb-4"><div className="card-body p-4">
      <h5 className="fw-bold mb-3">{editingId ? 'Edit Meeting' : 'Create New Meeting'}</h5>
      <form onSubmit={saveMeeting}>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label">Meeting Title</label><input className="form-control" name="title" value={form.title} onChange={updateField} required /></div>
          <div className="col-md-6"><label className="form-label">Date and Time</label><input type="datetime-local" className="form-control" name="meeting_date" value={form.meeting_date} onChange={updateField} required /></div>
          <div className="col-md-6"><label className="form-label">Location</label><input className="form-control" name="location" value={form.location} onChange={updateField} required /></div>
          <div className="col-md-6"><label className="form-label">Meeting Minutes</label><textarea className="form-control" name="minutes" rows="2" value={form.minutes} onChange={updateField} /></div>
          <div className="col-12 d-flex flex-wrap gap-2">
            <button className="btn btn-primary" type="submit">{editingId ? 'Save Changes' : 'Create Meeting'}</button>
            {editingId && <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </div>
        </div>
      </form>
    </div></div>}

    {loading ? <p className="text-center py-4">Loading meetings...</p> : meetings.length === 0 ? <div className="alert alert-secondary">No meetings found.</div> :
      <div className="row g-3">{meetings.map((meeting) => <div className="col-lg-6" key={meeting.meeting_id}><div className="card border-0 shadow-sm h-100"><div className="card-body p-4 d-flex flex-column">
        <h5 className="fw-bold">{meeting.title}</h5>
        <p className="text-muted mb-2">{new Date(meeting.meeting_date.replace(' ', 'T')).toLocaleString()}</p>
        <p className="mb-2"><strong>Location:</strong> {meeting.location}</p>
        <p className="mb-3"><strong>Minutes:</strong> {meeting.minutes || 'No minutes available.'}</p>
        {!isSecretary && <p className="mb-3"><strong>Attendance:</strong> <span className={`badge ${Number(meeting.attended) === 1 ? 'bg-success' : 'bg-secondary'}`}>{Number(meeting.attended) === 1 ? 'Attended' : 'Scheduled'}</span></p>}
        {isSecretary && <div className="mt-auto d-flex flex-wrap gap-2"><button className="btn btn-outline-primary" onClick={() => editMeeting(meeting)}>Edit</button><button className="btn btn-outline-danger" onClick={() => deleteMeeting(meeting.meeting_id)}>Delete</button></div>}
      </div></div></div>)}</div>}
  </section>;
}

export default Meetings;
