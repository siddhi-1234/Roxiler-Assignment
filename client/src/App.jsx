import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ChangePassword from './pages/ChangePassword';
import Admin from './pages/Admin';
import UserStores from './pages/UserStores';
import Owner from './pages/Owner';

const HOME = { ADMIN: '/admin', USER: '/stores', OWNER: '/owner' };

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to={HOME[user.role]} /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to={HOME[user.role]} /> : <Signup />} />
          <Route path="/admin" element={<Protected roles={['ADMIN']}><Admin /></Protected>} />
          <Route path="/stores" element={<Protected roles={['USER']}><UserStores /></Protected>} />
          <Route path="/owner" element={<Protected roles={['OWNER']}><Owner /></Protected>} />
          <Route path="/password" element={<Protected roles={['USER', 'OWNER', 'ADMIN']}><ChangePassword /></Protected>} />
          <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} />} />
        </Routes>
      </main>
    </>
  );
}
