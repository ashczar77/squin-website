import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readLink, passwordError, createAuth, usedLink, isPhone, appLink, explain} from './src/lib/auth-core.mjs';
const hash = 'a'.repeat(64);
test('only supported actions and valid hashes are accepted', () => {
  assert.equal(readLink('?type=invite&token_hash='+hash), null);
  assert.equal(readLink('?type=email&token_hash=short'), null);
  assert.equal(readLink('?type=recovery&token_hash='+hash).type, 'recovery');
});
test('the page only opens the app, never hands it a session', () => {
  assert.equal(appLink('app'), 'app://open');
  assert.equal(readLink('?type=email&token_hash='+hash+'&confirmation_url=x').native, undefined);
});
test('phones and used links are told apart', () => {
  assert.ok(isPhone('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'));
  assert.ok(isPhone('Mozilla/5.0 (Linux; Android 15; Pixel 9)'));
  assert.ok(!isPhone('Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0)'));
  assert.ok(usedLink('otp_expired'));
  assert.ok(!usedLink('over_request_rate_limit'));
});
test('loading and parsing do not consume a token', () => {
  let calls = 0;
  createAuth('public-test-key', () => {calls++;});
  readLink('?type=email&token_hash='+hash);
  assert.equal(calls, 0);
});
test('verify and password update send the correct scoped credentials', async () => {
  const calls = [];
  const auth = createAuth('public-test-key', async (url, options) => {
    calls.push({url, options});
    return {ok:true, json: async () => ({access_token:'session-fixture'})};
  });
  await auth.verify({hash, type:'recovery'});
  await auth.update('FixturePassword9!', 'session-fixture');
  assert.deepEqual(JSON.parse(calls[0].options.body), {token_hash:hash, type:'recovery'});
  assert.equal(calls[0].options.headers.Authorization, undefined);
  assert.equal(calls[1].options.headers.Authorization, 'Bearer session-fixture');
  assert.equal(calls[1].options.referrerPolicy, 'no-referrer');
  assert.equal(calls[1].options.credentials, 'omit');
});
test('failed updates reject rather than claim success or reveal server messages', async () => {
  const auth = createAuth('public-test-key', async () => ({ok:false,json:async()=>({code:'same_password',message:'sensitive server fixture'})}));
  await assert.rejects(auth.update('FixturePassword9!', 'session-fixture'), e => e.code === 'same_password' && !e.message.includes('sensitive'));
});
test('password strength and confirmation are required', () => {
  assert.ok(passwordError('weak', 'weak'));
  assert.ok(passwordError('FixturePassword9!', 'different'));
  assert.equal(passwordError('FixturePassword9!', 'FixturePassword9!'), null);
});
test('each fault has its own words, and the catch-all never blames the connection', () => {
  assert.match(explain('reset', 'same_password', 'App'), /current password/);
  assert.match(explain('reset', 'over_request_rate_limit', 'App'), /Wait a minute/);
  assert.match(explain('reset', 'otp_expired', 'App'), /reset email/);
  assert.match(explain('verify', 'otp_expired', 'App'), /verified your email/);
  assert.match(explain('verify', 'network', 'App'), /connection/);
  assert.doesNotMatch(explain('reset', 'something_new', 'App'), /connection/);
});
test('no answer is told apart from a refusal', async () => {
  const auth = createAuth('public-test-key', async () => { throw new TypeError('Load failed'); });
  await assert.rejects(auth.verify({hash: 'a'.repeat(40), type: 'email'}), e => e.code === 'network');
});
test('a used link is read from the real Supabase error shape', async () => {
  // What /verify answered for the second tap on December 19: the status as a
  // number in `code`, the reason in `error_code`.
  const auth = createAuth('public-test-key', async () => ({ok:false,json:async()=>({code:403,error_code:'otp_expired',msg:'Email link is invalid or has expired'})}));
  await assert.rejects(auth.verify({hash: 'a'.repeat(40), type: 'email'}), e => e.code === 'otp_expired' && usedLink(e.code));
});
