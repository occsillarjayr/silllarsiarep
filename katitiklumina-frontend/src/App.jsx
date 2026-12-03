
import { useState } from 'react';
import Dashboard from './Dashboard.jsx';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost/it304-3a-sillar-romoe-jr/api/_auth.php',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            username: username,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
      } else {
        setMessage(data.message || 'Login failed.');
      }
    } catch (error) {
      setMessage('Unable to connect to the server. Check XAMPP.');
    } finally {
      setLoading(false);
    }
  }

  // Show Dashboard after successful login
  if (user) {
    return <Dashboard user={user} />;
  }

  // Show Login Page
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div
        className="card shadow border-0 rounded-4 p-4"
        style={{ maxWidth: '450px', width: '100%' }}
      >
        <div className="card-body">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-primary">KatikitLumina</h2>
            <p className="text-muted">
              Meeting Minutes and Action Items
            </p>
          </div>

          <h4 className="fw-semibold mb-2">Welcome Back!</h4>
          <p className="text-muted mb-4">
            Sign in to access your account.
          </p>

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter your username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control form-control-lg"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {message && (
            <div className="alert alert-info mt-3">
              {message}
            </div>
          )}

          <div className="bg-light rounded-3 p-3 mt-4">
            <h6 className="fw-bold mb-3">
              Demo Account Credentials
            </h6>

            <div className="mb-3">
              <span className="badge bg-primary mb-2">
                Secretary Account
              </span>
              <p className="small mb-1">
                Username: <strong>sec_ana</strong>
              </p>
              <p className="small mb-0">
                Password: <strong>1234</strong>
              </p>
            </div>

            <hr />

            <div>
              <span className="badge bg-success mb-2">
                Member Account
              </span>
              <p className="small mb-1">
                Username: <strong>mem_ben</strong>
              </p>
              <p className="small mb-0">
                Password: <strong>Verify your test password</strong>
              </p>
            </div>

            <p className="text-muted small mt-3 mb-0">
              For instructor demonstration only.
            </p>
          </div>

          <p className="text-center text-muted small mt-4 mb-0">
            KatitikLumina © 2026
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
