// Social sign-in for the onboarding Account step.
//
// ADSYNC is a static front end with no auth backend yet, so this uses each provider's own
// browser SDK (popup flow). Only *public* client identifiers are read from the environment;
// no secret ever ships to the browser. See README › "Google & Apple sign-in" for setup.
//
//   VITE_GOOGLE_CLIENT_ID    OAuth 2.0 Web client ID (Google Cloud console)
//   VITE_APPLE_CLIENT_ID     Sign in with Apple Services ID (Apple Developer)
//   VITE_APPLE_REDIRECT_URI  Return URL registered for that Services ID (same origin as the site)
//
// The profile returned here is used to prefill the form. Before the account is created for real,
// a backend must verify the provider token (Google: tokeninfo / ID token; Apple: id_token
// signature against Apple's public keys). Nothing here treats the user as signed in to ADSYNC.

const env = import.meta.env
const GOOGLE_ID = (env.VITE_GOOGLE_CLIENT_ID || '').trim()
const APPLE_ID = (env.VITE_APPLE_CLIENT_ID || '').trim()
const APPLE_REDIRECT = (env.VITE_APPLE_REDIRECT_URI || '').trim()

export const PROVIDERS = {
  google: { id: 'google', name: 'Google', configured: Boolean(GOOGLE_ID) },
  apple: { id: 'apple', name: 'Apple', configured: Boolean(APPLE_ID && APPLE_REDIRECT) },
}

// Typed errors so the UI can tell a cancel apart from a real failure.
export class AuthError extends Error {
  constructor(kind, message) { super(message); this.kind = kind }
}

const scripts = {}
function loadScript(src) {
  if (!scripts[src]) {
    scripts[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = src; s.async = true
      s.onload = resolve
      s.onerror = () => { delete scripts[src]; reject(new AuthError('network', 'Couldn’t reach the sign-in service. Check your connection and try again.')) }
      document.head.appendChild(s)
    })
  }
  return scripts[src]
}

function decodeJwt(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(atob(part).split('').map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''))
    return JSON.parse(json)
  } catch { return {} }
}

// ---------- Google: Google Identity Services token client + userinfo ----------
async function google() {
  await loadScript('https://accounts.google.com/gsi/client')
  const oauth = window.google?.accounts?.oauth2
  if (!oauth) throw new AuthError('network', 'Google sign-in didn’t load. Try again.')
  const token = await new Promise((resolve, reject) => {
    const client = oauth.initTokenClient({
      client_id: GOOGLE_ID,
      scope: 'openid email profile',
      callback: (r) => (r.error ? reject(new AuthError(r.error === 'access_denied' ? 'cancelled' : 'failed', r.error_description || 'Google didn’t complete the sign-in.')) : resolve(r.access_token)),
      error_callback: (e) => reject(
        e?.type === 'popup_closed' ? new AuthError('cancelled', 'Google sign-in was closed before it finished.')
          : e?.type === 'popup_failed_to_open' ? new AuthError('blocked', 'Your browser blocked the Google window. Allow pop-ups for this site and try again.')
            : new AuthError('failed', 'Google sign-in didn’t complete.'),
      ),
    })
    client.requestAccessToken({ prompt: 'select_account' })
  })
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new AuthError('failed', 'Signed in, but Google didn’t share your profile. Try again.')
  const p = await res.json()
  if (!p.email) throw new AuthError('failed', 'Google didn’t share an email address for this account.')
  if (p.email_verified === false) throw new AuthError('failed', 'That Google account’s email isn’t verified yet.')
  return { provider: 'google', name: p.name || [p.given_name, p.family_name].filter(Boolean).join(' '), email: p.email, picture: p.picture || '' }
}

// ---------- Apple: Sign in with Apple JS (popup) ----------
async function apple() {
  await loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js')
  const auth = window.AppleID?.auth
  if (!auth) throw new AuthError('network', 'Apple sign-in didn’t load. Try again.')
  auth.init({ clientId: APPLE_ID, scope: 'name email', redirectURI: APPLE_REDIRECT, usePopup: true, state: crypto.randomUUID?.() })
  let r
  try {
    r = await auth.signIn()
  } catch (e) {
    const code = e?.error || ''
    if (code === 'popup_closed_by_user' || code === 'user_cancelled_authorize') throw new AuthError('cancelled', 'Apple sign-in was closed before it finished.')
    if (code === 'popup_blocked_by_browser') throw new AuthError('blocked', 'Your browser blocked the Apple window. Allow pop-ups for this site and try again.')
    throw new AuthError('failed', 'Apple sign-in didn’t complete.')
  }
  const claims = decodeJwt(r?.authorization?.id_token || '')
  // Apple sends the name only the first time a user authorises the app.
  const n = r?.user?.name
  const email = r?.user?.email || claims.email || ''
  if (!email) throw new AuthError('failed', 'Apple didn’t share an email address. Try again and allow email sharing.')
  return { provider: 'apple', name: n ? [n.firstName, n.lastName].filter(Boolean).join(' ') : '', email, picture: '' }
}

export function signInWith(id) {
  const p = PROVIDERS[id]
  if (!p?.configured) {
    return Promise.reject(new AuthError('unconfigured', `${p?.name ?? 'This'} sign-in isn’t set up on this site yet. Use your email and a password below.`))
  }
  return id === 'google' ? google() : apple()
}
