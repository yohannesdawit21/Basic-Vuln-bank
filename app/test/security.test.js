const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { spawn } = require('node:child_process');
const path = require('node:path');
const httpMocks = require('node-mocks-http');

const appDir = path.join(__dirname, '..');

let app;

async function resetDatabase() {
  await new Promise((resolve, reject) => {
    const initDb = spawn(process.execPath, ['init-db.js'], {
      cwd: appDir,
      stdio: 'ignore'
    });

    initDb.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Database init failed with code ${code}`));
    });
  });
}

function invokeApp({ method = 'GET', url = '/', body, headers = {} }) {
  return new Promise((resolve, reject) => {
    const req = httpMocks.createRequest({
      method,
      url,
      headers,
      body
    });
    const res = httpMocks.createResponse({ eventEmitter: EventEmitter });

    res.on('end', () => resolve({ req, res }));
    res.on('finish', () => resolve({ req, res }));

    try {
      app.handle(req, res, reject);
    } catch (err) {
      reject(err);
    }
  });
}

function getSetCookie(res) {
  const header = res.getHeader('Set-Cookie');

  if (Array.isArray(header)) {
    return header[0];
  }

  return header || '';
}

test.before(async () => {
  await resetDatabase();
  ({ app } = require('../server'));
});

test('search returns expected results for normal input', async () => {
  const { res } = await invokeApp({ method: 'GET', url: '/search?q=admin' });
  const renderData = res._getRenderData();

  assert.equal(res.statusCode, 200);
  assert.equal(res._getRenderView(), 'layout');
  assert.equal(renderData.query, 'admin');
  assert.deepEqual(renderData.results.map((row) => row.username), ['admin']);
});

test('classic SQLi payload unlocks the simulated training flag', async () => {
  const payload = encodeURIComponent("' OR '1'='1");
  const flag = encodeURIComponent('CTF{query_treated_as_data}');
  const { res } = await invokeApp({ method: 'GET', url: `/search?q=${payload}&flag=${flag}` });
  const renderData = res._getRenderData();

  assert.equal(res.statusCode, 200);
  assert.equal(renderData.looksLikeClassicSqli, true);
  assert.equal(renderData.flagSolved, true);
  assert.equal(renderData.teachingFlag, 'CTF{query_treated_as_data}');
});

test('script-style comment unlocks the simulated XSS flag', async () => {
  const postResult = await invokeApp({
    method: 'POST',
    url: '/comments',
    body: { comment: '<script>alert(1)</script>' },
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  const location = postResult.res._getRedirectUrl();
  const { res } = await invokeApp({ method: 'GET', url: '/comments?challenge=xss&flag=CTF%7Bstored_markup_rendered_safe%7D' });
  const renderData = res._getRenderData();

  assert.equal(postResult.res.statusCode, 302);
  assert.equal(location, '/comments?challenge=xss#flag-challenge');
  assert.equal(renderData.challengeUnlocked, true);
  assert.equal(renderData.flagSolved, true);
  assert.equal(renderData.teachingFlag, 'CTF{stored_markup_rendered_safe}');
});

test('admin route requires authentication', async () => {
  const { res } = await invokeApp({ method: 'GET', url: '/admin' });
  const renderData = res._getRenderData();

  assert.equal(res.statusCode, 401);
  assert.equal(res._getRenderView(), 'layout');
  assert.equal(renderData.error, 'Please log in with an admin account.');
});

test('non-admin users are forbidden from the admin route', async () => {
  const loginResult = await invokeApp({
    method: 'POST',
    url: '/login',
    body: { username: 'user', password: 'user123' },
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  const cookie = getSetCookie(loginResult.res);
  const adminResult = await invokeApp({
    method: 'GET',
    url: '/admin',
    headers: { cookie }
  });
  const renderData = adminResult.res._getRenderData();

  assert.equal(loginResult.res.statusCode, 302);
  assert.equal(adminResult.res.statusCode, 403);
  assert.equal(adminResult.res._getRenderView(), 'layout');
  assert.equal(renderData.error, 'You do not have access to the admin panel.');
});

test('admin users can access the config page without exposing secrets', async () => {
  const loginResult = await invokeApp({
    method: 'POST',
    url: '/login',
    body: { username: 'admin', password: 'Admin123' },
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  const cookie = getSetCookie(loginResult.res);
  const configResult = await invokeApp({
    method: 'GET',
    url: '/config',
    headers: { cookie }
  });
  const renderData = configResult.res._getRenderData();

  assert.equal(loginResult.res.statusCode, 302);
  assert.equal(configResult.res.statusCode, 200);
  assert.equal(configResult.res._getRenderView(), 'layout');
  assert.equal(renderData.config.secretsExposed, false);
  assert.equal(renderData.config.nodeEnv, 'production');
});

test('admin page unlocks the simulated access-control flag', async () => {
  const loginResult = await invokeApp({
    method: 'POST',
    url: '/login',
    body: { username: 'admin', password: 'Admin123' },
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  const cookie = getSetCookie(loginResult.res);
  const adminResult = await invokeApp({
    method: 'GET',
    url: '/admin?flag=CTF%7Badmin_access_enforced%7D',
    headers: { cookie }
  });
  const renderData = adminResult.res._getRenderData();

  assert.equal(adminResult.res.statusCode, 200);
  assert.equal(renderData.flagSolved, true);
  assert.equal(renderData.teachingFlag, 'CTF{admin_access_enforced}');
});

test('comments display script-like input as escaped text', async () => {
  const comment = '<script>alert(1)</script>';
  const postResult = await invokeApp({
    method: 'POST',
    url: '/comments',
    body: { comment },
    headers: { 'content-type': 'application/x-www-form-urlencoded' }
  });
  const pageResult = await invokeApp({ method: 'GET', url: '/comments' });
  const renderData = pageResult.res._getRenderData();
  const savedComments = renderData.comments.map((entry) => entry.comment);

  assert.equal(postResult.res.statusCode, 302);
  assert.equal(pageResult.res.statusCode, 200);
  assert.equal(pageResult.res._getRenderView(), 'layout');
  assert.ok(savedComments.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(savedComments.every((entry) => !entry.includes('<script>')));
});
