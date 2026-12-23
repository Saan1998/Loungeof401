{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const show = (t, k) => { $('msg').className = 'msg ' + k; $('msg').innerHTML = t; };
  // 20 characters from a 32-letter alphabet = 100 random bits
  $('gen').addEventListener('click', () => {
    const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
    const pw = [...crypto.getRandomValues(new Uint8Array(20))].map((b, i) => (i && i % 5 === 0 ? '-' : '') + abc[b % 32]).join('');
    $('p1').value = $('p2').value = pw;
    $('genOut').className = 'msg info';
    $('genOut').innerHTML = 'Filled in below too. Copy it now and share it privately: <code>' + pw + '</code>';
  });

  $('f').addEventListener('submit', async e => {
    e.preventDefault();
    const tok = $('tok').value.trim(), p1 = $('p1').value, p2 = $('p2').value;
    if (p1 !== p2) return show('The two passwords do not match.', 'err');
    if (p1.length < 16) return show('Please use at least 16 characters.', 'err');
    const b = $('go'); b.disabled = true; b.textContent = 'Working…';
    try {
      show('Checking the key…', 'info');
      await checkAccess(tok);
      show('Locking the key with the password…', 'info');
      const box = await lockSecret(tok, p1);
      if (await unlockSecret(box, p1) !== tok) throw new Error('Self-check failed. Please try again.');
      const text = '/* Locked GitHub key for admin/add-talk.html. Unreadable without the shared password. Created by admin/setup.html. */\nconst LOUNGE_KEY = ' + JSON.stringify(box) + ';\n';
      const old = await getFile(tok, REPO.keyPath);
      await putFile(tok, REPO.keyPath, text, old && old.sha, old ? 'Update locked key for Add a talk' : 'Add locked key for Add a talk');
      $('tok').value = $('p1').value = $('p2').value = '';
      $('genOut').className = 'msg'; $('genOut').textContent = '';
      show('Done. Speakers can now use <a href="add-talk.html">Add a talk</a> with the password (in about 1–2 minutes, once GitHub updates the site). <b>If this replaces an earlier key, delete the old key on <a href="https://github.com/settings/personal-access-tokens">GitHub</a> now.</b>', 'ok');
    } catch (err) {
      show(esc(err.status === 401 ? 'GitHub did not accept this key. Check that you copied all of it.' : err.status === 404 ? 'This key cannot see the Loungeof401 repository. Choose it under "Only select repositories".' : err.message), 'err');
    } finally { b.disabled = false; b.textContent = 'Lock and save'; }
  });
}
