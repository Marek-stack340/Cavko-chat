const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const bcrypt = require('bcrypt');
const { io } = require('socket.io-client');

const PORT = 4900 + (process.pid % 500);
const baseUrl = `http://127.0.0.1:${PORT}`;
const next = (socket, event) => new Promise((resolve) => socket.once(event, resolve));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('messages, statistics and passwords stay private', { timeout: 30000 }, async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-privacy-'));
  const accountsFile = path.join(directory, 'accounts.json');
  const { saveAccountStore } = require('../account-store');
  saveAccountStore(accountsFile, new Map([
    ['boss', { username: 'boss', passwordHash: await bcrypt.hash('old4', 4), role: 'owner' }],
    ['helper', { username: 'helper', passwordHash: await bcrypt.hash('old5', 4), role: 'moderator' }]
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
      body: JSON.stringify({ ageGroup: '16plus', ...body })
    });
    return { status: response.status, body: await response.json() };
  };
  // Records every event, so a leak of any kind shows up.
  async function connect(token) {
    const socket = io(baseUrl, { auth: { token }, transports: ['websocket'], reconnection: false });
    socket.seen = [];
    socket.onAny((event, data) => socket.seen.push([event, data]));
    sockets.push(socket);
    await next(socket, 'connect');
    return socket;
  }
  async function join(username, room) {
    const { body } = await post('/api/enter', { username, password: '' });
    const socket = await connect(body.token);
    const history = next(socket, 'load-messages');
    socket.emit('join', { username, room });
    socket.history = await history;
    return socket;
  }
  const texts = (socket) => socket.seen.filter(([event]) => event === 'receive-message').map(([, message]) => message.text);

  const stranger = await connect('');
  const ana = await join('ana', 'Spoločná');
  const ben = await join('ben', 'Spoločná');
  const cyril = await join('cyril', 'Hry');

  let received = next(ben, 'receive-message');
  ana.emit('send-message', { text: 'pre spolocnu', room: 'Spoločná' });
  const first = await received;
  ben.emit('toggle-reaction', { messageId: first.id, emoji: '👍' });
  await next(ana, 'message-reaction-updated');
  await wait(150);
  assert.deepEqual(stranger.seen, [], 'a connection without login receives nothing');
  assert.deepEqual(texts(ben), ['pre spolocnu']);
  assert.deepEqual(texts(cyril), [], 'another room does not receive the message');
  assert.equal(cyril.seen.some(([event]) => event === 'message-reaction-updated'), false);

  // A stranger cannot open a room either.
  stranger.emit('room:enter', { room: 'Spoločná' });
  await wait(100);
  assert.deepEqual(stranger.seen, []);

  const dana = await join('dana', 'Hry');
  assert.deepEqual(dana.history, [], 'history holds only the joined room');

  // Switching rooms brings that room's history and stops the old room.
  const history = next(cyril, 'load-messages');
  cyril.emit('room:enter', { room: 'Spoločná' });
  assert.deepEqual((await history).map((message) => message.text), ['pre spolocnu']);
  received = next(cyril, 'receive-message');
  ana.emit('send-message', { text: 'druha', room: 'Spoločná' });
  assert.equal((await received).text, 'druha');
  cyril.seen.length = 0;
  dana.emit('send-message', { text: 'len hry', room: 'Hry' });
  await next(dana, 'receive-message');
  await wait(100);
  assert.deepEqual(texts(cyril), []);

  // A page loaded before the update does not announce the switch, it only sends the room.
  received = next(ben, 'receive-message');
  ben.emit('send-message', { text: 'stara stranka', room: 'Hry' });
  assert.equal((await received).text, 'stara stranka');

  const summary = (token) => fetch(`${baseUrl}/api/analytics/summary`, { headers: token ? { 'x-auth-token': token } : {} });
  const tracked = await post('/api/analytics/track', { page: '/' });
  assert.deepEqual(tracked.body, { ok: true });
  const owner = await post('/api/login', { username: 'boss', password: 'old4' });
  const helper = await post('/api/login', { username: 'helper', password: 'old5' });
  const guest = await post('/api/enter', { username: 'hostik', password: '' });
  assert.equal(owner.status, 200, 'existing short passwords still work');
  assert.equal((await summary()).status, 401);
  assert.equal((await summary(guest.body.token)).status, 403);
  assert.equal((await summary(helper.body.token)).status, 403);
  const allowed = await summary(owner.body.token);
  assert.equal(allowed.status, 200);
  assert.equal((await allowed.json()).totalViews, 1);

  for (const url of ['/api/register', '/api/enter']) {
    const short = await post(url, { username: 'novacik', password: '123456789' });
    assert.notEqual(short.status, 200);
    assert.match(short.body.message, /10 až 128/);
  }
  assert.equal((await post('/api/register', { username: 'novacik', password: '1234567890' })).body.ok, true);
});
