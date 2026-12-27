(function () {
  const S = window.OSStore, D = window.OSDesktop, phone = !D;
  const $ = (q, r = document) => r.querySelector(q), all = (q, r = document) => [...r.querySelectorAll(q)];
  const L = (ru, en) => (S.getPrefs().lang === 'en' ? en : ru);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const save = async () => { try { await S.save(); return true; } catch (e) { alert(L('Не хватило места', 'Not enough space')); return false; } };
  const pickFile = (accept, many, cb) => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = many; i.onchange = () => cb([...i.files]); i.click(); };
  const shrink = (f, max) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); ok(c.toDataURL('image/jpeg', 0.75)); }; im.onerror = no; im.src = URL.createObjectURL(f); });
  const openLink = (u) => { if (phone) location.href = u; else window.open(u); };

  /* click sounds, off by default */
  let ac;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn,.nav-btn,.chip,input[type=checkbox]');
    if (!b || !S.getPrefs().clicks) return;
    ac = ac || new AudioContext(); ac.resume();
    const notes = b.matches('.primary') ? [659, 988] : b.matches('.nav-btn') ? [523, 784] : b.matches('.danger') ? [330, 247] : [880];
    notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.07; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2); });
  }, true);

  /* wallpaper */
  const WALLS = { '': ['Нет', 'None'], aurora: ['Сияние', 'Aurora'], sunset: ['Закат', 'Sunset'], ocean: ['Океан', 'Ocean'], own: ['Своё фото', 'Own photo'] };
  const GRAD = { aurora: 'linear-gradient(160deg,#07131f,#12664f 40%,#3b2a7a 75%,#0b0d22)', sunset: 'linear-gradient(170deg,#1b1240,#7a2e6b 50%,#d9685a)', ocean: 'linear-gradient(180deg,#06152e,#0b5273 55%,#0f8b8d)' };
  function wall() {
    const k = S.getPrefs().wall || '', img = localStorage.getItem('openshifting.wall');
    const bg = k === 'own' && img ? `linear-gradient(rgba(8,8,22,.55),rgba(8,8,22,.55)),url("${img}")` : GRAD[k];
    const r = document.documentElement;
    if (r.dataset.wall === k && r.dataset.wallSize === String((bg || '').length)) return;
    r.dataset.wall = k; r.dataset.wallSize = String((bg || '').length);
    if (bg) r.style.setProperty('--wall', bg); else r.style.removeProperty('--wall');
  }

  function settings() {
    const anchor = $('#set-wipe'); if (!anchor || $('#m-set')) return;
    const p = S.getPrefs(), stt = JSON.parse(localStorage.getItem('openshifting.stt') || '{}');
    const card = make(`<div id="m-set">
      <div class="card"><h3>${L('Звуки и обои', 'Sounds and wallpaper')}</h3>
        <label class="check"><input type="checkbox" id="m-clicks" ${p.clicks ? 'checked' : ''}><span>${L('Звуки нажатия кнопок', 'Button click sounds')}</span></label>
        <div class="row mt8">${Object.entries(WALLS).map(([k, n]) => `<button class="btn small ${(p.wall || '') === k ? 'primary' : ''}" data-wall="${k}">${L(...n)}</button>`).join('')}</div></div>
      ${phone ? '' : `<div class="card"><h3>${L('Голосовой ввод', 'Voice input')}</h3>
        <select id="m-prov"><option value="whisper">${L('Whisper на этом компьютере', 'Whisper on this computer')}</option><option value="grok" ${stt.prov === 'grok' ? 'selected' : ''}>Grok (xAI) API</option></select>
        <input type="password" id="m-key" class="mt8" placeholder="${L('Ключ xAI (для Grok)', 'xAI key (for Grok)')}" value="${esc(stt.key)}">
        <div class="small muted mt8">${L('Grok: создайте ключ на console.x.ai (услуга платная) и вставьте сюда, запись уходит на сервер xAI. Whisper: при первой диктовке программа скачает whisper.cpp с официального GitHub и модель с Hugging Face (150–500 МБ, по объёму памяти), дальше работает без интернета.', 'Grok: create a key at console.x.ai (paid) and paste it here; audio goes to xAI. Whisper: on first use the app downloads whisper.cpp from its official GitHub and a model from Hugging Face (150–500 MB), then works offline.')}</div></div>`}
      <div class="card"><h3>${L('Полная резервная копия', 'Full backup')}</h3><div class="row"><button class="btn" id="m-backup">${L('Сохранить всё', 'Back up everything')}</button><button class="btn" id="m-restore">${L('Восстановить из файла', 'Restore from file')}</button></div>
        ${phone ? `<div class="small muted mt8">${L('На телефоне копия попадает в буфер обмена: вставьте её в заметку или файл .json.', 'On the phone the backup is copied to the clipboard: paste it into a note or a .json file.')}</div><textarea id="m-paste" class="mt8" rows="2" placeholder="${L('…или вставьте копию сюда и нажмите «Восстановить из файла»', '…or paste a backup here and press Restore')}"></textarea>` : ''}</div>
      <div class="card"><div class="small muted">${L('Это бета-версия, в ней могут быть ошибки.', 'This is a beta version and may contain bugs.')}</div></div></div>`);
    anchor.closest('.card').before(card);
    $('#m-clicks').onchange = (e) => S.setPref('clicks', e.target.checked);
    all('[data-wall]', card).forEach(b => b.onclick = () => {
      const set = (k) => { S.setPref('wall', k); wall(); all('[data-wall]', card).forEach(x => x.classList.toggle('primary', x.dataset.wall === k)); };
      if (b.dataset.wall !== 'own') return set(b.dataset.wall);
      pickFile('image/*', false, async ([f]) => { try { localStorage.setItem('openshifting.wall', await shrink(f, 1600)); set('own'); } catch (e) { alert(L('Не удалось загрузить картинку', 'Could not load the image')); } });
    });
    if (!phone) ['prov', 'key'].forEach(k => { $('#m-' + k).onchange = () => localStorage.setItem('openshifting.stt', JSON.stringify({ prov: $('#m-prov').value, key: $('#m-key').value.trim() })); });
    $('#m-backup').onclick = backup;
    $('#m-restore').onclick = () => { const t = $('#m-paste'); if (t && t.value.trim()) return restore(t.value); pickFile('.json,application/json', false, async ([f]) => restore(await f.text())); };
  }

  const adb = () => new Promise((ok, no) => { const r = indexedDB.open('os-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const atx = async (mode, fn) => { const d = await adb(); return new Promise((ok, no) => { const t = d.transaction('a', mode), q = fn(t.objectStore('a')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
  const KEYS = ['openshifting.state', 'openshifting.vault', 'openshifting.prefs', 'openshifting.wall'];
  const toURL = (blob) => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
  async function backup() {
    const data = {}; KEYS.forEach(k => { const v = localStorage.getItem(k); if (v) data[k] = v; });
    const audio = [];
    for (const a of await atx('readonly', s => s.getAll())) audio.push({ id: a.id, name: a.name, group: a.group, data: await toURL(a.blob) });
    const text = JSON.stringify({ app: 'openshifting-full', data, audio });
    if (phone) { try { await navigator.clipboard.writeText(text); alert(L('Копия в буфере обмена', 'Backup copied')); } catch (e) { alert(L('Копия слишком большая для буфера', 'Backup is too large for the clipboard')); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = 'OpenShifting-backup-' + S.todayKey() + '.json'; a.click();
  }
  async function restore(text) {
    try {
      const b = JSON.parse(text); if (b.app !== 'openshifting-full' || !(b.data['openshifting.state'] || b.data['openshifting.vault'])) throw 0;
      if (!confirm(L('Заменить все текущие данные данными из копии?', 'Replace all current data with the backup?'))) return;
      const blobs = []; for (const a of b.audio || []) { if (!/^data:/.test(a.data)) throw 0; blobs.push({ id: a.id, name: a.name, group: a.group, blob: await (await dataBlob(a.data)) }); }
      await atx('readwrite', s => s.clear());
      for (const x of blobs) await atx('readwrite', s => s.put(x));
      KEYS.forEach(k => { localStorage.removeItem(k); if (typeof b.data[k] === 'string') localStorage.setItem(k, b.data[k]); });
      if (D && D.writeData) { const f = { prefs: JSON.parse(b.data['openshifting.prefs'] || '{}') }; if (b.data['openshifting.vault']) f.vault = JSON.parse(b.data['openshifting.vault']); else f.state = JSON.parse(b.data['openshifting.state']); await D.writeData(f); }
      location.reload();
    } catch (e) { alert(L('Это не копия OpenShifting или она повреждена', 'Not an OpenShifting backup, or it is damaged')); }
  }
  const dataBlob = (u) => { const [h, d] = u.split(','), bin = atob(d), n = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) n[i] = bin.charCodeAt(i); return new Blob([n], { type: h.slice(5).split(';')[0] }); };

  /* voice input */
  let rec = null;
  async function wav(blob) {
    const ctx = new OfflineAudioContext(1, 1, 16000), a = await ctx.decodeAudioData(await blob.arrayBuffer());
    const o = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), s = o.createBufferSource(); s.buffer = a; s.connect(o.destination); s.start();
    const x = (await o.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + x.length * 2));
    const w = (p, t) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true);
    x.forEach((n, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, n)) * 32767, true));
    return new Uint8Array(v.buffer);
  }
  async function dictate(btn, field) {
    if (phone) { field.focus(); alert(L('Нажмите значок микрофона на клавиатуре (Google Голосовой ввод).', 'Tap the microphone on your keyboard (Google voice typing).')); return; }
    if (rec) return rec.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [], label = btn.textContent;
      rec = new MediaRecorder(stream); rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach(t => t.stop()); rec = null; btn.disabled = true; btn.textContent = L('Распознаю…', 'Transcribing…');
        const c = JSON.parse(localStorage.getItem('openshifting.stt') || '{}');
        try {
          const r = await D.stt(c.prov || 'whisper', c.key || '', await wav(new Blob(parts)));
          if (r.error) alert(r.error); else if (field.isConnected) { field.setRangeText(r.text + ' ', field.selectionStart, field.selectionEnd, 'end'); field.dispatchEvent(new Event('input', { bubbles: true })); }
        } catch (e) { alert(e.message); }
        btn.disabled = false; btn.textContent = label;
      };
      rec.start(); btn.textContent = L('■ Остановить запись', '■ Stop recording');
    } catch (e) { alert(L('Нет доступа к микрофону', 'No microphone access')); }
  }

  /* hybrid editing: formatted view that writes markdown back */
  const TOKEN = /(\[\[m:[^\]]+\]\])/;
  function hybrid(el, ta) {
    const box = make('<div class="r-text m-hyb hidden" contenteditable="true" translate="no"></div>');
    ta.after(box);
    let seen = null;
    const draw = () => {
      const media = {}; const prev = $('#ed-preview .r-text', el);
      box.innerHTML = ta.value.split(TOKEN).map(part => {
        if (TOKEN.test(part)) return `<span contenteditable="false" data-tok="${esc(part)}">${window.OSMedia ? window.OSMedia(part) : esc(part)}</span>`;
        return esc(part).replace(/^&gt; (.*)$/gm, '<blockquote>$1</blockquote>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\W)\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/(^|\W)_([^_\n]+)_/g, '$1<u>$2</u>');
      }).join('');
      seen = ta.value;
    };
    const md = (n) => {
      if (n.nodeType === 3) return n.nodeValue;
      if (n.dataset.tok) return n.dataset.tok;
      if (n.tagName === 'BR') return '\n';
      const t = [...n.childNodes].map(md).join(''), mark = { B: '**', STRONG: '**', I: '*', EM: '*', U: '_' }[n.tagName];
      if (mark) return t.trim() ? mark + t + mark : t;
      if (n.tagName === 'BLOCKQUOTE' || n.tagName === 'QUOTE') return '> ' + t;
      if (n.tagName === 'DIV' || n.tagName === 'P') return '\n' + t.replace(/\n$/, '');
      return t;
    };
    box.oninput = () => { seen = ta.value = [...box.childNodes].map(md).join(''); ta.dispatchEvent(new Event('input', { bubbles: true })); };
    box.onpaste = (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); };
    const on = () => !box.classList.contains('hidden');
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cmd="bold"],[data-cmd="italic"],[data-cmd="underline"]');
      if (b && on()) { e.stopPropagation(); e.preventDefault(); box.focus(); document.execCommand(b.dataset.cmd); }
    }, true);
    const btn = make(`<button class="btn small">${L('Гибридный режим', 'Hybrid mode')}</button>`);
    btn.onclick = () => {
      const enable = !on();
      box.classList.toggle('hidden', !enable); ta.classList.toggle('hidden', enable); btn.classList.toggle('primary', enable);
      if (!enable) return;
      draw();
      if (!localStorage.getItem('openshifting.hybhint')) { localStorage.setItem('openshifting.hybhint', '1'); alert(L('В гибридном режиме текст сразу выглядит жирным, курсивным или подчёркнутым, и его можно править. Фото и аудио показаны прямо в тексте, удалить их можно клавишей удаления.', 'In hybrid mode text looks formatted right away and stays editable. Photos and audio appear inside the text; delete them with Backspace.')); }
    };
    const timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); if (on() && ta.value !== seen) draw(); }, 400);
    return btn;
  }

  function editor(el) {
    el.dataset.m = '1';
    const ta = $('.ed-body textarea', el), tools = $('.ed-tools', el); if (!ta || !tools) return;
    const mic = make(`<button class="btn small">🎤 ${L('Диктовать', 'Dictate')}</button>`); mic.onclick = () => dictate(mic, ta);
    tools.prepend(hybrid(el, ta), mic);
    const req = $('#ai-req', el);
    if (req) { const m2 = make('<button class="btn">🎤</button>'); m2.onclick = () => dictate(m2, req); req.after(m2); }
  }

  function reader(r) {
    r.dataset.m = '1';
    const head = $('.r-head', r), img = r.dataset.img; if (!head || !img) return;
    const lab = make(`<label class="check"><input type="checkbox" ${S.getPrefs().readerBg !== false ? 'checked' : ''}><span>${L('Фон-картинка', 'Picture background')}</span></label>`);
    const paint = (on) => { r.style.background = on ? `linear-gradient(rgba(10,10,25,.72),rgba(10,10,25,.72)),url("${img}") center/cover` : ''; r.classList.toggle('m-bg', on); };
    $('input', lab).onchange = (e) => { S.setPref('readerBg', e.target.checked); paint(e.target.checked); };
    head.append(lab); paint(S.getPrefs().readerBg !== false);
  }

  const hintMedia = () => { if (localStorage.getItem('openshifting.mediahint')) return; localStorage.setItem('openshifting.mediahint', '1'); alert(L('Вы можете встроить медиафайлы прямо в текст своего скрипта: кнопки «Фото» и «Аудио» в редакторе.', 'You can put media right inside your script text: use the Photo and Audio buttons in the editor.')); };
  function gallery(btn) {
    const c = btn.closest('.topbar').parentElement; if ($('#m-gal', c)) return;
    const st = S.getState(), v = st.visual, photos = v.photos || (v.photos = []);
    const card = make(`<div class="card" id="m-gal"><h3>${L('Фотографии', 'Photos')}</h3><button class="btn">${L('Загрузить фото', 'Upload photos')}</button><div class="vz-grid">${photos.map((p, i) => `<figure><img src="${esc(p)}"><button class="btn small ghost" data-i="${i}">✕</button></figure>`).join('')}</div></div>`);
    c.append(card);
    const redraw = () => { card.remove(); gallery(btn); };
    $('button', card).onclick = () => { hintMedia(); pickFile('image/*', true, async (files) => { for (const f of files) { photos.push(await shrink(f, 1000)); if (!(await save())) { photos.pop(); break; } } redraw(); }); };
    all('[data-i]', card).forEach(b => b.onclick = async () => { photos.splice(+b.dataset.i, 1); await save(); redraw(); });
  }

  function greeting() {
    const h = $('[data-hello]'); if (!h || $('#m-tg')) return;
    const a = make('<button class="btn small" id="m-tg">Telegram: @OpenShifting</button>'); a.onclick = () => openLink('https://t.me/OpenShifting'); h.after(a);
  }

  new MutationObserver(() => {
    wall(); settings(); greeting();
    const e = $('.editor-screen:not([data-m])'); if (e) editor(e);
    const r = $('.reader:not([data-m])'); if (r) reader(r);
    const vz = $('#vz-script'); if (vz) gallery(vz);
  }).observe(document.body, { childList: true, subtree: true });
})();
