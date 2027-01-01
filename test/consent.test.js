const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const bcrypt = require('bcrypt');
const { io } = require('socket.io-client');
const { saveAccountStore } = require('../account-store');

const PORT = 5500 + (process.pid % 400);
const baseUrl = `http://127.0.0.1:${PORT}`;

test('age consent is required and private messages can be reported', { timeout: 30000 }, async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-consent-'));
  const accountsFile = path.join(directory, 'accounts.json');
  saveAccountStore(accountsFile, new Map([
    ['boss', { username: 'boss', passwordHash: await bcrypt.hash('old4', 4), role: 'owner' }]
  ]));
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT), CHAT_ACCOUNTS_FILE: accountsFile, CHAT_WEEKLY_CHALLENGE_FILE: path.join(directory, 'weekly.json') }
  });
  const sockets = [];
  t.after(() => {
    sockets.forEach((socket) => socket.disconnect());
    server.kill();
  });
  await new Promise((resolve) => server.stdout.on('data', (data) => {
    if (String(data).includes('running')) resolve();
  }));
  const post = async (url, body) => {
    const response = await fetch(baseUrl + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  };
  const saved = (name) => JSON.parse(fs.readFileSync(accountsFile, 'utf8')).accounts.find((account) => account.username === name);

  const password = 'dlhe-heslo-1';
  const incomplete = [{}, { ageGroup: 'under16' }, { ageGroup: 'under16', parentConsent: 'true' }, { ageGroup: 'dieta', parentConsent: true }];
  for (const consent of incomplete) {
    for (const [url, body] of [['/api/enter', { username: 'hostik', password: '' }], ['/api/enter', { username: 'dieta1', password }], ['/api/register', { username: 'dieta1', password }]]) {
      const refused = await post(url, { ...body, ...consent });
      assert.equal(refused.status, 428);
      assert.equal(refused.body.code, 'consent_required');
      assert.equal(refused.body.token, undefined);
    }
  }
  assert.equal(saved('dieta1'), undefined);

  const child = await post('/api/register', { username: 'dieta1', password, ageGroup: 'under16', parentConsent: true });
  assert.equal(child.status, 200);
  assert.equal(saved('dieta1').consent.ageGroup, 'under16');
  assert.equal(saved('dieta1').consent.parentConsent, true);
  assert.ok(Date.parse(saved('dieta1').consent.at));
  assert.equal((await post('/api/enter', { username: 'dieta1', password })).status, 200, 'the answer is remembered');

  // An account from before the update is asked once, and only after the right password.
  assert.equal((await post('/api/enter', { username: 'boss', password: 'zle' })).status, 400);
  assert.equal((await post('/api/enter', { username: 'boss', password: 'old4' })).status, 428);
  const boss = await post('/api/enter', { username: 'boss', password: 'old4', ageGroup: '16plus' });
  assert.equal(boss.body.role, 'owner');
  assert.equal(saved('boss').role, 'owner');

  const other = await post('/api/register', { username: 'pisal', password, ageGroup: '16plus' });
  const cudzi = await post('/api/register', { username: 'cudzi', password, ageGroup: '16plus' });
  async function join({ body }) {
    const socket = io(baseUrl, { auth: { token: body.token }, transports: ['websocket'], reconnection: false });
    sockets.push(socket);
    socket.notices = [];
    socket.on('system-message', (text) => socket.notices.push(text));
    await new Promise((resolve) => socket.once('connect', resolve));
    const joined = new Promise((resolve) => socket.once('load-messages', resolve));
    socket.emit('join', { username: body.username });
    await joined;
    return socket;
  }
  const [bossSocket, childSocket, writer, stranger] = [await join(boss), await join(child), await join(other), await join(cudzi)];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const incoming = new Promise((resolve) => childSocket.on('receive-private-message', (message) => message.from === 'pisal' && resolve(message)));
  writer.emit('send-private-message', { to: childSocket.id, text: 'kde byvas' });
  const message = await incoming;
  stranger.emit('report-message', { private: true, messageId: message.id });
  writer.emit('report-message', { private: true, messageId: message.id });
  await wait(150);
  assert.equal(bossSocket.notices.some((text) => text.includes('Nahlásenie')), false, 'only the recipient can report it');
  childSocket.emit('report-message', { private: true, messageId: message.id, username: 'boss', text: 'vymyslene' });
  await wait(150);
  const report = bossSocket.notices.find((text) => text.includes('Nahlásenie'));
  assert.match(report, /dieta1 nahlásil správu od pisal/);
  assert.match(report, /kde byvas/);

  // The ignore notice carries the real sender, not a made-up name.
  stranger.emit('notify-ignored', { targetName: 'dieta1', byName: 'podvrhnuty text' });
  await wait(150);
  assert.ok(childSocket.notices.some((text) => text.includes('cudzi udelil')));
  assert.equal(childSocket.notices.some((text) => text.includes('podvrhnuty')), false);
});
