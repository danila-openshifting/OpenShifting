(function () {
  const S = window.OSStore, $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const PROV = {
    nvidia: { name: 'NVIDIA NIM', url: 'https://integrate.api.nvidia.com/v1', models: ['nvidia/nemotron-3-super-120b-a12b', 'nvidia/nemotron-3-ultra-550b-a55b'] },
    harbor: { name: 'Token Harbor', url: 'https://tokenharbor.ai/v1', models: ['deepseek-v4.1-flash:free'] },
    custom: { name: 'Другой (OpenAI-совместимый)', url: '', models: [] }
  };
  const cfg = () => Object.assign({ on: false, prov: 'nvidia', url: PROV.nvidia.url, model: PROV.nvidia.models[0], key: '' }, JSON.parse(localStorage.getItem('openshifting.ai') || '{}'));
  const setCfg = (p) => localStorage.setItem('openshifting.ai', JSON.stringify(Object.assign(cfg(), p)));
  async function ask(task, text) {
    const c = cfg();
    if (!c.key) throw new Error('Добавьте API-ключ в настройках');
    const send = window.OSDesktop ? window.OSDesktop.ai : mobileAi;
    const r = await send(c.url.replace(/\/+$/, '') + '/chat/completions', c.key, { model: c.model, max_tokens: 4000, messages: [{ role: 'system', content: task + ' Отвечай на языке пользователя, только готовым текстом. Метки вида [[m:...]] сохраняй.' }, { role: 'user', content: text }] });
    if (r.error) throw new Error(r.error);
    return r.text;
  }

  async function mobileAi(url, key, body) {
    const h = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
    if (!h) return { error: 'ИИ недоступен на этом устройстве' };
    if (!/^https:\/\//.test(url)) return { error: 'Адрес должен начинаться с https://' };
    const r = await h.request({ method: 'POST', url, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, data: body, readTimeout: 180000 });
    if (r.status >= 300) return { error: 'Ошибка сервиса: HTTP ' + r.status };
    const d = typeof r.data === 'string' ? JSON.parse(r.data) : r.data, x = d.choices && d.choices[0] && d.choices[0].message.content;
    return x ? { text: x.replace(/<think>[\s\S]*?<\/think>/g, '').trim() } : { error: 'Пустой ответ' };
  }
  /* audio library: IndexedDB */
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('os-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('a', mode), q = fn(t.objectStore('a')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
  async function music(c, toast) {
    const list = await tx('readonly', s => s.getAll()), groups = [...new Set(list.map(x => x.group))];
    c.innerHTML = `<div class="topbar"><h1>Аудио</h1></div>
      <div class="card"><div class="row"><input type="text" id="au-group" placeholder="Группа (например, «Для сна»)" style="max-width:280px" /><input type="file" id="au-file" accept="audio/*" multiple /></div></div>
      ${groups.map(g => `<div class="card"><h3>${esc(g)}</h3>${list.filter(x => x.group === g).map(x => `<div class="row mb8"><input type="text" data-name="${x.id}" value="${esc(x.name)}" style="max-width:240px" /><audio controls loop data-au="${x.id}"></audio><button class="btn small danger" data-del="${x.id}">Удалить</button></div>`).join('')}</div>`).join('') || '<div class="empty">Добавьте свои аудиофайлы.</div>'}`;
    all('[data-au]').forEach(a => { a.src = URL.createObjectURL(list.find(x => x.id === a.dataset.au).blob); });
    $('#au-file').onchange = async (e) => {
      try { for (const f of e.target.files) await tx('readwrite', s => s.put({ id: S.uid(), name: f.name.replace(/\.\w+$/, ''), group: $('#au-group').value.trim() || 'Без группы', blob: f })); } catch (x) { toast('Не хватило места'); }
      music(c, toast);
    };
    all('[data-name]').forEach(i => i.onchange = async () => { const x = list.find(y => y.id === i.dataset.name); x.name = i.value; await tx('readwrite', s => s.put(x)); });
    all('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Удалить файл?')) { await tx('readwrite', s => s.delete(b.dataset.del)); music(c, toast); } });
  }

  const FIELDS = ['Возраст', 'Рост и фигура', 'Волосы', 'Глаза', 'Черты лица', 'Стиль'];
  function visual(c, toast, pick) {
    const st = S.getState(), v = st.visual || (st.visual = { look: {}, wardrobe: [], photo: null });
    const save = async () => { try { await S.save(); } catch (e) { toast('Не хватило места'); } };
    c.innerHTML = `<div class="topbar"><h1>Визуализация</h1><button class="btn primary" id="vz-script">Сделать скрипт из этого</button></div>
      <div class="card"><h3>Внешность</h3><div class="grid cols-2">${FIELDS.map(f => `<label class="field"><span>${f}</span><input type="text" data-look="${f}" value="${esc(v.look[f])}" /></label>`).join('')}</div>
        ${v.photo ? `<img class="vz-img" src="${v.photo}" />` : ''}<button class="btn" id="vz-photo">Фото образа</button></div>
      <div class="card"><h3>Гардероб</h3><div class="row"><input type="text" id="vz-name" placeholder="Название вещи или образа" style="max-width:300px" /><button class="btn" id="vz-add">Добавить с фото</button></div>
        <div class="vz-grid">${v.wardrobe.map((w, i) => `<figure><img src="${w.image}" /><figcaption>${esc(w.name)} <button class="btn small ghost" data-w="${i}">✕</button></figcaption></figure>`).join('')}</div></div>`;
    all('[data-look]').forEach(i => i.onchange = () => { v.look[i.dataset.look] = i.value; save(); });
    const again = () => visual(c, toast, pick);
    $('#vz-photo').onclick = () => pick(async (d) => { v.photo = d; await save(); again(); });
    $('#vz-add').onclick = () => { const n = $('#vz-name').value.trim() || 'Образ'; pick(async (d) => { v.wardrobe.push({ name: n, image: d }); await save(); again(); }); };
    all('[data-w]').forEach(b => b.onclick = async () => { v.wardrobe.splice(+b.dataset.w, 1); await save(); again(); });
    $('#vz-script').onclick = async () => {
      const text = '**Внешность**\n' + FIELDS.filter(f => v.look[f]).map(f => f + ': ' + v.look[f]).join('\n') + '\n\n**Гардероб**\n' + v.wardrobe.map(w => w.name).join(', ');
      S.addScript({ title: 'Мой образ', text, image: v.photo }); await save(); toast('Скрипт создан');
    };
  }

  function donate(c) {
    c.innerHTML = `<div class="topbar"><h1>Донат</h1></div><div class="card"><h3>Привет!</h3><p>Ты зашёл во вкладку «Донат». Донать мне, только если ты зашифтился. Если хочешь. Буду крайне благодарен.</p><button class="btn primary" disabled>Поддержать (бета, скоро)</button></div>`;
  }

  const COLORS = { '': 'Фиолетовый', '#f06a6a': 'Красный', '#5aa8ff': 'Синий', '#4fd1a0': 'Зелёный', '#ff8fc7': 'Розовый', '#f2b84b': 'Янтарный' };
  function apply(p) {
    const r = document.documentElement;
    ['--accent', '--glass-1'].forEach(k => p.accent ? r.style.setProperty(k, p.accent) : r.style.removeProperty(k));
    r.dataset.vivid = p.vivid ? 'on' : 'off';
  }
  function settings(c, render) {
    const a = cfg(), p = S.getPrefs();
    c.insertAdjacentHTML('beforeend', `<div class="card"><h3>Оформление</h3>
        <div class="row">${Object.entries(COLORS).map(([k, n]) => `<button class="btn small ${(p.accent || '') === k ? 'primary' : ''}" data-color="${k}">${n}</button>`).join('')}</div>
        <label class="check"><input type="checkbox" id="x-vivid" ${p.vivid ? 'checked' : ''} /><span>Красочный режим (проба)</span></label></div>
      <div class="card"><h3>Искусственный интеллект</h3>
        <label class="check"><input type="checkbox" id="ai-on" ${a.on ? 'checked' : ''} /><span>Включить функции ИИ</span></label>
        ${a.on ? `<label class="field mt8"><span>Сервис</span><select id="ai-prov">${Object.entries(PROV).map(([k, x]) => `<option value="${k}" ${a.prov === k ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
        <label class="field"><span>Адрес API</span><input type="text" id="ai-url" value="${esc(a.url)}" /></label>
        <label class="field"><span>Модель (можно вписать свою)</span><input type="text" id="ai-model" list="ai-models" value="${esc(a.model)}" /><datalist id="ai-models">${PROV[a.prov].models.map(m => `<option value="${m}">`).join('')}</datalist></label>
        <label class="field"><span>API-ключ</span><input type="password" id="ai-key" value="${esc(a.key)}" /></label>
        <div class="small muted"><b>NVIDIA NIM:</b> зарегистрируйтесь на build.nvidia.com, подтвердите аккаунт, создайте ключ в разделе API Keys. Из России номер могут не принять. Регистрация через виртуальный номер может нарушать правила NVIDIA, и аккаунт могут заблокировать. Но другого выбора, скорее всего, нет. Бесплатный лимит обычно около 40 запросов в минуту.<br><b>Token Harbor:</b> откройте tokenharbor.ai, войдите через Google. Когда после регистрации появится уведомление, активируйте бесплатные модели (по умолчанию они выключены). Создайте ключ и вставьте его сюда. Из России нужен VPN. Бесплатный лимит недельный, до 60 запросов в минуту.<br><b>Важно:</b> на бесплатном тарифе ваши тексты могут храниться, читаться сотрудниками и использоваться для обучения нейросетей. Не отправляйте то, что никто не должен видеть.<br>Тексты, которые вы отправляете ИИ, уходят на сервер выбранного сервиса.</div>` : ''}</div>`);
    const last = document.createElement('div'); last.className = 'card row'; last.append($('#set-reset'), $('#set-wipe'));
    const empty = c.querySelectorAll('.card'); c.appendChild(last);
    empty.forEach(x => { if (!x.children.length) x.remove(); });
    all('[data-color]').forEach(b => b.onclick = () => { S.setPref('accent', b.dataset.color); render(); });
    $('#x-vivid').onchange = (e) => { S.setPref('vivid', e.target.checked); render(); };
    $('#ai-on').onchange = (e) => { setCfg({ on: e.target.checked }); render(); };
    if (!a.on) return;
    $('#ai-prov').onchange = (e) => { const k = e.target.value; setCfg({ prov: k, url: PROV[k].url, model: PROV[k].models[0] || '', key: '' }); render(); };
    ['url', 'model', 'key'].forEach(k => { $('#ai-' + k).onchange = (e) => setCfg({ [k]: e.target.value.trim() }); });
  }

  function editor(el, ta, changed, toast) {
    const foot = el.querySelector('.ed-foot'), clock = document.createElement('span'), start = Date.now();
    foot.appendChild(clock);
    const tick = () => {
      if (!el.isConnected) return clearInterval(iv);
      const d = new Date(), j = new Date(d.getFullYear(), 0, 1), week = Math.ceil(((d - j) / 864e5 + (j.getDay() || 7)) / 7), s = Math.floor((Date.now() - start) / 1000);
      clock.textContent = `${d.toLocaleDateString(S.getPrefs().lang === 'en' ? 'en-US' : 'ru-RU', { weekday: 'short', day: 'numeric', month: 'long' })}, ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}, ${S.getPrefs().lang === 'en' ? 'week' : 'неделя'} ${week}. ${S.getPrefs().lang === 'en' ? 'Editing' : 'Редактируете'} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    const iv = setInterval(tick, 1000); tick();
    el.querySelectorAll('[data-cmd="bold"],[data-cmd="italic"],[data-cmd="underline"],[data-cmd="quote"]').forEach(b => b.addEventListener('click', () => {
      if (localStorage.getItem('openshifting.fmthint')) return;
      localStorage.setItem('openshifting.fmthint', '1');
      const o = over('<div class="card" style="margin:auto;max-width:440px"><h3>Как работает оформление</h3><p>В редакторе появятся значки вроде ** или _. Это нормально. Нажмите «Предпросмотр», и текст станет жирным, курсивным или подчёркнутым.</p><button class="btn primary" data-close>Понятно</button></div>');
    }));
    if (!cfg().on) return;
    const box = document.createElement('div'); box.className = 'ed-sections';
    box.innerHTML = '<input type="text" id="ai-req" placeholder="Что изменить? Например: сделай подробнее" style="flex:1;width:auto" /><button class="btn primary" id="ai-go">Переписать с ИИ</button><button class="btn hidden" id="ai-diff">Проверить изменения</button><button class="btn hidden" id="ai-undo">Вернуть как было</button>';
    el.querySelector('.ed-body').before(box);
    let old = '';
    box.querySelector('#ai-go').onclick = async (e) => {
      const btn = e.target; if (!ta.value.trim()) return toast('Сначала напишите черновик');
      btn.disabled = true; btn.textContent = 'Пишу…';
      const before = ta.value;
      try { const out = await ask('Ты редактор скрипта желаемой реальности. ' + (box.querySelector('#ai-req').value || 'Улучши текст, сохранив смысл.'), before); if (ta.value === before) { old = before; ta.value = out; changed(); box.querySelector('#ai-undo').classList.remove('hidden'); box.querySelector('#ai-diff').classList.remove('hidden'); } else toast('Текст изменился, ответ не вставлен'); } catch (x) { toast(x.message); }
      btn.disabled = false; btn.textContent = 'Переписать с ИИ';
    };
    box.querySelector('#ai-diff').onclick = () => diff(old, ta.value);
    box.querySelector('#ai-undo').onclick = () => { ta.value = old; changed(); };
  }
  function over(html) {
    const o = document.createElement('div'); o.className = 'x-over'; o.innerHTML = html; document.body.appendChild(o);
    o.querySelector('[data-close]').onclick = () => o.remove(); return o;
  }
  function diff(a, b) {
    let x = a.split(/(\s+)/), y = b.split(/(\s+)/);
    if (x.length * y.length > 2e7) { x = a.split(/(\n)/); y = b.split(/(\n)/); }
    const n = x.length, m = y.length, t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = x[i] === y[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    let i = 0, j = 0, l = '', r = '';
    while (i < n || j < m) {
      if (i < n && j < m && x[i] === y[j]) { l += esc(x[i++]); r += esc(y[j++]); }
      else if (j >= m || (i < n && t[i + 1][j] >= t[i][j + 1])) l += '<del>' + esc(x[i++]) + '</del>';
      else r += '<ins>' + esc(y[j++]) + '</ins>';
    }
    over(`<div class="row between"><b>Слева было, справа стало</b><button class="btn" data-close>Закрыть</button></div><div class="x-cols"><div translate="no">${l}</div><div translate="no">${r}</div></div>`);
  }
  /* break from shifting */
  let bypass = false;
  const until = () => +S.getPrefs().breakUntil || 0;
  const day = (ts) => new Date(ts).toLocaleString(S.getPrefs().lang === 'en' ? 'en-US' : 'ru-RU', { dateStyle: 'long', timeStyle: 'short' });
  function blocked(render) {
    if (bypass || until() <= Date.now()) return false;
    $('#app').innerHTML = `<div class="center-wrap"><div class="auth-card" style="text-align:center"><h1>У вас отказ от шифтинга</h1><p>До этой даты:</p><p><b>${day(until())}</b></p><button class="btn ghost small" id="br-in">Войти сейчас</button></div></div>`;
    $('#br-in').onclick = () => { bypass = true; render(); };
    return true;
  }
  function pause(c, render) {
    c.innerHTML = `<div class="topbar"><h1>Перерыв от шифтинга</h1></div><div class="card"><p>Выберите, на сколько дней отказаться. Приложение будет показывать напоминание вместо главного экрана.</p>
      <div class="row">${[[7, 'Неделя'], [30, 'Месяц']].map(([d, n]) => `<button class="btn" data-days="${d}">${n}</button>`).join('')}<input type="number" id="br-days" min="1" max="3650" value="14" style="width:100px" /><button class="btn primary" id="br-go">Начать на столько дней</button></div>
      ${until() > Date.now() ? `<p>Перерыв до: <b>${day(until())}</b></p><button class="btn" id="br-off">Отменить перерыв</button>` : ''}</div>`;
    const go = (d) => { if (!(d >= 1)) return; bypass = false; S.setPref('breakUntil', Date.now() + Math.min(3650, d) * 864e5); render(); };
    all('[data-days]').forEach(b => b.onclick = () => go(+b.dataset.days));
    $('#br-go').onclick = () => go(+$('#br-days').value);
    if ($('#br-off')) $('#br-off').onclick = () => { S.setPref('breakUntil', 0); render(); };
  }
  function tip(c, toast) {
    if (!cfg().on) return;
    c.insertAdjacentHTML('beforeend', '<div class="card"><h3>Совет от ИИ</h3><div class="mb8" id="tip-text" style="white-space:pre-wrap"></div><button class="btn" id="tip-go">Получить совет</button></div>');
    $('#tip-go').onclick = async () => { $('#tip-text').textContent = 'Думаю…'; try { const t = await ask('Дай один короткий спокойный совет по ведению скрипта или дневника. Не обещай результат и не советуй жертвовать сном.', 'Скриптов: ' + S.getState().scripts.length); $('#tip-text').textContent = t; } catch (x) { $('#tip-text').textContent = x.message; } };
  }
  window.OSX = { blocked, pause, music, visual, donate, apply, settings, editor, tip };
})();

(function () {
  const D = {"Аудио": "Audio", "Визуализация": "Visualization", "Донат": "Donate", "Перерыв": "Break", "Группа (например, «Для сна»)": "Group (e.g. “Sleep”)", "Добавьте свои аудиофайлы.": "Add your own audio files.", "Без группы": "No group", "Удалить": "Delete", "Сделать скрипт из этого": "Make a script from this", "Внешность": "Appearance", "Возраст": "Age", "Рост и фигура": "Height and build", "Волосы": "Hair", "Глаза": "Eyes", "Черты лица": "Face", "Стиль": "Style", "Фото образа": "Look photo", "Гардероб": "Wardrobe", "Название вещи или образа": "Item or outfit name", "Добавить с фото": "Add with photo", "Привет!": "Hi!", "Ты зашёл во вкладку «Донат». Донать мне, только если ты зашифтился. Если хочешь. Буду крайне благодарен.": "You opened the Donate tab. Donate only if you have shifted, and only if you want to. I will be very grateful.", "Поддержать (бета, скоро)": "Support (beta, soon)", "Оформление": "Appearance", "Фиолетовый": "Purple", "Красный": "Red", "Синий": "Blue", "Зелёный": "Green", "Розовый": "Pink", "Янтарный": "Amber", "Красочный режим (проба)": "Colorful mode (trial)", "Искусственный интеллект": "Artificial intelligence", "Включить функции ИИ": "Enable AI features", "Сервис": "Service", "Другой (OpenAI-совместимый)": "Other (OpenAI-compatible)", "Адрес API": "API address", "Модель (можно вписать свою)": "Model (you can type your own)", "API-ключ": "API key", "Совет от ИИ": "AI tip", "Получить совет": "Get a tip", "Переписать с ИИ": "Rewrite with AI", "Что изменить? Например: сделай подробнее": "What to change? E.g. add more detail", "Вернуть как было": "Undo AI", "Проверить изменения": "Compare changes", "Слева было, справа стало": "Before on the left, after on the right", "Закрыть": "Close", "Свой значок": "Own icon", "Как работает оформление": "How formatting works", "В редакторе появятся значки вроде ** или _. Это нормально. Нажмите «Предпросмотр», и текст станет жирным, курсивным или подчёркнутым.": "Symbols like ** or _ appear in the editor. That is normal. Press “Preview” to see bold, italic or underlined text.", "Понятно": "Got it", "У вас отказ от шифтинга": "You are taking a break from shifting", "До этой даты:": "Until:", "Войти сейчас": "Enter now", "Перерыв от шифтинга": "Shifting break", "Выберите, на сколько дней отказаться. Приложение будет показывать напоминание вместо главного экрана.": "Choose how many days to step away. The app will show a reminder instead of the home screen.", "Неделя": "Week", "Месяц": "Month", "Начать на столько дней": "Start for this many days", "Перерыв до:": "Break until:", "Отменить перерыв": "Cancel break", "Незакруглённые углы": "Square corners", "Длительность переходов (правее — плавнее)": "Transition length (right is smoother)", "Сбросить настройки": "Reset settings", "Удалить все данные приложения": "Delete all app data", "Свой пункт": "Your own item", "обновлено 27.12.2026": "updated 27.12.2026", ": зарегистрируйтесь на build.nvidia.com, подтвердите аккаунт, создайте ключ в разделе API Keys. Из России номер могут не принять. Регистрация через виртуальный номер может нарушать правила NVIDIA, и аккаунт могут заблокировать. Но другого выбора, скорее всего, нет. Бесплатный лимит обычно около 40 запросов в минуту.": ": sign up at build.nvidia.com, verify the account, create a key under API Keys. Russian phone numbers may be rejected. Using a virtual number may break NVIDIA rules and the account may be blocked. There is probably no other way. The free limit is usually about 40 requests per minute.", ": откройте tokenharbor.ai, войдите через Google. Когда после регистрации появится уведомление, активируйте бесплатные модели (по умолчанию они выключены). Создайте ключ и вставьте его сюда. Из России нужен VPN. Бесплатный лимит недельный, до 60 запросов в минуту.": ": open tokenharbor.ai and sign in with Google. When the notice appears after sign-up, activate free models (off by default). Create a key and paste it here. From Russia you need a VPN. The free limit is weekly, up to 60 requests per minute.", "Важно:": "Important:", "на бесплатном тарифе ваши тексты могут храниться, читаться сотрудниками и использоваться для обучения нейросетей. Не отправляйте то, что никто не должен видеть.": "on the free tier your texts may be stored, read by staff and used to train AI. Do not send anything nobody should see.", "Тексты, которые вы отправляете ИИ, уходят на сервер выбранного сервиса.": "Text you send to AI goes to the server of the chosen service."};
  const en = () => window.OSStore.getPrefs().lang === 'en';
  function fix(n) {
    if (n.nodeType === 3) { const k = n.nodeValue.trim(); if (D[k] && !n.parentElement.closest('textarea,[translate=no],.r-text,.title,.preview,.nm,.ds')) n.nodeValue = n.nodeValue.replace(k, D[k]); return; }
    if (n.nodeType !== 1) return;
    if (D[n.placeholder]) n.placeholder = D[n.placeholder];
    n.childNodes.forEach(fix);
  }
  new MutationObserver(list => { if (en()) list.forEach(r => r.addedNodes.forEach(fix)); }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* keep the active tab visible in the phone bottom bar */
new MutationObserver(() => { const a = document.querySelector('.sidebar .nav-btn.active'); if (a && window.innerWidth <= 820 && !a.dataset.seen) { a.dataset.seen = '1'; a.scrollIntoView({ inline: 'center', block: 'nearest' }); } }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });

(function () {
  const S = window.OSStore, MAIL = 'testgmail1982l1@gmail.com', L = (r, e) => (S.getPrefs().lang === 'en' ? e : r);
  const make = (tag, cls, text, fn) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; n.onclick = fn; return n; };
  const slider = () => document.querySelector('#r-font');
  const zoom = (v) => { const i = slider(); if (!i) return; i.value = Math.round(v); i.dispatchEvent(new Event('input')); S.setPref('fontSize', +i.value); };
  const cur = () => +slider().value;
  function reader(r) {
    r.dataset.x = '1'; zoom(S.getPrefs().fontSize || 20); slider().addEventListener('change', () => S.setPref('fontSize', cur()));
    const head = r.querySelector('.r-head'), body = r.querySelector('.r-body'); if (!head || !body) return;
    head.append(
      make('button', 'btn small', L('Во весь экран', 'Full screen'), () => { r.classList.add('x-full'); const x = make('button', 'btn small x-exit', '✕', () => { r.classList.remove('x-full'); x.remove(); }); r.appendChild(x); }));
    if (window.OSDesktop && window.speechSynthesis) head.append(make('button', 'btn small', L('Озвучить', 'Read aloud'), () => {
      if (speechSynthesis.speaking) return speechSynthesis.cancel();
      body.querySelector('.r-text').innerText.split(/\n+/).filter(Boolean).forEach(t => { const u = new SpeechSynthesisUtterance(t); u.lang = /[а-я]/i.test(t) ? 'ru-RU' : 'en-US'; speechSynthesis.speak(u); });
    }));
    let d0 = 0, z0 = 1; const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    body.addEventListener('touchstart', e => { if (e.touches.length === 2) { d0 = dist(e); z0 = cur(); } });
    body.addEventListener('touchmove', e => { if (e.touches.length === 2 && d0) { e.preventDefault(); zoom(z0 * dist(e) / d0); } }, { passive: false });
  }
  function feedback() {
    const content = document.querySelector('#set-wipe'); if (!content || document.querySelector('#x-mail')) return;
    const card = make('div', 'card', ''); card.id = 'x-mail';
    card.append(make('h3', '', L('Ошибки и идеи', 'Bugs and ideas')),
      make('button', 'btn primary', L('Написать письмо', 'Send email'), () => { const u = 'mailto:' + MAIL + '?subject=OpenShifting%201.4.0'; if (window.OSDesktop) window.open(u); else location.href = u; }),
      make('button', 'btn', L('Скопировать адрес', 'Copy address'), (e) => { navigator.clipboard.writeText(MAIL); e.target.textContent = MAIL; }));
    content.closest('.card').before(card);
  }
  new MutationObserver(() => {
    const r = document.querySelector('.reader:not([data-x])'); if (r) reader(r);
    else if (!document.querySelector('.reader') && window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel();
    feedback();
  }).observe(document.body, { childList: true, subtree: true });
})();
