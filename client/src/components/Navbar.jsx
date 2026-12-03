import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';


export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  // Hide the navbar on unauthenticated views
  if (!user) return null;

  // Map each role to its default landing route
  const home = { ADMIN: '/admin', USER: '/stores', OWNER: '/owner' }[user.role];

  return (
    <header className="navbar">
      <strong>Store Ratings</strong>
      <nav>
        <Link to={home}>Home</Link>
        {/* Only normal users and store owners get the Change Password link in the navbar */}
        {user.role !== 'ADMIN' && <Link to="/password">Change Password</Link>}
        {/* Clear auth state before redirecting to the login page */}
        <button onClick={() => { logout(); nav('/login'); }}>Logout</button>
      </nav>
    </header>
  );
}
