/* Shared by index.html, speakers.html and talks.html.
   Each part runs only on the page that has its element. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || '') || /^[\w./-]+$/.test(u || '') ? u : '';
  const speakers = typeof SPEAKERS !== 'undefined' ? SPEAKERS : [];
  const byId = Object.fromEntries(speakers.map(s => [s.id, s]));
  const photo = id => 'assets/img/speakers/' + id + '.jpg';
  const paras = (s, cls) => String(s).split(/\n\s*\n/).map(p => `<p${cls ? ` class="${cls}"` : ''}>${esc(p.trim())}</p>`).join('');
 
  // Skip entries with a mistake (unknown speaker, bad date) instead of letting them break the page
  const loaded = typeof TALKS !== 'undefined';
  const validDate = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || ''); if (!m) return false;
    const d = new Date(+m[1], m[2] - 1, +m[3]); return d.getMonth() === m[2] - 1 && d.getDate() === +m[3]; };
  const talks = (loaded ? TALKS : []).filter(Boolean)
    .map(t => ({ ...t, id: String(t.id || '').trim().toLowerCase() }))
    .filter(t => { const ok = byId[t.id] && validDate(t.date); if (!ok) console.warn('data/talks.js: entry skipped (check id and date)', t); return ok; });
 
  // dates: parse "YYYY-MM-DD" as a local date
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const fmt = (s, o) => parse(s).toLocaleDateString('en-GB', o);
  const long = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const isUp = t => parse(t.date) >= today;
 
  const upcoming = talks.filter(isUp).sort((a, b) => parse(a.date) - parse(b.date));
  const past = talks.filter(t => !isUp(t)).sort((a, b) => parse(b.date) - parse(a.date));
  const ordered = [...upcoming, ...past];
 
  if ($('note')) $('note').textContent = typeof SERIES_NOTE !== 'undefined' ? SERIES_NOTE : '';
  const venue = typeof SERIES_VENUE !== 'undefined' ? SERIES_VENUE : '';
  if ($('when')) $('when').textContent = [typeof SERIES_DAY !== 'undefined' ? SERIES_DAY : '', venue].filter(Boolean).join(' · ');
 
  // "Abstract" and "Slides" links of a talk
  const slidesLink = t => { const u = safeUrl(t.slides);
    return u ? `<a class="abs" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Slides: ${esc(t.title)}">Slides</a>` : '<span class="soon">Slides not added yet</span>'; };
  const links = (t, i) => `<div class="links">${t.abstract ? `<button class="abs" type="button" data-talk="${i}">Abstract</button>` : ''}${slidesLink(t)}</div>`;
 
  // Next talk
  const nx = upcoming[0];
  if (nx && $('next')) {
    const el = $('next');
    el.classList.remove('tba');
    el.innerHTML = `<img src="${esc(photo(nx.id))}" alt="">
      <div><div class="k">Next talk · ${esc(long(nx.date))}</div>
      <div class="t"><button class="tt" type="button" data-talk="0">${esc(nx.title)}</button></div>
      <div class="m">${esc(byId[nx.id].name)}${venue ? '<br>' + esc(venue) : ''}</div>
      ${links(nx, 0)}</div>`;
  }
 
  // Speaker grid
  const count = id => talks.filter(t => t.id === id).length;
  const countText = n => n === 0 ? 'No talks yet' : n === 1 ? '1 talk' : n + ' talks';
  if ($('grid')) $('grid').innerHTML = speakers.map(s => `
    <button class="sp" type="button" data-id="${esc(s.id)}">
      <span class="ph"><img src="${esc(photo(s.id))}" alt="${esc(s.name)}" loading="lazy"></span>
      <span class="n">${esc(s.name)}</span>
      <span class="c">${esc(s.role ? s.role + ' · ' : '')}${countText(count(s.id))}</span>
    </button>`).join('');
 
  // Talk rows: all of them on talks.html, the ones after the next talk on index.html
  const row = (t, i) => `
    <li>
      <span class="d">${esc(fmt(t.date, { day: 'numeric', month: 'short', year: 'numeric' }))}<small>${esc(fmt(t.date, { weekday: 'long' }))}</small></span>
      <a class="who" href="speakers.html#${esc(t.id)}"><img src="${esc(photo(t.id))}" alt=""><span>${esc(byId[t.id].name)}</span></a>
      <div class="ti"><button class="tt" type="button" data-talk="${i}">${esc(t.title)}</button>${isUp(t) ? '<span class="tag">Upcoming</span>' : ''}${links(t, i)}</div>
    </li>`;
  if ($('list')) $('list').innerHTML = ordered.length ? ordered.map(row).join('')
    : `<li class="empty">${loaded ? 'The first talks will be listed here soon.' : 'The talk list could not be loaded. If you just edited data/talks.js, check it for a missing comma or quote.'}</li>`;
  if ($('soon')) {
    const rows = upcoming.map(row).slice(1, 4);
    $('soon').innerHTML = rows.join('');
    $('soon').hidden = $('soonTitle').hidden = !rows.length;
  }
 
  // Pop-ups (added here so that every page has the same ones)
  document.body.insertAdjacentHTML('beforeend', `
  <dialog id="dlg" aria-labelledby="dname">
    <div class="dh"><img id="dimg" alt=""><div><h3 id="dname"></h3><p id="dcount"></p></div>
      <button class="x" id="close" type="button" aria-label="Close">×</button></div>
    <div class="db" id="dbody"></div>
  </dialog>
  <dialog id="tdlg" aria-labelledby="ttitle">
    <div class="dh"><img id="timg" alt=""><div><p id="tmeta" style="margin:0 0 6px"></p><h3 id="ttitle"></h3></div>
      <button class="x" id="tclose" type="button" aria-label="Close">×</button></div>
    <div class="db" id="tbody"></div>
  </dialog>`);
 
  // Speaker panel
  const dlg = $('dlg');
  function openSpeaker(id) {
    const s = byId[id]; if (!s) return;
    const mine = ordered.filter(t => t.id === id);
    $('dimg').src = photo(id);
    $('dimg').alt = s.name;
    $('dname').textContent = s.name;
    $('dcount').textContent = (s.role ? s.role + ' · ' : '') + countText(mine.length);
    $('dbody').innerHTML = mine.length ? mine.map(t => {
      return `<div class="tk"><div class="d">${esc(long(t.date))}${isUp(t) ? '<span class="tag">Upcoming</span>' : ''}</div>
        <h4>${esc(t.title)}</h4>${t.abstract ? paras(t.abstract) : ''}
        <div class="links">${slidesLink(t)}</div></div>`;
    }).join('') : '<div class="tk"><p>No talks yet. Their first talk will appear here.</p></div>';
    if (!dlg.open) dlg.showModal();
    if (location.hash !== '#' + id) location.hash = id;
  }
  function closeSpeaker() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); });
  $('close').addEventListener('click', closeSpeaker);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeSpeaker(); });
 
  // Talk pop-up with the abstract
  const tdlg = $('tdlg');
  function openTalk(i) {
    const t = ordered[i]; if (!t || !byId[t.id]) return;
    const s = byId[t.id], u = safeUrl(t.slides);
    $('timg').src = photo(t.id);
    $('timg').alt = s.name;
    $('tmeta').textContent = s.name + ' · ' + long(t.date) + (isUp(t) ? ' · Upcoming' : '');
    $('ttitle').textContent = t.title;
    $('tbody').innerHTML =
      (t.abstract ? paras(t.abstract, 'ab') : '<p class="none">The abstract will be added soon.</p>') +
      `<div class="row">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">View slides</a>` : '<span class="soon" style="align-self:center">Slides not added yet</span>'}
        <a class="alt" href="speakers.html#${esc(t.id)}">All talks by ${esc(s.name)}</a></div>`;
    if (dlg.open) dlg.close();
    if (!tdlg.open) tdlg.showModal();
  }
  const closeTalk = () => { if (tdlg.open) tdlg.close(); };
  $('tclose').addEventListener('click', closeTalk);
  tdlg.addEventListener('click', e => { if (e.target === tdlg) closeTalk(); });
 
  document.addEventListener('click', e => {
    const tk = e.target.closest('[data-talk]');
    if (tk) { openTalk(+tk.dataset.talk); return; }
    const b = e.target.closest('[data-id]');
    if (b) openSpeaker(b.dataset.id);
  });
  // speakers.html#santanu opens that speaker; the old index.html#santanu links are sent there
  const route = () => { const id = location.hash.slice(1);
    if (!byId[id]) closeSpeaker(); else if ($('grid')) openSpeaker(id); else location.replace('speakers.html#' + id); };
  addEventListener('hashchange', route); route();
 
  // footer: number of talks
  $('upd').textContent = talks.length ? countText(talks.length) + ' listed' : 'Weekly talks by Lab 401';
 
  if ($('list')) addEventListener('claude:export', e => e.detail.setRows('#list', ordered.map(t => ({
    Date: t.date, Speaker: byId[t.id]?.name || t.id, Title: t.title, Abstract: t.abstract || '', Slides: t.slides || '' }))));
}