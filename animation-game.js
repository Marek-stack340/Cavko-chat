const crypto = require('crypto');

const SIZE = 8;
const CELLS = SIZE * SIZE;
const EMOJIS = 16;
const MAX_FRAMES = 8;

// Every frame moves a few random emojis in random directions, wrapping around the edges.
function randomFrames() {
  const sprites = Array.from({ length: 3 + crypto.randomInt(4) }, () => ({
    emoji: 1 + crypto.randomInt(EMOJIS - 1),
    x: crypto.randomInt(SIZE),
    y: crypto.randomInt(SIZE),
    dx: crypto.randomInt(3) - 1,
    dy: crypto.randomInt(3) - 1
  }));
  const wrap = (value) => ((value % SIZE) + SIZE) % SIZE;
  return Array.from({ length: MAX_FRAMES }, (_, step) => {
    const frame = Array(CELLS).fill(0);
    sprites.forEach(({ emoji, x, y, dx, dy }) => {
      frame[wrap(y + dy * step) * SIZE + wrap(x + dx * step)] = emoji;
    });
    return frame;
  });
}

// The bot cannot judge beauty, so it rewards variety of emojis and movement.
function score(frames) {
  const variety = new Set(frames.flat().filter(Boolean)).size;
  const movement = new Set(frames.map((frame) => frame.join())).size;
  return variety * movement;
}

function createAnimationContest({ io, users, accountKey, addDiamonds }) {
  let game = { id: 0, phase: 'idle', teams: [], winner: null, judge: null, ownerTeam: null };

  const emptyFrame = () => Array(CELLS).fill(0);
  // Drawings stay private to their team until the owner reveals them.
  const state = () => ({
    id: game.id,
    phase: game.phase,
    winner: game.winner,
    judge: game.judge,
    ownerTeam: game.ownerTeam,
    teams: game.teams.map((team) => ({
      members: [...team.members.values()],
      frames: game.phase === 'drawing' ? null : team.frames
    }))
  });
  const broadcast = () => io.emit('anim:state', state());
  const teamOf = (username) => game.teams.findIndex((team) => team.members.has(accountKey(username)));

  function sendFrames(index) {
    const team = game.teams[index];
    users.forEach((user) => {
      if (team.members.has(accountKey(user.username))) io.to(user.id).emit('anim:team', { id: game.id, team: index, frames: team.frames });
    });
  }

  function award(index, judge) {
    game.phase = 'done';
    game.winner = index;
    game.judge = judge;
    game.teams[index].members.forEach((username) => addDiamonds(username));
    broadcast();
  }

  return {
    sendState(socket) {
      socket.emit('anim:state', state());
    },
    attach(socket, allow) {
      const on = (event, ownerOnly, handler) => socket.on(event, (data) => {
        const user = users.get(socket.id);
        if (!user || !allow() || (ownerOnly && user.role !== 'owner')) return;
        handler(user, data || {});
      });
      // Runs the handler only for a team member while the teams are still drawing.
      const onTeam = (event, handler) => on(event, false, (user, data) => {
        const index = teamOf(user.username);
        if (game.phase !== 'drawing' || index < 0) return;
        if (handler(game.teams[index], data) !== false) sendFrames(index);
      });

      on('anim:start', true, (user, data) => {
        const count = [2, 3, 4].includes(data.teams) ? data.teams : 2;
        game = { id: Date.now(), phase: 'drawing', winner: null, judge: null, ownerTeam: null, teams: Array.from({ length: count }, () => ({ members: new Map(), frames: [emptyFrame()] })) };
        broadcast();
      });
      on('anim:join', false, (user) => {
        if (game.phase !== 'drawing') return;
        let index = teamOf(user.username);
        if (index < 0) {
          const sizes = game.teams.map((team) => team.members.size);
          index = sizes.indexOf(Math.min(...sizes));
          game.teams[index].members.set(accountKey(user.username), user.username);
          if (user.role === 'owner') game.ownerTeam = index;
          broadcast();
        }
        socket.emit('anim:team', { id: game.id, team: index, frames: game.teams[index].frames });
      });
      onTeam('anim:paint', (team, { frame, cell, emoji }) => {
        const valid = [frame, cell, emoji].every(Number.isInteger)
          && frame >= 0 && frame < team.frames.length && cell >= 0 && cell < CELLS && emoji >= 0 && emoji < EMOJIS;
        if (!valid) return false;
        team.frames[frame][cell] = emoji;
        return true;
      });
      onTeam('anim:frame', (team) => {
        if (team.frames.length >= MAX_FRAMES) return false;
        team.frames.push([...team.frames[team.frames.length - 1]]);
        return true;
      });
      onTeam('anim:random', (team) => {
        team.frames = randomFrames();
      });
      on('anim:show', true, () => {
        if (game.phase !== 'drawing') return;
        game.phase = 'voting';
        broadcast();
      });
      // The owner never picks their own team; only the bot can make it win.
      on('anim:winner', true, (user, { team }) => {
        if (game.phase !== 'voting' || team === game.ownerTeam || !game.teams[team]?.members.size) return;
        award(team, 'Správca');
      });
      on('anim:robot', true, () => {
        if (game.phase !== 'voting' || game.ownerTeam === null) return;
        const ranked = game.teams.map((team, index) => ({ index, points: score(team.frames), members: team.members.size }))
          .filter((team) => team.members);
        const top = Math.max(...ranked.map((team) => team.points));
        const best = ranked.filter((team) => team.points === top);
        award(best[crypto.randomInt(best.length)].index, 'Chat');
      });
      on('anim:end', true, () => {
        game = { ...game, phase: 'idle', teams: [], winner: null, judge: null, ownerTeam: null };
        broadcast();
      });
    }
  };
}

module.exports = { createAnimationContest, randomFrames };
