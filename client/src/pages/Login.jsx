import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import Field from '../components/Field';

// Login page for authenticating existing users across all roles
export default function Login() {
  const { login } = useAuth();
  const [v, setV] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    // Authenticate credentials and save the returned user/token in AuthContext
    try { const { data } = await api.post('/auth/login', v); login(data); }
    catch (err) { setMsg(errMsg(err)); }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Login</h2>
      <Field label="Email"><input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} required /></Field>
      <Field label="Password"><input type="password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} required /></Field>
      {/* Display authentication error returned by the API */}
      {msg && <p className="error">{msg}</p>}
      <button className="primary">Login</button>
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </form>
  );
}
