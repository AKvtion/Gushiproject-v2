const TOKEN_KEY = 'token'
const USERNAME_KEY = 'username'

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function getToken() {
  const storage = getStorage()
  return storage ? storage.getItem(TOKEN_KEY) || '' : ''
}

export function getUsername() {
  const storage = getStorage()
  return storage ? storage.getItem(USERNAME_KEY) || '' : ''
}

export function saveSession({ token, username }) {
  const storage = getStorage()
  if (!storage) return

  if (token) storage.setItem(TOKEN_KEY, String(token))
  if (username) storage.setItem(USERNAME_KEY, String(username))
}

export function clearSession() {
  const storage = getStorage()
  if (!storage) return

  // 只清除本应用自己的会话数据，不影响同源下的其他应用。
  storage.removeItem(TOKEN_KEY)
  storage.removeItem(USERNAME_KEY)
}

export function hasSession() {
  return Boolean(getToken())
}
