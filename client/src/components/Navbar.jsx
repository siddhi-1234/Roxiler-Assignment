import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  if (!user) return null;
  const home = { ADMIN: '/admin', USER: '/stores', OWNER: '/owner' }[user.role];
  return (
    <header className="navbar">
      <strong>Store Ratings</strong>
      <nav>
        <Link to={home}>Home</Link>
        {user.role !== 'ADMIN' && <Link to="/password">Change Password</Link>}
        <button onClick={() => { logout(); nav('/login'); }}>Logout</button>
      </nav>
    </header>
  );
}
