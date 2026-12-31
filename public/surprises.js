// Effects react only to messages from the owner account; the server sets the sender name.
(() => {
  const MARK = {
    gift: '🎁 Tajný darček:',
    badge: '🏆 Odznak „Silvester 2026“:',
    fireworks: '🎆 Silvestrovský ohňostroj!',
    wheel: '🎡 Koleso šťastia:',
    confetti: '🎊 Konfetová bomba!',
    wishes: '💌 Novoročné priania:',
    question: '🧠 Tajná otázka:',
    star: '⭐ Zlatá hviezda večera:'
  };
  const LABELS = {
    gift: ['🎁 Tajný darček', 'Všetkým vyskočí tajomná správa (napr. o 19:00).'],
    badge: ['🏆 Silvestrovský odznak', 'Prítomní dostanú odznak „Silvester 2026“.'],
    fireworks: ['🎆 Ohňostroj', 'Veľký ohňostroj na obrazovke (napr. o 19:50).'],
    wheel: ['🎡 Koleso šťastia', 'Vyžrebuje Silvestrovskú hviezdu.'],
    confetti: ['🎊 Konfetová bomba', 'Všetkým padajú konfety.'],
    wishes: ['💌 Novoročné priania', 'Každý napíše svoje želanie.'],
    question: ['🧠 Tajná otázka', 'Prvá správna odpoveď získa 10 bodov.'],
    star: ['⭐ Zlatá hviezda večera', 'Vyhlási najaktívnejšieho účastníka.']
  };
  const QUESTIONS = [
    { text: 'Aký deň v týždni bude 1. januára 2027?', answer: 'piatok' },
    { text: 'Koľko hodín má celý rok 2027?', answer: '8760' },
    { text: 'Koľko minút trvá dnešná párty od 18:00 do polnoci?', answer: '360' }
  ];

  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (_) {
      return fallback;
    }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const badges = new Set(read('chatSilvesterBadges', []));
  const activity = new Map(read('chatPartyActivity2026', []));
  const points = new Map();
  let openQuestion = null;
  let questionIndex = 0;

  const isHost = (name) => activeUsers.some((user) => user.username === name && user.role === 'owner');
  const participants = () => activeUsers.map((user) => user.username).filter((name) => name !== 'Chat' && !isHost(name));
  const simplify = (text) => String(text).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function say(text) {
    socket.emit('send-message', { username: currentUsername, text, timestamp: new Date().toISOString(), room: currentRoom });
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function popup(title, text, ...extra) {
    document.querySelector('.surprise-overlay')?.remove();
    const overlay = element('div', '', 'surprise-overlay');
    const card = element('div', '', 'surprise-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', title);
    const close = element('button', 'Zavrieť', 'surprise-close');
    close.type = 'button';
    close.addEventListener('click', () => overlay.remove());
    const body = element('p', text);
    card.append(element('h2', title), body, ...extra, close);
    overlay.append(card);
    document.body.append(overlay);
    return { overlay, body };
  }

  function answerForm(placeholder, prefix) {
    const form = element('form', '', 'surprise-form');
    const input = element('input');
    input.placeholder = placeholder;
    input.maxLength = 200;
    input.required = true;
    const button = element('button', 'Odoslať');
    button.type = 'submit';
    form.append(input, button);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      say(`${prefix}${value}`);
      form.closest('.surprise-overlay').remove();
    });
    return form;
  }

  function confetti() {
    const colors = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
    for (let i = 0; i < 150; i += 1) {
      const piece = element('span', '', 'confetti');
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = `${3 + Math.random() * 3}s`;
      piece.style.animationDelay = `${Math.random() * 2}s`;
      document.body.append(piece);
      setTimeout(() => piece.remove(), 8500);
    }
  }

  function spinWheel(text) {
    const winner = text.match(/stáva (.+)!$/)?.[1];
    if (!winner) return;
    const names = participants();
    const { body } = popup('🎡 Koleso šťastia', '…');
    let turn = 0;
    const timer = setInterval(() => {
      turn += 1;
      if (turn < 25 && names.length) {
        body.textContent = names[turn % names.length];
        return;
      }
      clearInterval(timer);
      body.textContent = `🌟 Silvestrovská hviezda: ${winner}`;
      confetti();
    }, 120);
  }

  const effects = {
    gift: (text) => popup('🎁 Tajný darček', text.slice(MARK.gift.length).trim()),
    badge: () => {
      participants().concat(activeUsers.filter((user) => isHost(user.username)).map((user) => user.username))
        .forEach((name) => badges.add(name));
      write('chatSilvesterBadges', [...badges]);
      updateUserList(activeUsers);
      popup('🏆 Silvestrovský odznak', 'Získavaš odznak „Silvester 2026“!');
    },
    fireworks: () => window.playFireworks?.(),
    wheel: spinWheel,
    confetti,
    wishes: () => popup('💌 Novoročné priania', 'Napíš svoje želanie do nového roka.', answerForm('Moje prianie…', '💌 Moje prianie do roku 2027: ')),
    question: (text) => popup('🧠 Tajná otázka', text.slice(MARK.question.length).trim(), answerForm('Tvoja odpoveď…', '')),
    star: (text) => {
      popup('⭐ Zlatá hviezda večera', text.slice(MARK.star.length).trim());
      confetti();
    }
  };

  function grant(kind) {
    if (!isHost(currentUsername)) return;
    let text = MARK[kind];
    if (kind === 'gift') text += ' Ďakujeme, že si tu s nami! V roku 2027 ti prajeme zdravie, šťastie a dobrých priateľov.';
    if (kind === 'badge') text += ' získavajú ho všetci účastníci párty!';
    if (kind === 'wishes') text += ' napíš svoje želanie do nového roka!';
    if (kind === 'wheel') {
      const names = participants();
      if (!names.length) return popup('🎡 Koleso šťastia', 'V chate zatiaľ nie je žiadny účastník.');
      text += ` Silvestrovskou hviezdou sa stáva ${names[Math.floor(Math.random() * names.length)]}!`;
    }
    if (kind === 'question') {
      openQuestion = QUESTIONS[questionIndex % QUESTIONS.length];
      questionIndex += 1;
      text += ` ${openQuestion.text}`;
    }
    if (kind === 'star') {
      const best = [...activity].filter(([name]) => name !== 'Chat' && !isHost(name)).sort((a, b) => b[1] - a[1])[0];
      if (!best) return popup('⭐ Zlatá hviezda večera', 'Zatiaľ nikto z účastníkov nenapísal správu.');
      text += ` najaktívnejší účastník je ${best[0]} (počet správ: ${best[1]})!`;
    }
    say(text);
  }

  socket.on('receive-message', (message) => {
    const name = message?.username;
    const text = String(message?.text || '');
    if (!name) return;
    activity.set(name, (activity.get(name) || 0) + 1);
    write('chatPartyActivity2026', [...activity]);

    if (isHost(name)) {
      const kind = Object.keys(MARK).find((key) => text.startsWith(MARK[key]));
      if (kind) effects[kind](text);
      return;
    }
    if (openQuestion && isHost(currentUsername) && simplify(text) === openQuestion.answer) {
      openQuestion = null;
      points.set(name, (points.get(name) || 0) + 10);
      say(`🧠 ${name} odpovedal(a) správne a získava 10 bodov! Spolu: ${points.get(name)}.`);
    }
  });

  window.partyBadge = (name) => (badges.has(name) ? ' 🏆 Silvester 2026' : '');

  const openButton = document.getElementById('surprise-open');
  openButton.addEventListener('click', () => {
    const buttons = Object.entries(LABELS).map(([kind, [title, description]], index) => {
      const button = element('button', '', 'surprise-item');
      button.type = 'button';
      const copy = element('span');
      copy.append(element('strong', title), element('small', description));
      button.append(element('b', String(index + 1)), copy);
      button.addEventListener('click', () => {
        document.querySelector('.surprise-overlay')?.remove();
        grant(kind);
      });
      return button;
    });
    popup('🎁 Prekvapenia', 'Klikni na to, ktoré chceš spustiť.', ...buttons);
  });
  socket.on('user-list', () => {
    openButton.hidden = !isHost(currentUsername);
  });
})();
