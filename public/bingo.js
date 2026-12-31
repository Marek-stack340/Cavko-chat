(() => {
  let state = { id: 0, active: false, paused: false, claimer: null, drawn: [] };
  let card = null;
  let cardId = 0;
  let review = null;
  let headline = '';
  let notice = '';
  let announcedId = 0;
  const marks = new Set();

  const isHost = () => activeUsers.some((user) => user.username === currentUsername && user.role === 'owner');
  const letter = (number) => 'BINGO'[Math.floor((number - 1) / 15)];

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

  function grid(numbers, isMarked, onClick) {
    const board = element('div', undefined, 'bingo-grid');
    [...'BINGO'].forEach((head) => board.append(element('b', head)));
    numbers.forEach((number) => {
      const cell = button(number || '★', () => onClick?.(number), isMarked(number) ? 'marked' : '');
      cell.disabled = !onClick || !number;
      board.append(cell);
    });
    return board;
  }

  function render() {
    const overlay = document.getElementById('bingo-overlay');
    if (!overlay) return;
    const host = isHost();
    const panel = element('div', undefined, 'bingo-panel');
    const last = state.drawn.at(-1);
    panel.append(button('×', () => overlay.remove(), 'bingo-close'), element('h2', '🔢 Bingo'));
    if (headline) panel.append(element('p', headline, 'bingo-headline'));
    if (state.paused) panel.append(element('p', 'Správca kontroluje bingo...', 'bingo-checking'));
    else if (!state.active) panel.append(element('p', host ? 'Spusti novú hru.' : 'Počkaj, kým Správca spustí hru.'));
    if (last) {
      panel.append(element('div', `${letter(last)} ${last}`, 'bingo-last'), element('p', `Vytiahnuté (${state.drawn.length}): ${[...state.drawn].sort((a, b) => a - b).join(', ')}`, 'bingo-drawn'));
    }

    if (host) {
      if (review && state.paused) {
        panel.append(
          element('h3', `Kontrola: ${review.username}`),
          grid(review.card, (number) => !number || review.drawn.includes(number)),
          element('p', review.valid ? 'Systém: bingo sedí ✅' : 'Systém: bingo nesedí ❌'),
          button('✅ Má bingo', () => socket.emit('bingo:verdict', { correct: true })),
          button('❌ Nemá bingo', () => socket.emit('bingo:verdict', { correct: false }), 'bingo-no')
        );
      }
      const actions = element('div', undefined, 'bingo-actions');
      const draw = button('Vytiahni číslo', () => socket.emit('bingo:draw'));
      draw.disabled = !state.active || state.paused;
      actions.append(button('Nová hra', () => {
        if (!state.active || window.confirm('Ukončiť rozohranú hru a začať novú?')) socket.emit('bingo:start');
      }), draw, button('Ukončiť hru', () => socket.emit('bingo:end'), 'bingo-no'));
      panel.append(actions);
    } else if (card && cardId === state.id) {
      panel.append(grid(card, (number) => !number || marks.has(number), state.active ? (number) => {
        if (!marks.delete(number)) marks.add(number);
        render();
      } : null));
      if (notice) panel.append(element('p', notice));
      const claim = button('Bingo!!!', () => socket.emit('bingo:claim'), 'bingo-claim');
      claim.disabled = !state.active || state.paused;
      panel.append(claim);
    }
    overlay.replaceChildren(panel);
  }

  window.openBingo = () => {
    document.getElementById('bingo-invite')?.remove();
    if (!document.getElementById('bingo-overlay')) {
      const overlay = element('div', undefined, 'bingo-overlay');
      overlay.id = 'bingo-overlay';
      document.body.append(overlay);
    }
    if (state.active && !isHost()) socket.emit('bingo:join');
    render();
  };

  socket.on('bingo:state', (next) => {
    state = next;
    if (!state.paused) review = null;
    if (state.active && state.id !== announcedId) {
      announcedId = state.id;
      headline = '';
      marks.clear();
      if (document.getElementById('bingo-overlay')) {
        if (!isHost()) socket.emit('bingo:join');
      } else {
        const invite = button('🔢 Beží Bingo! Klikni a hraj', window.openBingo, 'bingo-invite');
        invite.id = 'bingo-invite';
        document.getElementById('bingo-invite')?.remove();
        document.body.append(invite);
      }
    }
    if (!state.active) document.getElementById('bingo-invite')?.remove();
    notice = '';
    if (state.paused && card && cardId === state.id) window.openBingo();
    else render();
  });
  socket.on('bingo:card', (data) => {
    card = data.card;
    cardId = data.id;
    render();
  });
  socket.on('bingo:review', (data) => {
    review = data;
    window.openBingo();
  });
  socket.on('bingo:notice', (text) => {
    notice = text;
    render();
  });
  socket.on('bingo:result', ({ username, correct }) => {
    const mine = username === currentUsername;
    if (mine) headline = correct ? 'Super!!! +5 💎' : 'Prepáč ale bingo nemáš!';
    else headline = correct ? `${username} má bingo a získava +5 💎` : `${username} bingo nemá, hra pokračuje.`;
    if (mine || (card && cardId === state.id)) window.openBingo();
    else render();
  });
})();
