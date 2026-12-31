(() => {
  const KEY = 'chatPartyNotice2026';
  const FROM = Date.parse('2026-12-31T00:00:00+01:00');
  const UNTIL = Date.parse('2026-12-31T20:00:00+01:00');
  const notice = document.getElementById('party-notice');
  if (!notice) return;

  function render() {
    const answer = localStorage.getItem(KEY);
    const now = Date.now();
    notice.hidden = answer === 'no' || now < FROM || now >= UNTIL;
    document.getElementById('party-notice-actions').hidden = answer === 'yes';
    document.getElementById('party-notice-reply').hidden = answer !== 'yes';
  }

  ['yes', 'no'].forEach((answer) => {
    document.getElementById(`party-notice-${answer}`).addEventListener('click', () => {
      localStorage.setItem(KEY, answer);
      render();
    });
  });
  render();
  setInterval(render, 60000);
})();
