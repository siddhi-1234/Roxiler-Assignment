import { useState } from 'react';
import api, { errMsg } from '../api';
import { validate } from '../validators';
import Field from '../components/Field';

export default function ChangePassword() {
  const [v, setV] = useState({ currentPassword: '', newPassword: '' });
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState({ text: '', ok: false });
  const submit = async (e) => {
    e.preventDefault();
    const er = validate(v, ['newPassword']);
    setErrs(er);
    if (Object.keys(er).length) return;
    try {
      await api.put('/auth/password', v);
      setMsg({ text: 'Password updated', ok: true });
      setV({ currentPassword: '', newPassword: '' });
    } catch (err) { setMsg({ text: errMsg(err), ok: false }); }
  };
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Update password</h2>
      <Field label="Current password"><input type="password" value={v.currentPassword} onChange={(e) => setV({ ...v, currentPassword: e.target.value })} required /></Field>
      <Field label="New password (8-16, 1 uppercase, 1 special)" error={errs.newPassword}><input type="password" value={v.newPassword} onChange={(e) => setV({ ...v, newPassword: e.target.value })} /></Field>
      {msg.text && <p className={msg.ok ? 'success' : 'error'}>{msg.text}</p>}
      <button className="primary">Update</button>
    </form>
  );
}
