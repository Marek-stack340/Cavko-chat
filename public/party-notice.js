(() => {
  const KEY = 'chatPartyNotice2026';
  const VISITOR_KEY = 'chatPartyVisitorId';
  const SYNCED_KEY = 'chatPartyNoticeSynced';
  const FROM = Date.parse('2026-12-31T00:00:00+01:00');
  const UNTIL = Date.parse('2026-12-31T20:00:00+01:00');

  async function saveAnswer() {
    const answer = localStorage.getItem(KEY);
    const token = localStorage.getItem('chatAuthToken') || '';
    const state = `${answer}|${token}`;
    if (!answer || localStorage.getItem(SYNCED_KEY) === state) return;

    let visitorId = localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
      visitorId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
    try {
      const response = await fetch('/api/party-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ visitorId, answer })
      });
      if (response.ok) localStorage.setItem(SYNCED_KEY, state);
    } catch (error) {
      console.warn('Party answer was not saved', error);
    }
  }

  saveAnswer();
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
      saveAnswer();
    });
  });
  render();
  setInterval(render, 60000);
})();
