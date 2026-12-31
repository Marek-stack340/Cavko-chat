const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PRIZE = 5;
const MAX_NUMBER = 75;
const LINES = [0, 1, 2, 3, 4].flatMap((i) => [
  [0, 1, 2, 3, 4].map((column) => i * 5 + column),
  [0, 1, 2, 3, 4].map((row) => row * 5 + i)
]).concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]);

// Row-major 5x5 card; 0 marks the free centre.
function createCard() {
  const columns = [0, 1, 2, 3, 4].map((column) => {
    const pool = Array.from({ length: 15 }, (_, i) => column * 15 + i + 1);
    return Array.from({ length: 5 }, () => pool.splice(crypto.randomInt(pool.length), 1)[0]).sort((a, b) => a - b);
  });
  const card = Array.from({ length: 25 }, (_, i) => columns[i % 5][Math.floor(i / 5)]);
  card[12] = 0;
  return card;
}

function hasBingo(card, drawn) {
  return LINES.some((line) => line.every((i) => card[i] === 0 || drawn.includes(card[i])));
}

function createBingo({ io, users, filePath, accountKey, onDiamonds }) {
  const diamonds = new Map(fs.existsSync(filePath) ? Object.entries(JSON.parse(fs.readFileSync(filePath, 'utf8'))) : []);
  const cards = new Map();
  const rejected = new Map();
  let game = { id: 0, active: false, paused: false, claim: null, drawn: [] };

  const state = () => ({
    id: game.id,
    active: game.active,
    paused: game.paused,
    claimer: game.claim ? cards.get(game.claim).username : null,
    checker: game.claim ? (cards.get(game.claim).owner ? 'Chat' : 'Správca') : null,
    players: [...cards.values()].map((entry) => entry.username),
    drawn: game.drawn
  });
  const review = () => {
    const { username, card } = cards.get(game.claim);
    return { username, card, drawn: game.drawn };
  };
  const broadcast = () => io.emit('bingo:state', state());

  function addDiamonds(username) {
    const key = accountKey(username);
    diamonds.set(key, { name: username, count: (diamonds.get(key)?.count || 0) + PRIZE });
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
      fs.writeFileSync(`${filePath}.tmp`, JSON.stringify(Object.fromEntries(diamonds)), { mode: 0o600 });
      fs.renameSync(`${filePath}.tmp`, filePath);
    } catch (error) {
      console.error('[bingo] Save failed:', error.message);
    }
    onDiamonds();
  }

  const diamondsFor = (username) => diamonds.get(accountKey(username))?.count || 0;

  function resolve(correct) {
    const key = game.claim;
    const { username } = cards.get(key);
    game.paused = false;
    game.claim = null;
    if (correct) {
      game.active = false;
      addDiamonds(username);
    } else {
      rejected.set(key, game.drawn.length);
    }
    io.emit('bingo:result', { username, correct });
    broadcast();
  }

  return {
    diamondsFor,
    addDiamonds,
    withDiamonds(entries) {
      const listed = new Set(entries.map((entry) => accountKey(entry.name)));
      const others = [...diamonds].filter(([key]) => !listed.has(key)).map(([, value]) => ({ name: value.name, count: 0 }));
      return entries.concat(others).map((entry) => ({ ...entry, diamonds: diamondsFor(entry.name) }));
    },
    sendState(socket) {
      socket.emit('bingo:state', state());
      if (game.claim && !cards.get(game.claim).owner && users.get(socket.id)?.role === 'owner') socket.emit('bingo:review', review());
    },
    attach(socket, allow) {
      const on = (event, ownerOnly, handler) => socket.on(event, (data) => {
        const user = users.get(socket.id);
        if (!user || !allow() || (ownerOnly && user.role !== 'owner')) return;
        handler(user, data);
      });

      on('bingo:start', true, () => {
        game = { id: Date.now(), active: true, paused: false, claim: null, drawn: [] };
        cards.clear();
        rejected.clear();
        broadcast();
      });
      on('bingo:join', false, (user) => {
        if (!game.active) return;
        const key = accountKey(user.username);
        if (!cards.has(key)) {
          cards.set(key, { username: user.username, card: createCard(), owner: user.role === 'owner' });
          broadcast();
        }
        socket.emit('bingo:card', { id: game.id, card: cards.get(key).card });
      });
      on('bingo:draw', true, () => {
        if (!game.active || game.paused || game.drawn.length >= MAX_NUMBER) return;
        const left = Array.from({ length: MAX_NUMBER }, (_, i) => i + 1).filter((n) => !game.drawn.includes(n));
        game.drawn.push(left[crypto.randomInt(left.length)]);
        broadcast();
      });
      on('bingo:claim', false, (user) => {
        const key = accountKey(user.username);
        if (!game.active || game.paused || !cards.has(key)) return;
        if (rejected.get(key) === game.drawn.length) {
          socket.emit('bingo:notice', 'Počkaj na ďalšie číslo.');
          return;
        }
        game.paused = true;
        game.claim = key;
        broadcast();
        // The owner cannot judge their own card, so the Chat bot does.
        if (cards.get(key).owner) {
          const { id } = game;
          setTimeout(() => {
            if (game.id === id && game.claim === key) resolve(hasBingo(cards.get(key).card, game.drawn));
          }, 2500);
          return;
        }
        users.forEach((other) => {
          if (other.role === 'owner') io.to(other.id).emit('bingo:review', review());
        });
      });
      on('bingo:verdict', true, (user, data) => {
        if (game.claim && !cards.get(game.claim).owner) resolve(data?.correct === true);
      });
      on('bingo:end', true, () => {
        game = { ...game, active: false, paused: false, claim: null };
        broadcast();
      });
    }
  };
}

module.exports = { createBingo, createCard, hasBingo };
