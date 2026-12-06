async function requestAuth(path, options = {}) {
  const response = await fetch(`/api/auth/${path}`, {
    credentials: 'same-origin',
    ...options,
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The authentication service is unavailable. Please try again.');
  }

  if (!response.ok) {
    throw new Error(result.error || 'Authentication failed. Please try again.');
  }

  return result;
}

export async function authenticate(path, data) {
  const result = await requestAuth(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return result.user;
}

export async function getCurrentUser(signal) {
  const result = await requestAuth('me', { signal });
  return result.user;
}

export async function logout() {
  await requestAuth('logout', { method: 'POST' });
}
