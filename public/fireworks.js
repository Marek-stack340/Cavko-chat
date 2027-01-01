(() => {
  const DAY_START = Date.parse('2026-12-31T00:00:00+01:00');
  const MIDNIGHT = Date.parse('2027-01-01T00:00:00+01:00');
  const UNTIL = Date.parse('2027-01-02T00:00:00+01:00');
  const DAY_INTERVAL = 10 * 60 * 1000;
  const RISE = 1000;
  const LIFE = 2000;
  const COLORS = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
  // The last burst starts 2 s after the first one, so every show ends within 5 s.
  const DURATION = 5000;
  const SMALL = { count: 6, spacing: 400, sparks: 80, size: 0.25 };
  const BIG = { count: 11, spacing: 200, sparks: 140, size: 0.4, big: true };
  const preview = new URLSearchParams(window.location.search).get('ohnostroj');

  function play(show) {
    document.querySelector('.fireworks')?.remove();
    const layer = document.createElement('div');
    layer.className = show.big ? 'fireworks is-big' : 'fireworks';
    const canvas = document.createElement('canvas');
    const text = document.createElement('div');
    text.className = 'fireworks-text';
    text.setAttribute('role', 'status');
    layer.append(canvas, text);
    document.body.append(layer);
    setTimeout(() => layer.remove(), DURATION);
    // The layer takes the click, so it does not press a button hidden underneath.
    layer.style.pointerEvents = 'auto';
    layer.addEventListener('click', () => layer.remove());

    const showText = () => { text.textContent = 'Šťastný nový rok 2027!!!'; };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showText();
      return;
    }

    const ctx = canvas.getContext('2d');
    const width = canvas.width = window.innerWidth;
    const height = canvas.height = window.innerHeight;
    const radius = Math.min(width, height) * show.size;
    const bursts = Array.from({ length: show.count }, (_, i) => ({
      delay: i * show.spacing,
      x: width * (i === 0 ? 0.5 : 0.15 + Math.random() * 0.7),
      y: height * (i === 0 ? 0.3 : 0.15 + Math.random() * 0.35),
      color: COLORS[i % COLORS.length],
      speeds: Array.from({ length: show.sparks }, () => radius * (0.4 + Math.random() * 0.6))
    }));
    const start = performance.now();

    function dot(x, y, size) {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      bursts.forEach((burst) => {
        const time = elapsed - burst.delay;
        if (time < 0 || time > RISE + LIFE) return;
        ctx.fillStyle = burst.color;
        ctx.globalAlpha = 1;
        if (time < RISE) {
          const progress = 1 - (1 - time / RISE) ** 2;
          dot(burst.x, height - (height - burst.y) * progress, 4);
          return;
        }
        const seconds = (time - RISE) / 1000;
        ctx.globalAlpha = 1 - (time - RISE) / LIFE;
        burst.speeds.forEach((speed, n) => {
          const angle = (n / burst.speeds.length) * Math.PI * 2;
          dot(
            burst.x + Math.cos(angle) * speed * seconds,
            burst.y + Math.sin(angle) * speed * seconds + 60 * seconds ** 2,
            3
          );
        });
      });
      if (elapsed >= RISE && !text.textContent) showText();
      if (layer.isConnected) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const countdown = document.getElementById('countdown');
  const countdownTime = document.getElementById('countdown-time');
  let nextSmall = DAY_START;
  let bigShown = false;

  function tick() {
    const now = Date.now();
    const isToday = now >= DAY_START && now < MIDNIGHT;
    countdown.hidden = !isToday;
    if (isToday) {
      const left = Math.ceil((MIDNIGHT - now) / 1000);
      countdownTime.textContent = [left / 3600, (left / 60) % 60, left % 60]
        .map((part) => String(Math.floor(part)).padStart(2, '0'))
        .join(':');
    }
    if (document.hidden || preview !== null) return;
    if (isToday && now >= nextSmall) {
      nextSmall = now + DAY_INTERVAL;
      play(SMALL);
    } else if (!bigShown && now >= MIDNIGHT && now < UNTIL) {
      bigShown = true;
      play(BIG);
    }
  }

  window.playFireworks = () => play(BIG);
  tick();
  setInterval(tick, 250);
  if (preview !== null) play(preview === 'polnoc' ? BIG : SMALL);
})();
