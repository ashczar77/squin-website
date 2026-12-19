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

/**
 * What went wrong, in words for the action the person took. `name` is the app's name. Each known fault has its
 * own message; anything else gets the catch-all, which never blames the connection.
 */
export function explain(action, code, name) {
  if (usedLink(code)) {
    return action === 'reset'
      ? `This link has expired or was already used. If you changed your password, sign in to ${name} with the new one. If not, ask ${name} for a new reset email.`
      : `This link has expired or was already used. If you have verified your email, just sign in to ${name}. If not, ask ${name} for a new email.`;
  }
  switch (code) {
    case 'network':
      return 'We could not reach the server. Check your connection and try again.';
    case 'timeout':
      return 'The server took too long to answer. Try again.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many tries in a short time. Wait a minute, then try again.';
    case 'same_password':
      return 'That is your current password. Choose a different one.';
    case 'weak_password':
      return 'That password is too easy to guess. Use 10 or more characters, with upper and lowercase letters, a number and a symbol.';
    case 'session_not_found':
    case 'session_expired':
    case 'bad_jwt':
    case 'reauthentication_needed':
      return 'This page waited too long. Open the link from your email again.';
    case 'user_not_found':
    case 'user_banned':
      return 'This account is not available. Contact support if you need help.';
    default:
      return 'Something went wrong on our side. Try again in a minute, or contact support if it keeps happening.';
  }
}

export function createAuth(apiKey, fetcher = fetch) {
  async function request(path, method, body, token) {
    let response;
    try {
      response = await fetcher(endpoint + '/auth/v1/' + path, {
        method, headers: {'Content-Type': 'application/json', apikey: apiKey,
          ...(token ? {Authorization: 'Bearer ' + token} : {})},
        body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
        cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit',
      });
    } catch (cause) {
      // No answer at all: the connection, or the 20-second limit.
      const error = new Error('No response');
      error.code = cause && cause.name === 'TimeoutError' ? 'timeout' : 'network';
      throw error;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error('Request rejected');
      // Supabase sends the HTTP status as a number in `code` and the
      // reason in `error_code` (for example {code: 403, error_code:
      // "otp_expired"}): the reason decides the message (December 19: the
      // number won, so a used link read "Something went wrong").
      error.code = data.error_code || (typeof data.code === 'string' ? data.code : undefined);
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
