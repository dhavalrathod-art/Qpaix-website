// Careers page: job details toggle, "Apply now" -> fills the position in the one common form, resume upload, validation.
(function () {
  // ---------- 1. View details toggle ----------
  document.querySelectorAll('.job-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const job = btn.closest('.job');
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      job.classList.toggle('is-open', open);
      btn.querySelector('[data-toggle-text]').textContent = open ? 'Hide details' : 'View details';
    });
  });

  // ---------- 2. Apply now -> scroll to form and pick the role ----------
  const form = document.querySelector('[data-apply-form]');
  if (!form) return;
  const position = form.querySelector('#a-position');

  const pickRole = (role, scroll) => {
    const opt = [...position.options].find((o) => o.value === role || o.text === role);
    if (opt) position.value = opt.value;
    position.classList.remove('is-invalid', 'is-picked');
    void position.offsetWidth; // restart the flash animation
    position.classList.add('is-picked');
    if (scroll) {
      document.getElementById('apply').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => form.querySelector('#a-name').focus({ preventScroll: true }), 700);
    }
  };

  document.querySelectorAll('[data-apply]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      // If the success message is showing, bring the form back
      document.querySelector('[data-form-body]').hidden = false;
      document.querySelector('[data-form-success]').hidden = true;
      pickRole(btn.dataset.apply, true);
    });
  });

  // Link like careers.html?role=java-developer#apply also pre-selects the role
  const slug = new URLSearchParams(location.search).get('role');
  if (slug) {
    const card = document.querySelector(`[data-job="${CSS.escape(slug)}"] [data-apply]`);
    if (card) pickRole(card.dataset.apply, false);
  }

  // ---------- 3. Resume upload ----------
  const drop = form.querySelector('[data-drop]');
  const file = form.querySelector('[data-resume]');
  const title = form.querySelector('[data-drop-title]');
  const hint = form.querySelector('[data-drop-hint]');
  const dropBtn = form.querySelector('[data-drop-btn]');
  const MAX = 5 * 1024 * 1024;
  const OK = /\.(pdf|docx?)$/i;

  const fileOk = () => file.files.length === 1 && OK.test(file.files[0].name) && file.files[0].size <= MAX;
  const showFile = () => {
    const f = file.files[0];
    if (!f) { title.textContent = 'Click to upload or drag your file here'; hint.textContent = 'PDF, DOC or DOCX, up to 5 MB'; dropBtn.textContent = 'Browse'; return; }
    title.textContent = f.name;
    hint.textContent = (f.size / 1024 / 1024).toFixed(2) + ' MB' + (fileOk() ? '' : ' – this file is not allowed');
    dropBtn.textContent = 'Change';
    checkFile();
  };
  const checkFile = () => { const ok = fileOk(); drop.classList.toggle('is-invalid', !ok); return ok; };

  file.addEventListener('change', showFile);
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-drag'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-drag'); }));
  drop.addEventListener('drop', (e) => {
    if (!e.dataTransfer.files.length) return;
    const dt = new DataTransfer();
    dt.items.add(e.dataTransfer.files[0]);
    file.files = dt.files;
    showFile();
  });

  // ---------- 4. Validation + thank-you ----------
  const fields = form.querySelectorAll('.field[required], #a-link');
  const consent = form.querySelector('[data-consent]');
  const consentErr = form.querySelector('[data-consent-error]');
  const check = (el) => {
    const ok = el.required ? el.checkValidity() && el.value.trim().length > 0 : el.checkValidity();
    el.classList.toggle('is-invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  const checkConsent = () => { consentErr.style.display = consent.checked ? 'none' : 'block'; return consent.checked; };

  fields.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.classList.contains('is-invalid')) check(el); });
  });
  consent.addEventListener('change', () => { if (consentErr.style.display === 'block') checkConsent(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach((el) => { if (!check(el) && !firstBad) firstBad = el; });
    if (!checkFile() && !firstBad) firstBad = file;
    if (!checkConsent() && !firstBad) firstBad = consent;
    if (firstBad) {
      (firstBad === file ? drop : firstBad).scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstBad.focus({ preventScroll: true });
      return;
    }
    // TODO: send to the backend, e.g. fetch('/api/applications', { method: 'POST', body: new FormData(form) })
    document.querySelector('[data-success-name]').textContent = form.querySelector('#a-name').value.trim().split(' ')[0] || 'there';
    document.querySelector('[data-success-role]').textContent = position.value;
    document.querySelector('[data-form-body]').hidden = true;
    const done = document.querySelector('[data-form-success]');
    done.hidden = false;
    done.focus();
    document.getElementById('apply-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.reset();
    showFile();
  });
})();
