// The account page's logic, kept apart from the page so it can be tested. The email link carries a one-time token
// in the address's #fragment, which never reaches a server log; the page spends it only when the visitor taps.
export const endpoint = 'https://dioynjwmaehzpsctlioj.supabase.co';
/** Opens the app without signing anyone in: the app signs itself in when it comes back (see the app's auth screen). */
export const appLink = (scheme) => `${scheme}://open`;

export function readLink(fragment) {
  const p = new URLSearchParams(fragment);
  const type = p.get('type');
  const hash = p.get('token_hash');
  if (!['email', 'recovery'].includes(type) || !hash || !/^[a-zA-Z0-9_-]{20,256}$/.test(hash)) return null;
  return {type, hash};
}

export const isPhone = (userAgent) => /iPhone|iPad|iPod|Android/i.test(userAgent);

export function passwordError(password, confirmation) {
  if (password.length < 10 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password))
    return 'Use 10 or more characters, with upper and lowercase letters, a number and a symbol.';
  return password === confirmation ? null : 'The passwords do not match.';
}

/** A spent or old link: the server says otp_expired for both, so the words cover both. */
export const usedLink = (code) => code === 'otp_expired' || code === 'otp_disabled';

export function createAuth(apiKey, fetcher = fetch) {
  async function request(path, method, body, token) {
    const response = await fetcher(endpoint + '/auth/v1/' + path, {
      method, headers: {'Content-Type': 'application/json', apikey: apiKey,
        ...(token ? {Authorization: 'Bearer ' + token} : {})},
      body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
      cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit',
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error('Request rejected');
      error.code = data.code || data.error_code;
      throw error;
    }
    return data;
  }
  return {
    verify: link => request('verify', 'POST', {token_hash: link.hash, type: link.type}),
    update: (password, token) => request('user', 'PUT', {password}, token),
    logout: token => request('logout?scope=local', 'POST', {}, token).catch(() => {}),
  };
}
