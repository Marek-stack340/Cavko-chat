(() => {
  let state = { id: 0, active: false, paused: false, claimer: null, checker: null, players: [], drawn: [] };
  let card = null;
  let cardId = 0;
  let review = null;
  let headline = '';
  let notice = '';
  let invitedId = 0;
  let rolling = null;
  let rollingNumber = 0;
  let autoDraw = null;
  const marks = new Set();

  const isHost = () => activeUsers.some((user) => user.username === currentUsername && user.role === 'owner');
  const column = (number) => Math.floor((number - 1) / 15);
  const label = (number) => `${'BINGO'[column(number)]} ${number}`;
  const playing = () => card !== null && cardId === state.id;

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

  function section(title, ...children) {
    const node = element('section', undefined, 'bingo-section');
    if (title) node.append(element('h3', title));
    node.append(...children);
    return node;
  }

  function cardGrid(numbers, isMarked, onClick) {
    const board = element('div', undefined, 'bingo-grid');
    [...'BINGO'].forEach((head, i) => board.append(element('b', head, `bingo-col-${i}`)));
    numbers.forEach((number) => {
      const cell = button(number || '★', () => onClick?.(number), isMarked(number) ? 'marked' : '');
      cell.disabled = !onClick || !number;
      board.append(cell);
    });
    return board;
  }

  function callerBoard(drawn) {
    const board = element('div', undefined, 'bingo-board');
    [...'BINGO'].forEach((head, row) => {
      board.append(element('b', head, `bingo-col-${row}`));
      for (let i = 1; i <= 15; i += 1) {
        const number = row * 15 + i;
        board.append(element('span', number, drawn.includes(number) ? `hit bingo-col-${row}` : ''));
      }
    });
    return board;
  }

  function ball(number, className) {
    const node = element('div', undefined, `bingo-ball bingo-col-${number ? column(number) : 2} ${className || ''}`);
    node.append(element('small', number ? 'BINGO'[column(number)] : ''), element('strong', number || '?'));
    return node;
  }

  function stopAuto() {
    clearInterval(autoDraw);
    autoDraw = null;
  }

  function roll() {
    clearInterval(rolling);
    let turns = 0;
    rollingNumber = 1 + Math.floor(Math.random() * 75);
    rolling = setInterval(() => {
      turns += 1;
      rollingNumber = 1 + Math.floor(Math.random() * 75);
      if (turns >= 12) {
        clearInterval(rolling);
        rolling = null;
      }
      render();
    }, 100);
  }

  function render() {
    const overlay = document.getElementById('bingo-overlay');
    if (!overlay) return;
    const host = isHost();
    const drawn = rolling ? state.drawn.slice(0, -1) : state.drawn;
    const last = drawn.at(-1);
    const panel = element('div', undefined, 'bingo-panel bingo-wide');
    const header = element('header', undefined, 'bingo-header');
    header.append(element('h2', '🎱 Čavko Bingo'), element('span', `👥 ${state.players.length}`, 'bingo-chip'), element('span', `${drawn.length}/75`, 'bingo-chip'), button('×', () => {
      stopAuto();
      overlay.remove();
    }, 'bingo-close'));
    panel.append(header);
    if (headline) panel.append(element('p', headline, 'bingo-headline'));
    if (state.paused) panel.append(element('p', `${state.checker} kontroluje bingo...`, 'bingo-checking'));
    else if (!state.active && !headline) panel.append(element('p', host ? 'Pošli pozvánku všetkým v chate.' : 'Počkaj na pozvánku od Správcu.'));

    if (host && review && state.paused) {
      panel.append(section(`Kontrola: ${review.username}`,
        cardGrid(review.card, (number) => !number || review.drawn.includes(number)),
        button('✅ Má bingo', () => socket.emit('bingo:verdict', { correct: true }), 'bingo-yes'),
        button('❌ Nemá bingo', () => socket.emit('bingo:verdict', { correct: false }), 'bingo-no')));
    }

    if (state.drawn.length || state.active) {
      const stage = element('div', undefined, 'bingo-stage');
      stage.append(rolling ? ball(rollingNumber, 'rolling') : ball(last, 'landed'));
      const recent = element('div', undefined, 'bingo-recent');
      drawn.slice(-6, -1).reverse().forEach((number) => recent.append(element('span', label(number), `bingo-col-${column(number)}`)));
      stage.append(recent);
      panel.append(stage);
    }

    if (host) {
      const controls = element('div', undefined, 'bingo-controls');
      const busy = !state.active || state.paused || Boolean(rolling);
      const draw = button('🎲 Vytiahnuť číslo', () => socket.emit('bingo:draw'), 'bingo-draw');
      draw.disabled = busy;
      const auto = button(autoDraw ? '⏸ Zastaviť losovanie' : '▶ Losovať automaticky', () => {
        if (autoDraw) stopAuto();
        else {
          socket.emit('bingo:draw');
          autoDraw = setInterval(() => socket.emit('bingo:draw'), 6000);
        }
        render();
      });
      auto.disabled = !state.active || state.paused;
      controls.append(draw, auto, button('📨 Poslať pozvánku (nová hra)', () => {
        if (!state.active || window.confirm('Ukončiť rozohranú hru a začať novú?')) socket.emit('bingo:start');
      }, 'bingo-yes'), button('⏹ Ukončiť hru', () => socket.emit('bingo:end'), 'bingo-no'));
      panel.append(controls);
    }

    if (playing()) {
      const claim = button('Bingo!!!', () => socket.emit('bingo:claim'), 'bingo-claim');
      claim.disabled = !state.active || state.paused;
      const mine = section('Tvoja karta', cardGrid(card, (number) => !number || marks.has(number), state.active ? (number) => {
        if (!marks.delete(number)) marks.add(number);
        render();
      } : null), claim);
      if (notice) mine.append(element('p', notice));
      panel.append(mine);
    } else if (state.active) {
      panel.append(button('🎟 Chcem hrať aj ja', () => socket.emit('bingo:join'), 'bingo-yes'));
    }

    if (state.drawn.length || state.active) panel.append(section('Losovacia tabuľa', callerBoard(drawn)));
    if (state.players.length) panel.append(element('p', `Hrajú: ${state.players.join(', ')}`, 'bingo-drawn'));
    overlay.replaceChildren(panel);
  }

  function openOverlay() {
    if (!document.getElementById('bingo-overlay')) {
      const overlay = element('div', undefined, 'bingo-overlay');
      overlay.id = 'bingo-overlay';
      document.body.append(overlay);
    }
    render();
  }

  window.openBingo = () => {
    document.getElementById('bingo-invite')?.remove();
    openOverlay();
    if (state.active && !playing() && !isHost()) socket.emit('bingo:join');
  };

  function invite() {
    document.getElementById('bingo-invite')?.remove();
    const overlay = element('div', undefined, 'surprise-overlay');
    overlay.id = 'bingo-invite';
    const box = element('div', undefined, 'surprise-card');
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', 'Pozvánka na Bingo');
    box.append(element('h2', '🎱 Pozvánka na Bingo'), element('p', 'Správca ťa pozýva hrať Bingo. Zapojíš sa?'),
      button('Áno, hrám!', window.openBingo), button('Nie, ďakujem', () => overlay.remove(), 'surprise-close'));
    overlay.append(box);
    document.body.append(overlay);
  }

  socket.on('bingo:state', (next) => {
    const drew = next.id === state.id && next.drawn.length > state.drawn.length;
    state = next;
    notice = '';
    if (!state.paused) review = null;
    if (!state.active || state.paused) stopAuto();
    if (!state.active) document.getElementById('bingo-invite')?.remove();
    if (state.active && state.id !== invitedId) {
      invitedId = state.id;
      headline = '';
      marks.clear();
      if (isHost()) openOverlay();
      else invite();
    }
    if (drew) roll();
    if (state.paused && playing()) openOverlay();
    else render();
  });
  socket.on('bingo:card', (data) => {
    card = data.card;
    cardId = data.id;
    render();
  });
  socket.on('bingo:review', (data) => {
    review = data;
    openOverlay();
  });
  socket.on('bingo:notice', (text) => {
    notice = text;
    render();
  });
  socket.on('bingo:result', ({ username, correct }) => {
    const mine = username === currentUsername;
    if (mine) headline = correct ? 'Super!!! +5 💎' : 'Prepáč ale bingo nemáš!';
    else headline = correct ? `${username} má bingo a získava +5 💎` : `${username} bingo nemá, hra pokračuje.`;
    if (mine || playing()) openOverlay();
    else render();
  });
})();
