
import { useEffect, useState } from 'react';

// ACTION ITEMS: Loads tasks and lets the secretary manage them while members update their own task status.
function ActionItems({ role }) {
  const isSecretary = role === 'secretary';
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [formMessage, setFormMessage] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
  meeting_id: '',
  owner_id: '',
  task_description: '',
  due_date: '',
  status: 'pending',
});
  const [formData, setFormData] = useState({
    meeting_id: '',
    owner_id: '',
    task_description: '',
    due_date: '',
  });
  

  async function fetchActionItems() {
    try {
      const response = await fetch(
        '/api/action_items.php',
        {
          method: 'GET',
          credentials: 'include',
        }
      );

      const data = await response.json();

      if (data.success) {
        setActionItems(data.action_items || []);
        setMessage('');
      } else {
        setMessage(data.message || 'Unable to load action items.');
      }
    } catch (error) {
      setMessage('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchActionItems();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }


async function handleDelete(actionId) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this action item?'
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(
      '/api/action_items.php',
      {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action_id: actionId,
        }),
      }
    );

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      await fetchActionItems();
    } else {
      alert(data.message || 'Unable to delete action item.');
    }
  } catch (error) {
    alert('Unable to connect to the server.');
  }
}

  // ==========================================
  // HANDLE EDIT ACTION ITEM
  // Loads the selected action item's information
  // ==========================================
  function handleEdit(item) {
    setEditingId(item.action_id);

    setEditData({
      meeting_id: item.meeting_id,
      owner_id: item.owner_id,
      task_description: item.task_description,
      due_date: item.due_date,
      status: item.status || 'pending',
    });
  }

  // ==========================================
  // HANDLE EDIT FORM CHANGES
  // Updates the values when editing an action item
  // ==========================================
  function handleEditChange(event) {
    const { name, value } = event.target;

    setEditData({
      ...editData,
      [name]: value,
    });
  }

  // ==========================================
  // HANDLE UPDATE ACTION ITEM
  // Sends the edited information to the PHP API
  // ==========================================
  async function handleUpdate(event) {
    event.preventDefault();

    try {
      const response = await fetch(
        '/api/action_items.php',
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action_id: Number(editingId),
            meeting_id: Number(editData.meeting_id),
            owner_id: Number(editData.owner_id),
            task_description: editData.task_description.trim(),
            due_date: editData.due_date,
            status: editData.status,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert(data.message);
        setEditingId(null);
        await fetchActionItems();
      } else {
        alert(data.message || 'Unable to update action item.');
      }
    } catch (error) {
      alert('Unable to connect to the server.');
    }
  }


  async function handleSubmit(event) {
    event.preventDefault();
    setFormMessage('');

    try {
      const response = await fetch(
        '/api/action_items.php',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            meeting_id: Number(formData.meeting_id),
            owner_id: Number(formData.owner_id),
            task_description: formData.task_description,
            due_date: formData.due_date,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormMessage(data.message);

        setFormData({
          meeting_id: '',
          owner_id: '',
          task_description: '',
          due_date: '',
        });

        await fetchActionItems();
      } else {
        setFormMessage(data.message || 'Unable to create action item.');
      }
    } catch (error) {
      setFormMessage('Unable to connect to the server.');
    }
  }

  if (loading) {
    return <p className="text-center mt-5">Loading action items...</p>;
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-2">Action Items</h2>

      <p className="text-muted mb-4">
        {isSecretary ? 'View and manage tasks assigned during meetings.' : 'View-only list of action items assigned to your account.'}
      </p>

      {isSecretary && <div className="card border-0 shadow-sm mb-4">
       <div className="card-body p-4 d-flex flex-column h-100">
          <h5 className="fw-bold mb-3">Create New Action Item</h5>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Meeting ID</label>
              <input
                type="number"
                className="form-control"
                name="meeting_id"
                min="1"
                value={formData.meeting_id}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Assigned User ID</label>
              <input
                type="number"
                className="form-control"
                name="owner_id"
                min="1"
                value={formData.owner_id}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Task Description</label>
              <textarea
                className="form-control"
                name="task_description"
                value={formData.task_description}
                onChange={handleChange}
                rows="3"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-control"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Create Action Item
            </button>
          </form>

          {formMessage && (
            <div className="alert alert-info mt-3 mb-0">
              {formMessage}
            </div>
          )}
        </div>
      </div>}

      {message && (
        <div className="alert alert-danger">{message}</div>
      )}

      {!message && actionItems.length === 0 ? (
        <div className="alert alert-info">
          No action items found.
        </div>
      ) : (
        !message && (
          <div className="row g-4">
            {actionItems.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.action_id}>
                <div className="card shadow-sm border-0 h-100">
                  <div className="card-body p-4 d-flex flex-column" style={{ minHeight: "350px" }}>
                    <h5 className="fw-bold">
                      {item.task_description}
                    </h5>

                    <p className="text-muted mb-2">
                      Meeting: {item.meeting_title}
                    </p>

                    <p className="mb-2">
                      Assigned to: {item.assigned_to}
                    </p>

                    <p className="mb-2">
                      Due date: {item.due_date}
                    </p>

                    <span className="badge bg-light text-dark border">
  {item.display_status || item.status}
</span>

{isSecretary && <div className="mt-auto pt-4 d-flex align-items-center gap-2">
  <button
    type="button"
    className="btn btn-outline-success btn-sm text-dark"
    onClick={() => handleEdit(item)}
  >
    Edit
  </button>

  <button
    type="button"
    className="btn btn-outline-danger btn-sm"
    onClick={() => handleDelete(item.action_id)}
  >
    Delete
  </button>
</div>}

{isSecretary && editingId === item.action_id && (
  <form onSubmit={handleUpdate} className="mt-3 border-top pt-3">
    <h6 className="fw-bold mb-3">Edit Action Item</h6>

    <div className="mb-2">
      <label className="form-label">Meeting ID</label>
      <input
        type="number"
        name="meeting_id"
        className="form-control"
        value={editData.meeting_id}
        onChange={handleEditChange}
        required
      />
    </div>

    <div className="mb-2">
      <label className="form-label">Assigned User ID</label>
      <input
        type="number"
        name="owner_id"
        className="form-control"
        value={editData.owner_id}
        onChange={handleEditChange}
        required
      />
    </div>

    <div className="mb-2">
      <label className="form-label">Task Description</label>
      <textarea
        name="task_description"
        className="form-control"
        value={editData.task_description}
        onChange={handleEditChange}
        required
      />
    </div>

    <div className="mb-3">
      <label className="form-label">Due Date</label>
      <input
        type="date"
        name="due_date"
        className="form-control"
        value={editData.due_date}
        onChange={handleEditChange}
        required
      />
    </div>

    <div className="d-flex gap-2">
      <button
        type="submit"
        className="btn btn-outline-success btn-sm text-dark"
      >
        Save Changes
      </button>

      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => setEditingId(null)}
      >
        Cancel
      </button>
    </div>
  </form>
)}
                    
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export default ActionItems;
