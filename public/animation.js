(() => {
  const EMOJIS = ['', '🎆', '🎇', '✨', '🎉', '🥳', '🍾', '⭐', '❤️', '😀', '🐱', '🚀', '🌙', '❄️', '🎁', '🕛'];
  let state = { id: 0, phase: 'idle', teams: [], winner: null, judge: null, ownerTeam: null };
  let mine = null;
  let frame = 0;
  let brush = 1;
  let invitedId = 0;
  let tick = 0;
  let previews = [];

  const isHost = () => activeUsers.some((user) => user.username === currentUsername && user.role === 'owner');
  const playing = () => mine !== null && mine.id === state.id;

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

  function section(title, className, ...children) {
    const node = element('section', undefined, `bingo-section ${className || ''}`);
    if (title) node.append(element('h3', title));
    node.append(...children);
    return node;
  }

  function preview(frames, className) {
    const board = element('div', undefined, `anim-grid anim-preview ${className || ''}`);
    const cells = frames[0].map(() => element('span'));
    board.append(...cells);
    const draw = () => cells.forEach((cell, i) => { cell.textContent = EMOJIS[frames[tick % frames.length][i]]; });
    previews.push(draw);
    draw();
    return board;
  }

  function members(team) {
    const row = element('div', undefined, 'anim-members');
    row.append(...(team.members.length ? team.members : ['zatiaľ nikto']).map((name) => element('span', name, 'bingo-chip')));
    return row;
  }

  function editor() {
    frame = Math.min(frame, mine.frames.length - 1);
    const strip = element('div', undefined, 'bingo-actions');
    mine.frames.forEach((_, i) => strip.append(button(`${i + 1}`, () => { frame = i; render(); }, i === frame ? 'anim-frame' : 'anim-frame anim-idle')));
    if (mine.frames.length < 8) strip.append(button('+ snímka', () => socket.emit('anim:frame')));
    const palette = element('div', undefined, 'anim-palette');
    EMOJIS.forEach((emoji, i) => {
      const choice = button(emoji || '🧽', () => { brush = i; render(); }, i === brush ? 'selected' : '');
      choice.setAttribute('aria-label', emoji || 'Guma');
      palette.append(choice);
    });
    const board = element('div', undefined, 'anim-grid');
    mine.frames[frame].forEach((value, cell) => board.append(button(EMOJIS[value], () => socket.emit('anim:paint', { frame, cell, emoji: brush }))));
    const random = button('🎲 Náhodná animácia', () => {
      if (window.confirm('Nahradiť animáciu tímu náhodnou?')) socket.emit('anim:random');
    }, 'anim-random');
    return section(`Tvoj tím ${mine.team + 1}: tvorte spolu`, `anim-team-${mine.team}`, random, strip, palette, board, element('p', '▶ Živý náhľad'), preview(mine.frames));
  }

  function render() {
    const overlay = document.getElementById('anim-overlay');
    if (!overlay) return;
    const host = isHost();
    const panel = element('div', undefined, 'bingo-panel bingo-wide');
    previews = [];
    const header = element('header', undefined, 'bingo-header');
    const count = state.teams.reduce((sum, team) => sum + team.members.length, 0);
    header.append(element('h2', '🎬 Emoji animácie'), element('span', `👥 ${count}`, 'bingo-chip'), button('×', () => overlay.remove(), 'bingo-close'));
    panel.append(header);

    if (state.phase === 'idle') panel.append(element('p', host ? 'Vyber počet tímov a pošli pozvánku.' : 'Počkaj na pozvánku od Správcu.'));
    if (state.phase === 'drawing') {
      if (playing()) panel.append(editor());
      else panel.append(button('🎟 Chcem hrať aj ja', () => socket.emit('anim:join'), 'bingo-yes'));
      state.teams.forEach((team, i) => panel.append(section(`Tím ${i + 1}`, `anim-team-${i}`, members(team))));
      if (host) panel.append(button('👀 Ukázať animácie', () => socket.emit('anim:show'), 'bingo-draw'));
    }
    if (state.phase === 'voting' || state.phase === 'done') {
      if (state.phase === 'done') panel.append(element('p', `🏆 Vyhral tím ${state.winner + 1}! Každý člen získava +5 💎`, 'bingo-headline'), element('p', `Rozhodol: ${state.judge}`));
      else panel.append(element('p', 'Vyberá sa najlepšia animácia...', 'bingo-checking'));
      state.teams.forEach((team, i) => {
        const card = section(`Tím ${i + 1}`, `anim-team-${i}${state.winner === i ? ' anim-winner' : ''}`, preview(team.frames, 'anim-big'), members(team));
        if (host && state.phase === 'voting' && team.members.length && state.ownerTeam !== i) {
          card.append(button(`🏆 Vyhráva tím ${i + 1}`, () => {
            if (window.confirm(`Udeliť tímu ${i + 1} diamanty?`)) socket.emit('anim:winner', { team: i });
          }, 'bingo-yes'));
        }
        panel.append(card);
      });
      if (host && state.phase === 'voting' && state.ownerTeam !== null) panel.append(button('🤖 Nech rozhodne Chat', () => socket.emit('anim:robot'), 'bingo-draw'));
    }
    if (host) {
      const actions = element('div', undefined, 'bingo-controls');
      [2, 3, 4].forEach((teams) => actions.append(button(`📨 Pozvánka: ${teams} tímy`, () => {
        if (state.phase !== 'drawing' || window.confirm('Zmazať rozrobené animácie?')) socket.emit('anim:start', { teams });
      })));
      actions.append(button('⏹ Ukončiť', () => socket.emit('anim:end'), 'bingo-no'));
      panel.append(actions);
    }
    overlay.replaceChildren(panel);
  }

  function openOverlay() {
    if (!document.getElementById('anim-overlay')) {
      const overlay = element('div', undefined, 'bingo-overlay');
      overlay.id = 'anim-overlay';
      document.body.append(overlay);
    }
    render();
  }

  window.openAnimationContest = () => {
    document.getElementById('anim-invite')?.remove();
    openOverlay();
    if (state.phase === 'drawing' && !playing() && !isHost()) socket.emit('anim:join');
  };

  function invite() {
    document.getElementById('anim-invite')?.remove();
    const overlay = element('div', undefined, 'surprise-overlay');
    overlay.id = 'anim-invite';
    const box = element('div', undefined, 'surprise-card');
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', 'Pozvánka na animačnú súťaž');
    box.append(element('h2', '🎬 Pozvánka na súťaž'), element('p', 'Správca ťa pozýva tvoriť emoji animácie v tíme. Zapojíš sa?'),
      button('Áno, hrám!', window.openAnimationContest), button('Nie, ďakujem', () => overlay.remove(), 'surprise-close'));
    overlay.append(box);
    document.body.append(overlay);
  }

  socket.on('anim:state', (next) => {
    state = next;
    if (state.phase !== 'drawing') document.getElementById('anim-invite')?.remove();
    if (state.phase === 'drawing' && state.id !== invitedId) {
      invitedId = state.id;
      frame = 0;
      if (isHost()) openOverlay();
      else invite();
    }
    if (playing() && (state.phase === 'voting' || state.phase === 'done')) openOverlay();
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
