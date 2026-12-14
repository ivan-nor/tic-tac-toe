export const SESSION_KEY = 'session'

type StoredSession = { login: string; password: string }

export function loadSession(): StoredSession | null {
  try {
    const parsed = JSON.parse(
      sessionStorage.getItem(SESSION_KEY) ?? '',
    ) as StoredSession
    if (!parsed?.login?.trim() || typeof parsed.password !== 'string') {
      throw new Error()
    }
    return { login: parsed.login.trim(), password: parsed.password }
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function saveSession(session: StoredSession) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      login: session.login.trim(),
      password: session.password,
    }),
  )
}

export function clearStoredSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function resolveSessionLogin(): string | null {
  return loadSession()?.login ?? null
}

export function getBasicAuthHeader(): string | null {
  const session = loadSession()
  return session
    ? `Basic ${btoa(`${session.login}:${session.password}`)}`
    : null
}
