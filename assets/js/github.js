/* Shared helpers for admin/add-talk.html and admin/setup.html.
   The GitHub key is stored in data/lounge-key.js only in encrypted form (AES-GCM),
   with the encryption key derived from the shared password (PBKDF2-SHA256).
   The locked key is public and old copies stay in the git history, so the password
   must be long, and a leaked password means the GitHub key itself must be replaced. */

const REPO = { owner: "Saan1998", name: "Loungeof401", branch: "main", talksPath: "data/talks.js", keyPath: "data/lounge-key.js" };
const PBKDF2_ITER = 600000;

const enc = new TextEncoder(), dec = new TextDecoder();
const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const utf8ToB64 = s => { const b = enc.encode(s); let out = ''; for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(out); };
const b64ToUtf8 = s => dec.decode(fromB64(s.replace(/\s/g, '')));

async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function lockSecret(secret, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(secret));
  return { v: 1, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) };
}

async function unlockSecret(box, password) {
  const key = await deriveKey(password, fromB64(box.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, key, fromB64(box.ct));
  return dec.decode(pt);   // throws if the password is wrong
}

/* ---------- GitHub API ---------- */
async function gh(token, path, opts = {}) {
  const r = await fetch('https://api.github.com' + path, {
    ...opts,
    headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token,
               'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) { const e = new Error((data && data.message) || ('GitHub error ' + r.status)); e.status = r.status; throw e; }
  return data;
}
const contentsUrl = p => `/repos/${REPO.owner}/${REPO.name}/contents/${p}`;

async function getFile(token, path) {
  try {
    const d = await gh(token, contentsUrl(path) + '?ref=' + REPO.branch + '&t=' + Date.now());
    return { text: b64ToUtf8(d.content), sha: d.sha };
  } catch (e) { if (e.status === 404) return null; throw e; }
}

async function putFile(token, path, text, sha, message) {
  return gh(token, contentsUrl(path), { method: 'PUT',
    body: JSON.stringify({ message, content: utf8ToB64(text), branch: REPO.branch, ...(sha ? { sha } : {}) }) });
}

async function checkAccess(token) {
  const repo = await gh(token, `/repos/${REPO.owner}/${REPO.name}`);
  if (!repo.permissions || !repo.permissions.push) throw new Error('This key cannot write to the repository. Give it "Contents: Read and write".');
  return repo;
}

/* ---------- talks.js reading and writing ---------- */
function readTalksFile(src) {
  // talks.js is the site's own data file from this repository
  let list;
  try { list = new Function(src + '\n;return TALKS;')(); }
  catch (e) { throw new Error('data/talks.js has a typing mistake (often a missing comma or quote). Fix it on GitHub first. Details: ' + e.message); }
  return list.filter(t => t && t.id).map(t => ({ ...t, date: String(t.date || ''), title: String(t.title || '') }));
}

function talkLine(t) {
  const parts = [`id: ${JSON.stringify(t.id)}`, `date: ${JSON.stringify(t.date)}`, `title: ${JSON.stringify(t.title)}`];
  if (t.abstract) parts.push(`abstract: ${JSON.stringify(t.abstract)}`);
  if (t.slides) parts.push(`slides: ${JSON.stringify(t.slides)}`);
  // keep any extra fields someone added by hand
  for (const [k, v] of Object.entries(t)) if (!['id', 'date', 'title', 'abstract', 'slides'].includes(k)) parts.push(`${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  return '  { ' + parts.join(', ') + ' },';
}

/* Find the "]" that closes the "[" at index `open`, skipping strings and comments. */
function matchingBracket(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2); if (i < 0) break; i++; continue; }
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++;
      continue;
    }
    if (c === '[' || c === '{' || c === '(') depth++;
    else if (c === ']' || c === '}' || c === ')') { depth--; if (depth === 0) return c === ']' ? i : -1; }
  }
  return -1;
}

function writeTalksFile(src, talks) {
  const m = /const\s+TALKS\s*=\s*\[/.exec(src);
  if (!m) throw new Error('Could not find "const TALKS = [" in talks.js.');
  const open = m.index + m[0].length - 1;          // position of "["
  const close = matchingBracket(src, open);
  if (close < 0) throw new Error('The TALKS list in talks.js looks broken (a bracket or quote is missing).');
  const sorted = [...talks].sort((a, b) => a.date.localeCompare(b.date));
  const body = '[\n' + sorted.map(talkLine).join('\n') +
    '\n\n  // Example (copy this line for the next talk, then remove the two slashes):' +
    '\n  // { id: "santanu", date: "2027-01-13", title: "Talk title", abstract: "", slides: "" },\n]';
  const out = src.slice(0, open) + body + src.slice(close + 1);
  // safety check before anything is saved: the new file must load and hold every talk
  if (readTalksFile(out).length !== talks.length)
    throw new Error('Safety check failed; nothing was saved. Please tell the site owner.');
  return out;
}

const sameTalk = (a, b) => a.id === b.id && a.date === b.date && a.title === b.title;

/* Read the latest talks.js, apply a change, and save it; retries once if someone saved in between. */
async function updateTalks(token, change, message) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const file = await getFile(token, REPO.talksPath);
    if (!file) throw new Error('data/talks.js was not found in the repository.');
    const talks = readTalksFile(file.text);
    const next = change(talks.map(t => ({ ...t })));
    const text = writeTalksFile(file.text, next);
    try { return await putFile(token, REPO.talksPath, text, file.sha, message); }
    catch (e) { if (e.status !== 409 || attempt) throw e; }
  }
}
