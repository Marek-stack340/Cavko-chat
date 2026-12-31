const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { io } = require('socket.io-client');

const PORT = 4300 + (process.pid % 500);

function next(socket, event) {
  return new Promise((resolve) => socket.once(event, resolve));
}

test('only the author can delete a guest message', { timeout: 20000 }, async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-delete-'));
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT), CHAT_ACCOUNTS_FILE: path.join(directory, 'accounts.json'), CHAT_WEEKLY_CHALLENGE_FILE: path.join(directory, 'weekly.json') }
  });
  const sockets = [];
  t.after(() => {
    sockets.forEach((socket) => socket.disconnect());
    server.kill();
  });
  await new Promise((resolve) => server.stdout.on('data', (data) => {
    if (String(data).includes('running')) resolve();
  }));

  async function join(username) {
    const baseUrl = `http://127.0.0.1:${PORT}`;
    const response = await fetch(`${baseUrl}/api/enter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: '' })
    });
    const { token } = await response.json();
    const socket = io(baseUrl, { auth: { token }, transports: ['websocket'], reconnection: false });
    sockets.push(socket);
    await next(socket, 'connect');
    const joined = next(socket, 'weekly-challenge:state');
    socket.emit('join', { username, room: 'Spoločná' });
    await joined;
    return socket;
  }

  const author = await join('autor');
  const other = await join('iny');
  const typing = next(other, 'user-typing');
  author.emit('typing', true);
  assert.deepEqual(await typing, { username: 'autor', typing: true });

  const received = next(other, 'receive-message');
  author.emit('send-message', { text: 'ahoj' });
  const { id } = await received;

  let deleted = false;
  other.once('message-deleted', () => { deleted = true; });
  const refused = new Promise((resolve) => other.on('system-message', (text) => {
    if (String(text).includes('nemôžeš zahodiť')) resolve();
  }));
  other.emit('delete-message', { messageId: id });
  await refused;
  assert.equal(deleted, false);

  const removed = next(other, 'message-deleted');
  author.emit('delete-message', { messageId: id });
  assert.equal((await removed).messageId, id);

  const outsider = await join('cudzi');
  const incoming = next(other, 'receive-private-message');
  author.emit('send-private-message', { to: other.id, text: 'tajne' });
  const secret = await incoming;
  let leaked = false;
  outsider.on('message-reaction-updated', () => { leaked = true; });
  outsider.emit('toggle-reaction', { messageId: secret.id, emoji: '👍', private: true });
  const update = next(author, 'message-reaction-updated');
  other.emit('toggle-reaction', { messageId: secret.id, emoji: '❤️', private: true });
  assert.deepEqual((await update).reactions, { '❤️': ['iny'] });
  assert.equal(leaked, false);
});
