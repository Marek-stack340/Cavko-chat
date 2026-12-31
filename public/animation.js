(() => {
  const COLORS = ['#ffffff', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#111827'];
  let state = { id: 0, phase: 'idle', teams: [], winner: null };
  let mine = null;
  let frame = 0;
  let color = 1;
  let announcedId = 0;
  let tick = 0;
  let previews = [];

  const isHost = () => activeUsers.some((user) => user.username === currentUsername && user.role === 'owner');

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, onClick, className) {
    const node = element('button', text, className);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  function preview(frames) {
    const board = element('div', undefined, 'anim-grid anim-preview');
    const cells = frames[0].map(() => element('span'));
    board.append(...cells);
    const draw = () => cells.forEach((cell, i) => { cell.style.background = COLORS[frames[tick % frames.length][i]]; });
    previews.push(draw);
    draw();
    return board;
  }

  function editor() {
    const nodes = [element('h3', `Si v tíme ${mine.team + 1}. Kreslite spolu!`)];
    frame = Math.min(frame, mine.frames.length - 1);
    const frames = element('div', undefined, 'bingo-actions');
    mine.frames.forEach((_, i) => frames.append(button(`Snímka ${i + 1}`, () => { frame = i; render(); }, i === frame ? '' : 'anim-idle')));
    if (mine.frames.length < 8) frames.append(button('+ snímka', () => socket.emit('anim:frame')));
    const palette = element('div', undefined, 'bingo-actions');
    COLORS.forEach((value, i) => {
      const swatch = button(i === color ? '✓' : '', () => { color = i; render(); }, 'anim-swatch');
      swatch.style.background = value;
      swatch.setAttribute('aria-label', i ? `Farba ${i}` : 'Guma');
      palette.append(swatch);
    });
    const board = element('div', undefined, 'anim-grid');
    mine.frames[frame].forEach((value, cell) => {
      const node = button('', () => socket.emit('anim:paint', { frame, cell, color }));
      node.style.background = COLORS[value];
      board.append(node);
    });
    nodes.push(frames, palette, board, element('p', 'Náhľad:'), preview(mine.frames));
    return nodes;
  }

  function render() {
    const overlay = document.getElementById('anim-overlay');
    if (!overlay) return;
    const host = isHost();
    const panel = element('div', undefined, 'bingo-panel');
    previews = [];
    panel.append(button('×', () => overlay.remove(), 'bingo-close'), element('h2', '🎬 Animačná súťaž'));

    if (state.phase === 'idle') {
      panel.append(element('p', host ? 'Vyber počet tímov a spusti hru.' : 'Počkaj, kým Správca spustí hru.'));
    }
    if (state.phase === 'drawing') {
      state.teams.forEach((team, i) => panel.append(element('p', `Tím ${i + 1}: ${team.members.join(', ') || 'zatiaľ nikto'}`)));
      if (!host && mine && mine.id === state.id) panel.append(...editor());
      if (host) panel.append(button('Ukázať animácie', () => socket.emit('anim:show')));
    }
    if (state.phase === 'voting' || state.phase === 'done') {
      if (state.phase === 'done') panel.append(element('p', `🏆 Vyhral tím ${state.winner + 1}! Každý člen získava +5 💎`, 'bingo-headline'));
      else panel.append(element('p', 'Správca vyberá najlepšiu animáciu...', 'bingo-checking'));
      state.teams.forEach((team, i) => {
        panel.append(element('h3', `Tím ${i + 1}: ${team.members.join(', ') || 'nikto'}`), preview(team.frames));
        if (host && state.phase === 'voting' && team.members.length) {
          panel.append(button(`Vyhráva tím ${i + 1}`, () => {
            if (window.confirm(`Udeliť tímu ${i + 1} diamanty?`)) socket.emit('anim:winner', { team: i });
          }));
        }
      });
    }
    if (host) {
      const actions = element('div', undefined, 'bingo-actions');
      [2, 3, 4].forEach((teams) => actions.append(button(`Nová hra: ${teams} tímy`, () => {
        if (state.phase !== 'drawing' || window.confirm('Zmazať rozkreslené animácie?')) socket.emit('anim:start', { teams });
      })));
      actions.append(button('Ukončiť', () => socket.emit('anim:end'), 'bingo-no'));
      panel.append(actions);
    }
    overlay.replaceChildren(panel);
  }

  window.openAnimationContest = () => {
    document.getElementById('anim-invite')?.remove();
    if (!document.getElementById('anim-overlay')) {
      const overlay = element('div', undefined, 'bingo-overlay');
      overlay.id = 'anim-overlay';
      document.body.append(overlay);
    }
    if (state.phase === 'drawing' && !isHost()) socket.emit('anim:join');
    render();
  };

  socket.on('anim:state', (next) => {
    state = next;
    if (state.phase === 'drawing' && state.id !== announcedId) {
      announcedId = state.id;
      frame = 0;
      if (document.getElementById('anim-overlay')) {
        if (!isHost()) socket.emit('anim:join');
      } else {
        const invite = button('🎬 Animačná súťaž! Klikni a pridaj sa', window.openAnimationContest, 'bingo-invite');
        invite.id = 'anim-invite';
        document.getElementById('anim-invite')?.remove();
        document.body.append(invite);
      }
    }
    if (state.phase !== 'drawing') document.getElementById('anim-invite')?.remove();
    const played = mine && mine.id === state.id && (state.phase === 'voting' || state.phase === 'done');
    if (played) window.openAnimationContest();
    else render();
  });
  socket.on('anim:team', (data) => {
    mine = data;
    render();
  });
  setInterval(() => {
    tick += 1;
    previews.forEach((draw) => draw());
  }, 350);
})();
