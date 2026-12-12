async function request(path, body, method = 'POST') {
  const res = await fetch(`/api/auth/${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(data?.message || 'Cannot reach the server. Check that the backend is running.');
  }
  return data;
}

// The backend expects the plain password in a field named passwordHash.
export async function register({ name, email, password }) {
  const data = await request('register', { name, email, passwordHash: password, role: 'USER' });
  // Some backend errors arrive with status 200, so also check for the user.
  if (!data.user) throw new Error(data.message);
}

export async function login({ email, password }) {
  const data = await request('login', { email, passwordHash: password });
  if (!data.user) throw new Error(data.message);
  return data.user;
}

export const logout = () => request('logout');
export const checkSession = () => request('only-me', null, 'GET');
