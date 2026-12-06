const ACCOUNTS_KEY = 'nikki_accounts';
const CURRENT_USER_KEY = 'nikki_current_user';
const POSTS_PREFIX = 'nikki_posts_';

export function getAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAccount(account) {
  const accounts = getAccounts();
  const existsIndex = accounts.findIndex(
    (a) =>
      a.email.toLowerCase() === account.email.toLowerCase() ||
      a.username.toLowerCase() === account.username.toLowerCase()
  );

  if (existsIndex >= 0) {
    accounts[existsIndex] = { ...accounts[existsIndex], ...account };
  } else {
    accounts.push(account);
  }
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return account;
}

export function findAccountByCredentials(identifier, password) {
  const accounts = getAccounts();
  const normalized = identifier.trim().toLowerCase();
  return accounts.find(
    (a) =>
      (a.email.toLowerCase() === normalized ||
        a.username.toLowerCase() === normalized) &&
      a.password === password
  );
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(CURRENT_USER_KEY);
    return;
  }
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function getUserPosts(userKey, fallbackPosts = []) {
  try {
    const raw = localStorage.getItem(`${POSTS_PREFIX}${userKey}`);
    return raw ? JSON.parse(raw) : fallbackPosts;
  } catch {
    return fallbackPosts;
  }
}

export function saveUserPosts(userKey, posts) {
  try {
    localStorage.setItem(`${POSTS_PREFIX}${userKey}`, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors for very large media
  }
}
