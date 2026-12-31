const CELLS = 100;
const COLORS = 7;
const MAX_FRAMES = 8;

function createAnimationContest({ io, users, accountKey, addDiamonds }) {
  let game = { id: 0, phase: 'idle', teams: [], winner: null };

  const emptyFrame = () => Array(CELLS).fill(0);
  // Drawings stay private to their team until the owner reveals them.
  const state = () => ({
    id: game.id,
    phase: game.phase,
    winner: game.winner,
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

      on('anim:start', true, (user, data) => {
        const count = [2, 3, 4].includes(data.teams) ? data.teams : 2;
        game = { id: Date.now(), phase: 'drawing', winner: null, teams: Array.from({ length: count }, () => ({ members: new Map(), frames: [emptyFrame()] })) };
        broadcast();
      });
      on('anim:join', false, (user) => {
        if (game.phase !== 'drawing' || user.role === 'owner') return;
        let index = teamOf(user.username);
        if (index < 0) {
          const sizes = game.teams.map((team) => team.members.size);
          index = sizes.indexOf(Math.min(...sizes));
          game.teams[index].members.set(accountKey(user.username), user.username);
          broadcast();
        }
        socket.emit('anim:team', { id: game.id, team: index, frames: game.teams[index].frames });
      });
      on('anim:paint', false, (user, { frame, cell, color }) => {
        const index = teamOf(user.username);
        if (game.phase !== 'drawing' || index < 0) return;
        const valid = [frame, cell, color].every(Number.isInteger)
          && frame >= 0 && frame < game.teams[index].frames.length && cell >= 0 && cell < CELLS && color >= 0 && color < COLORS;
        if (!valid) return;
        game.teams[index].frames[frame][cell] = color;
        sendFrames(index);
      });
      on('anim:frame', false, (user) => {
        const index = teamOf(user.username);
        if (game.phase !== 'drawing' || index < 0) return;
        const { frames } = game.teams[index];
        if (frames.length >= MAX_FRAMES) return;
        frames.push([...frames[frames.length - 1]]);
        sendFrames(index);
      });
      on('anim:show', true, () => {
        if (game.phase !== 'drawing') return;
        game.phase = 'voting';
        broadcast();
      });
      on('anim:winner', true, (user, { team }) => {
        const winner = game.teams[team];
        if (game.phase !== 'voting' || !winner || !winner.members.size) return;
        game.phase = 'done';
        game.winner = team;
        winner.members.forEach((username) => addDiamonds(username));
        broadcast();
      });
      on('anim:end', true, () => {
        game = { ...game, phase: 'idle', teams: [], winner: null };
        broadcast();
      });
    }
  };
}

module.exports = { createAnimationContest };
