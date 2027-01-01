const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const bcrypt = require('bcrypt');
const { io } = require('socket.io-client');
const { saveAccountStore } = require('../account-store');
const { createCard, hasBingo } = require('../bingo-game');

const PORT = 5500 + (process.pid % 500);
const next = (socket, event) => new Promise((resolve) => socket.once(event, resolve));

test('bingo cards and line detection', () => {
  const card = createCard();
  assert.equal(card.length, 25);
  assert.equal(new Set(card).size, 25);
  assert.equal(card[12], 0);
  assert.equal(hasBingo(card, card.slice(0, 5)), true);
  assert.equal(hasBingo(card, card.slice(0, 4)), false);
});

test('only the owner runs bingo and a confirmed bingo gives 5 diamonds', { timeout: 20000 }, async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-bingo-'));
  const accountsFile = path.join(directory, 'accounts.json');
  saveAccountStore(accountsFile, new Map([['sef', { username: 'sef', passwordHash: await bcrypt.hash('heslo123', 10), role: 'owner' }]]));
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

  const baseUrl = `http://127.0.0.1:${PORT}`;
  async function join(username, password = '') {
    const response = await fetch(`${baseUrl}/api/enter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, ageGroup: '16plus' })
    });
    const { token } = await response.json();
    const socket = io(baseUrl, { auth: { token }, transports: ['websocket'], reconnection: false });
    sockets.push(socket);
    await next(socket, 'connect');
    const joined = next(socket, 'bingo:state');
    socket.emit('join', { username, room: 'Spoločná' });
    await joined;
    return socket;
  }

  const owner = await join('sef', 'heslo123');
  const player = await join('hrac');

  player.emit('bingo:start');
  const started = next(player, 'bingo:state');
  owner.emit('bingo:start');
  assert.equal((await started).active, true);

  const card = next(player, 'bingo:card');
  player.emit('bingo:join');
  assert.equal((await card).card.length, 25);

  const review = next(owner, 'bingo:review');
  const paused = next(player, 'bingo:state');
  player.emit('bingo:claim');
  assert.equal((await paused).paused, true);
  assert.equal((await review).valid, undefined);

  const result = next(player, 'bingo:result');
  const list = next(player, 'user-list');
  player.emit('bingo:verdict', { correct: false });
  owner.emit('bingo:verdict', { correct: true });
  assert.deepEqual(await result, { username: 'hrac', correct: true });
  assert.equal((await list).find((user) => user.username === 'hrac').diamonds, 5);

  const { entries } = await (await fetch(`${baseUrl}/api/leaderboard`)).json();
  assert.equal(entries.find((entry) => entry.name === 'hrac').diamonds, 5);

  const restarted = next(owner, 'bingo:state');
  owner.emit('bingo:start');
  await restarted;
  const ownCard = next(owner, 'bingo:card');
  owner.emit('bingo:join');
  await ownCard;
  const checked = next(owner, 'bingo:result');
  owner.emit('bingo:claim');
  owner.emit('bingo:verdict', { correct: true });
  assert.deepEqual(await checked, { username: 'sef', correct: false });
});
