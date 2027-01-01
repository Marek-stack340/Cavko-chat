// Asks for the age group, and for the parent's consent under 16, when the server requires it.
(() => {
  const SESSION_KEY = 'chatGuestAgeConsent';

  function askAge() {
    return new Promise((resolve) => {
      const dialog = document.createElement('dialog');
      dialog.className = 'password-dialog age-dialog';
      dialog.setAttribute('aria-labelledby', 'age-title');
      dialog.innerHTML = `
        <style>
          .age-dialog .age-option{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #cbd5e1;border-radius:12px;margin:0;cursor:pointer;font-weight:600;line-height:1.4}
          .age-dialog .age-option input{width:20px;height:20px;min-height:0;margin:1px 0 0;padding:0;flex:none;box-shadow:none}
          .age-dialog [hidden]{display:none}
          .age-dialog a{color:#1d4ed8}
        </style>
        <form class="entry-card">
          <h2 id="age-title">Koľko máš rokov?</h2>
          <label class="age-option"><input type="radio" name="age" value="16plus" required> <span>16 alebo viac</span></label>
          <label class="age-option"><input type="radio" name="age" value="under16" required> <span>Menej ako 16</span></label>
          <label class="age-option" id="age-parent" hidden><input type="checkbox" name="parent"> <span>Môj rodič alebo zákonný zástupca o tomto chate vie a súhlasí s ním aj so spracúvaním mojich údajov.</span></label>
          <p class="entry-note" id="age-parent-note" hidden>Ak rodič ešte nesúhlasil, najprv sa ho spýtaj. Ukáž mu aj pravidlá a súkromie.</p>
          <p class="entry-note">Vstupom súhlasíš s <a href="/terms" target="_blank" rel="noopener">Podmienkami</a> a so spracúvaním údajov podľa <a href="/privacy" target="_blank" rel="noopener">Zásad ochrany súkromia</a>.</p>
          <button type="submit">Pokračovať</button>
          <button class="change-password-link" type="button" data-cancel>Zrušiť</button>
        </form>`;
      document.body.append(dialog);

      const form = dialog.querySelector('form');
      const parent = form.elements.parent;
      let answer = null;
      form.addEventListener('change', () => {
        const under16 = form.elements.age.value === 'under16';
        dialog.querySelector('#age-parent').hidden = !under16;
        dialog.querySelector('#age-parent-note').hidden = !under16;
        parent.required = under16;
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const ageGroup = form.elements.age.value;
        answer = { ageGroup, parentConsent: ageGroup === 'under16' && parent.checked };
        dialog.close();
      });
      dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve(answer);
      });
      dialog.showModal();
    });
  }

  // A guest who already answered in this tab is not asked again under the same nickname.
  function savedGuestConsent(body) {
    if (body.password) return null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY));
      return saved && saved.username === body.username ? saved.consent : null;
    } catch (error) {
      return null;
    }
  }

  // Resolves to { response, data }; response is null when the person closed the question.
  window.postWithAgeConsent = async (url, body) => {
    const send = async (consent) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, ...consent })
      });
      return { response, data: await response.json().catch(() => ({})) };
    };

    const first = await send(savedGuestConsent(body));
    if (first.data.code !== 'consent_required') return first;
    const consent = await askAge();
    if (!consent) return { response: null, data: {} };
    if (!body.password) {
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: body.username, consent }));
      } catch (error) {
        // The question is simply asked again next time.
      }
    }
    return send(consent);
  };
})();
