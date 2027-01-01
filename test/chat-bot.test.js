const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { io } = require('socket.io-client');

const PORT = 4900 + (process.pid % 500);

test('the Chat bot answers through the configured API', { timeout: 20000 }, async (t) => {
  let authorization = '';
  const api = http.createServer((req, res) => {
    authorization = req.headers.authorization;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ choices: [{ message: { content: 'Odpoveď z API' } }] }));
  });
  await new Promise((resolve) => api.listen(0, '127.0.0.1', resolve));

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-bot-'));
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env,
      PORT: String(PORT),
      CHAT_ACCOUNTS_FILE: path.join(directory, 'accounts.json'),
      CHAT_WEEKLY_CHALLENGE_FILE: path.join(directory, 'weekly.json'),
      ROBOT_API_KEY: 'test-key',
      ROBOT_API_BASE: `http://127.0.0.1:${api.address().port}`
    }
  });
  let socket;
  t.after(() => {
    socket?.disconnect();
    server.kill();
    api.close();
  });
  await new Promise((resolve) => server.stdout.on('data', (data) => {
    if (String(data).includes('running')) resolve();
  }));

  const baseUrl = `http://127.0.0.1:${PORT}`;
  const response = await fetch(`${baseUrl}/api/enter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'host', password: '', ageGroup: '16plus' })
  });
  const { token } = await response.json();
  socket = io(baseUrl, { auth: { token }, transports: ['websocket'], reconnection: false });
  await new Promise((resolve) => {
    socket.once('weekly-challenge:state', resolve);
    socket.once('connect', () => socket.emit('join', { username: 'host', room: 'Spoločná' }));
  });

  const messages = [];
  const answered = new Promise((resolve) => socket.on('receive-private-message', (message) => {
    if (message.dailyQuizInvite) return;
    messages.push(message);
    if (messages.length === 2) resolve();
  }));
  socket.emit('send-private-message', { to: 'robot', text: 'Aký je dnes deň?', robotActivated: true });
  await answered;

  assert.equal(authorization, 'Bearer test-key');
  assert.deepEqual(messages.map(({ self, text }) => [self, text]), [[true, 'Aký je dnes deň?'], [false, 'Odpoveď z API']]);
});
