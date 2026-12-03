const rules = {
  name: (v) => (v.length < 20 || v.length > 60 ? 'Name must be 20-60 characters' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email'),
  address: (v) => (!v ? 'Address is required' : v.length > 400 ? 'Max 400 characters' : ''),
  password: (v) =>
    v.length < 8 || v.length > 16 ? 'Password must be 8-16 characters'
    : !/[A-Z]/.test(v) ? 'Needs at least one uppercase letter'
    : !/[^A-Za-z0-9]/.test(v) ? 'Needs at least one special character' : '',
};
rules.newPassword = rules.password;
export const validate = (values, fields) =>
  Object.fromEntries(fields.map((f) => [f, rules[f](values[f] || '')]).filter(([, m]) => m));
