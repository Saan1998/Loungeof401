{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const speakers = (typeof SPEAKERS !== 'undefined' ? SPEAKERS : []);
  let token = null, talks = [], editing = null, sameDateOk = '';
  const nameOf = id => (speakers.find(s => s.id === id) || {}).name || id;
  const show = (el, text, kind) => { el.className = 'msg ' + kind; el.innerHTML = text; };
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const niceDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };

  $('speaker').innerHTML = '<option value="">Choose…</option>' + speakers.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  $('abstract').addEventListener('input', () => $('count').textContent = $('abstract').value.length + ' / 3000');

  if (typeof LOUNGE_KEY === 'undefined') {
    show($('lockMsg'), 'This page is not set up yet. The site owner needs to run <a href="setup.html">setup</a> once.', 'info');
    $('unlockBtn').disabled = true;
  }

  // Step 1: unlock
  $('lockForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('unlockBtn'); btn.disabled = true; btn.textContent = 'Checking…';
    try {
      try { token = await unlockSecret(LOUNGE_KEY, $('pw').value); }
      catch { throw new Error('Wrong password. Please try again.'); }
      await checkAccess(token);
      await refresh();
      $('pw').value = '';
      $('lock').classList.add('hide'); $('editor').classList.remove('hide');
      $('speaker').focus();
    } catch (err) {
      token = null;
      show($('lockMsg'), esc(err.status === 401 ? 'The saved GitHub key has expired or was removed. Ask the site owner to run setup again.' : err.message), 'err');
    } finally { btn.disabled = false; btn.textContent = 'Unlock'; }
  });

  async function refresh() {
    const file = await getFile(token, REPO.talksPath);
    if (!file) throw new Error('data/talks.js was not found in the repository.');
    talks = readTalksFile(file.text);
    renderList();
  }

  function renderList() {
    const t0 = todayStr();
    const up = talks.filter(t => t.date >= t0).sort((a, b) => a.date.localeCompare(b.date));
    const past = talks.filter(t => t.date < t0).sort((a, b) => b.date.localeCompare(a.date));
    const all = [...up, ...past];
    $('talkList').innerHTML = all.length ? all.map((t, i) => `
      <li><span class="d">${esc(niceDate(t.date))}</span>
        <span><span class="t">${esc(t.title)}</span><br><span class="s">${esc(nameOf(t.id))}${t.date >= t0 ? ' · upcoming' : ''}</span></span>
        <button type="button" data-i="${i}">Edit</button></li>`).join('')
      : '<li><span class="s">No talks yet. Use "Add a new talk".</span></li>';
    $('talkList').querySelectorAll('button[data-i]').forEach(b => b.addEventListener('click', () => startEdit(all[+b.dataset.i])));
  }

  // tabs
  function setTab(edit, keepMsg) {
    $('tabAdd').setAttribute('aria-selected', !edit); $('tabEdit').setAttribute('aria-selected', edit);
    $('pickPane').classList.toggle('hide', !edit);
    $('talkForm').classList.toggle('hide', edit);
    if (!keepMsg) $('msg').className = 'msg';
    if (!edit) startAdd();
  }
  $('tabAdd').addEventListener('click', () => setTab(false));
  $('tabEdit').addEventListener('click', () => setTab(true));

  function fill(t) {
    sameDateOk = '';
    $('speaker').value = t.id || ''; $('date').value = t.date || ''; $('title').value = t.title || '';
    $('abstract').value = t.abstract || ''; $('slides').value = t.slides || '';
    $('count').textContent = $('abstract').value.length + ' / 3000';
  }
  function startAdd() {
    editing = null; fill({});
    $('formTitle').textContent = 'Add a new talk';
    $('formSub').textContent = 'It appears on the website about 1–2 minutes after you save.';
    $('saveBtn').textContent = 'Save talk';
    $('cancelBtn').classList.add('hide'); $('deleteBtn').classList.add('hide');
  }
  function startEdit(t) {
    editing = { ...t }; fill(t); $('msg').className = 'msg';
    $('pickPane').classList.add('hide'); $('talkForm').classList.remove('hide');
    $('formTitle').textContent = 'Edit talk';
    $('formSub').textContent = 'Change anything below, then save.';
    $('saveBtn').textContent = 'Save changes';
    $('cancelBtn').classList.remove('hide'); $('deleteBtn').classList.remove('hide');
    $('deleteBtn').textContent = 'Delete this talk'; delete $('deleteBtn').dataset.sure;
    $('title').focus();
  }
  $('cancelBtn').addEventListener('click', () => setTab(true));

  // a blank line starts a new paragraph; single line breaks (e.g. from a PDF) become spaces
  const cleanAbstract = s => s.trim().split(/\n\s*\n/).map(p => p.trim().replace(/\s*\n\s*/g, ' ')).join('\n\n');

  // stops the first save when another talk has the same date; saving again goes ahead
  function checkDate(list, t, skip) {
    const other = list.find((x, i) => i !== skip && x.date === t.date);
    if (!other || sameDateOk === t.date) return;
    sameDateOk = t.date;
    const e = new Error(`${nameOf(other.id)} already has a talk on ${niceDate(t.date)} ("${other.title}"). Change the date, or press save again to keep both.`);
    e.warning = true; throw e;
  }

  function readForm() {
    const t = { id: $('speaker').value, date: $('date').value, title: $('title').value.trim(),
                abstract: cleanAbstract($('abstract').value), slides: $('slides').value.trim() };
    if (!t.id) throw new Error('Please choose the speaker.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date)) throw new Error('Please choose the date.');
    if (!t.title) throw new Error('Please enter the talk title.');
    if (t.slides && !/^https?:\/\//i.test(t.slides)) throw new Error('The slides link should start with https://');
    return t;
  }

  async function save(change, message, done) {
    const btns = [$('saveBtn'), $('deleteBtn')]; btns.forEach(b => b.disabled = true);
    show($('msg'), 'Saving…', 'info');
    try {
      const res = await updateTalks(token, change, message);
      await refresh();
      const url = res && res.commit && res.commit.html_url;
      show($('msg'), esc(done) + ' The website updates in about 1–2 minutes.' + (url ? ` <a href="${esc(url)}">View the change on GitHub</a>.` : ''), 'ok');
      return true;
    } catch (err) {
      show($('msg'), esc(err.warning ? err.message : err.status === 401 ? 'The saved GitHub key has expired. Ask the site owner to run setup again.' : 'Could not save: ' + err.message), 'err');
      return false;
    } finally { btns.forEach(b => b.disabled = false); }
  }

  $('talkForm').addEventListener('submit', async e => {
    e.preventDefault();
    let t; try { t = readForm(); } catch (err) { show($('msg'), esc(err.message), 'err'); return; }
    if (!editing) {
      if (talks.some(x => sameTalk(x, t))) { show($('msg'), 'This talk is already listed.', 'err'); return; }
      const ok = await save(list => { checkDate(list, t, -1); return [...list, t]; }, `Add talk: ${nameOf(t.id)}, ${t.date}`, `Saved "${t.title}".`);
      if (ok) startAdd();
    } else {
      const orig = editing;
      const ok = await save(list => {
        const i = list.findIndex(x => sameTalk(x, orig));
        if (i < 0) throw new Error('This talk was changed or removed by someone else. Reopen "Edit a talk" and try again.');
        if (t.date !== orig.date) checkDate(list, t, i);
        list[i] = { ...list[i], ...t }; return list;
      }, `Edit talk: ${nameOf(t.id)}, ${t.date}`, `Updated "${t.title}".`);
      if (ok) editing = { ...t };
    }
  });

  // delete asks twice, inside the page
  $('deleteBtn').addEventListener('click', async () => {
    const b = $('deleteBtn');
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Click again to delete'; return; }
    const orig = editing;
    const ok = await save(list => {
      const i = list.findIndex(x => sameTalk(x, orig));
      if (i < 0) throw new Error('This talk was already removed.');
      list.splice(i, 1); return list;
    }, `Delete talk: ${nameOf(orig.id)}, ${orig.date}`, `Deleted "${orig.title}".`);
    if (ok) setTab(true, true);
  });

  startAdd();
  $('date').min = '2024-01-01';
}
