import { useState } from 'react';
import Dashboard from './Dashboard.jsx';

// LOGIN: Connects the user to the PHP session and checks the account role.
function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const response = await fetch('/api/_auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Login failed.');
      setUser(data.user);
      setPassword('');
    } catch (error) {
      setMessage(error.message || 'Unable to connect to the server. Check XAMPP.');
    } finally {
      setLoading(false);
    }
  }

  // Logout clears the PHP session, then returns the user to the login screen.
  async function handleLogout() {
    // LOGOUT: End the PHP session and always return the browser to the login screen.
    setLoggingOut(true);
    try {
      const response = await fetch('/api/logout.php', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('The server could not confirm logout.');
      }
    } catch (error) {
      // Clear the local session view even if the network request fails.
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
      setUsername('');
      setPassword('');
      setMessage('You have been logged out.');
      setLoggingOut(false);
    }
  }

  if (user) return <Dashboard user={user} onLogout={handleLogout} loggingOut={loggingOut} />;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div className="card shadow border-0 rounded-4 p-4 login-card">
        <div className="card-body">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-primary">KatikitLumina</h2>
            <p className="text-muted">Meeting Minutes and Action Items</p>
          </div>
          <h4 className="fw-semibold mb-2">Welcome Back!</h4>
          <p className="text-muted mb-4">Sign in to access your account.</p>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input className="form-control form-control-lg" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" required />
            </div>
            <div className="mb-4">
              <label className="form-label">Password</label>
              <input type="password" className="form-control form-control-lg" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            </div>
            <button className="btn btn-primary btn-lg w-100" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
          </form>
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
                Password: <strong>1234</strong>
              </p>
            </div>
          {message && <div className="alert alert-info mt-3 mb-0">{message}</div>}
          <p className="text-center text-muted small mt-4 mb-0">KatikitLumina © 202634</p>
        </div>
      </div>
    </div>
  );
}

export default App;
