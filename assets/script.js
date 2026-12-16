(function () {
  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Mark the current page in the menu
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });

  // Footer year
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ===== Enquiry pop up: three short steps =====
  const ENDPOINT = 'https://formspree.io/f/mpqnavkk';
  const CLASSES = [
    ['GCSE Maths', 'Group class'],
    ['A Level Pure Maths', 'Tuesdays'],
    ['A Level Applied Maths', 'Thursdays'],
    ['Saturday Intensive', 'GCSE and A Level'],
    ['Exam Practice', 'GCSE and A Level'],
    ['Science group', 'Register interest'],
    ['English group', 'Register interest'],
    ['Computer Science group', 'Register interest'],
    ['Not sure yet', 'We can help you choose'],
  ];
  const YEARS = ['Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12', 'Year 13'];

  // Resolve legal page links from pages inside folders too
  const root = document.querySelector('link[rel="stylesheet"][href*="assets/styles.css"]');
  const base = root ? root.getAttribute('href').replace('assets/styles.css', '') : '';

  const wrap = document.createElement('div');
  wrap.className = 'enquiry';
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="enquiry-box" role="dialog" aria-modal="true" aria-labelledby="enq-title">
      <button type="button" class="enquiry-close" aria-label="Close">&times;</button>
      <form id="enquiry-form" novalidate>
        <div class="enquiry-progress" id="enq-progress">Step 1 of 3</div>
        <div class="enquiry-bar" aria-hidden="true"><span></span></div>

        <fieldset data-step="1">
          <legend><h2 id="enq-title">What would you like help with?</h2></legend>
          <div class="choice-list">
            ${CLASSES.map(([v, s]) => `<label class="choice"><input type="radio" name="class" value="${v}" /><span>${v}<small>${s}</small></span></label>`).join('')}
          </div>
        </fieldset>

        <fieldset data-step="2" hidden>
          <legend><h2>Which year is the student in?</h2></legend>
          <div class="choice-list choice-list--grid">
            ${YEARS.map(y => `<label class="choice"><input type="radio" name="year" value="${y}" /><span>${y}</span></label>`).join('')}
          </div>
        </fieldset>

        <fieldset data-step="3" hidden>
          <legend><h2>Where should we call you?</h2></legend>
          <div class="field"><label for="enq-name">Your name</label><input id="enq-name" name="parent" type="text" autocomplete="name" /></div>
          <div class="field"><label for="enq-phone">Phone number</label><input id="enq-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" /></div>
          <div class="field"><label for="enq-email">Email <span class="opt">(optional)</span></label><input id="enq-email" name="email" type="email" autocomplete="email" /></div>
          <div class="field-check">
            <input type="checkbox" id="enq-consent" name="privacy_confirmed" value="yes" />
            <label for="enq-consent">I am the parent or guardian, or I am 18 or over, and I have read the <a href="${base}privacy.html" target="_blank" rel="noopener">privacy notice</a>.</label>
          </div>
        </fieldset>

        <div class="form-status" id="enq-status" role="status" aria-live="polite" hidden></div>
        <div class="enquiry-actions">
          <button type="button" class="enquiry-back" hidden>Back</button>
          <button type="submit" class="btn btn-primary">Continue</button>
        </div>
        <p class="form-note">We only use your details to reply. No mailing lists, and no chasing if you decide not to go ahead.</p>
      </form>
      <div class="enquiry-done" hidden>
        <div class="enquiry-progress">Sent</div>
        <h2>Thank you. We will call you within one working day.</h2>
        <p>If it is urgent, call <a href="tel:+447467218151">07467 218151</a>.</p>
        <button type="button" class="btn btn-ghost enquiry-finish">Close</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);

  const form = wrap.querySelector('#enquiry-form');
  const steps = Array.from(form.querySelectorAll('[data-step]'));
  const progress = wrap.querySelector('#enq-progress');
  const bar = wrap.querySelector('.enquiry-bar span');
  const back = wrap.querySelector('.enquiry-back');
  const submit = form.querySelector('button[type="submit"]');
  const status = wrap.querySelector('#enq-status');
  const done = wrap.querySelector('.enquiry-done');
  let step = 1;
  let lastFocus = null;

  function show(n) {
    step = n;
    steps.forEach(s => s.hidden = Number(s.dataset.step) !== n);
    progress.textContent = 'Step ' + n + ' of 3';
    bar.style.width = (n / 3 * 100) + '%';
    back.hidden = n === 1;
    submit.textContent = n === 3 ? 'Send' : 'Continue';
    status.hidden = true;
    const first = steps[n - 1].querySelector('input:checked') || steps[n - 1].querySelector('input');
    if (first) first.focus();
  }

  function error(msg) {
    status.textContent = msg;
    status.className = 'form-status is-error';
    status.hidden = false;
  }

  function open(preset) {
    lastFocus = document.activeElement;
    form.reset();
    form.hidden = false;
    done.hidden = true;
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    if (preset) {
      const r = form.querySelector('input[name="class"][value="' + preset + '"]');
      if (r) { r.checked = true; show(2); return; }
    }
    show(1);
  }

  function close() {
    wrap.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('[data-enquire]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      open(el.getAttribute('data-enquire'));
    });
  });

  // Clicking or tapping an answer in steps 1 and 2 moves on by itself.
  // Keyboard users move between options with the arrow keys and press Continue.
  let pointerPick = false;
  form.addEventListener('pointerdown', e => { if (e.target.closest('.choice')) pointerPick = true; });
  form.addEventListener('change', e => {
    if (e.target.type === 'radio' && pointerPick) setTimeout(() => { if (step < 3) show(step + 1); }, 180);
    pointerPick = false;
  });

  back.addEventListener('click', () => show(step - 1));
  wrap.querySelector('.enquiry-close').addEventListener('click', close);
  wrap.querySelector('.enquiry-finish').addEventListener('click', close);
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  document.addEventListener('keydown', e => {
    if (wrap.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = Array.from(wrap.querySelectorAll('button, input, a[href]')).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (step === 1) {
      if (!form.querySelector('input[name="class"]:checked')) return error('Please pick one option.');
      return show(2);
    }
    if (step === 2) {
      if (!form.querySelector('input[name="year"]:checked')) return error('Please pick a year group.');
      return show(3);
    }
    const name = form.querySelector('#enq-name');
    const phone = form.querySelector('#enq-phone');
    const consent = form.querySelector('#enq-consent');
    [name, phone, consent].forEach(el => el.removeAttribute('aria-invalid'));
    const missing = [];
    if (!name.value.trim()) missing.push([name, 'your name']);
    if (phone.value.replace(/\D/g, '').length < 10) missing.push([phone, 'a phone number']);
    if (!consent.checked) missing.push([consent, 'the privacy confirmation']);
    if (missing.length) {
      missing.forEach(([el]) => el.setAttribute('aria-invalid', 'true'));
      missing[0][0].focus();
      return error('Please add ' + missing.map(m => m[1]).join(', ') + '.');
    }

    submit.disabled = true;
    submit.textContent = 'Sending';
    const data = new FormData(form);
    data.append('_subject', 'New Tutors Elevate enquiry: ' + data.get('class'));
    data.append('page', location.pathname);
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      form.hidden = true;
      done.hidden = false;
      done.querySelector('button').focus();
    } catch (err) {
      error('That did not send. Please call 07467 218151 or email Ilham@tutorselevate.co.uk.');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Send';
    }
  });
})();
