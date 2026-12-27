/* OpenShifting — UI v2 (sharp corners, two themes, line art, no emoji, no random affirmations) */
(function () {
  'use strict';
  const S = window.OSStore, I = window.OSI18N, A = window.OSArt;
  const D = window.OSDesktop || null;

  let lang = 'ru';
  let view = 'dashboard';
  let locked = false;
  let onboarded = false;
  let readerState = null;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const t = (k) => (I.dict[lang] && I.dict[lang][k]) || I.dict.en[k] || k;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n, s) => String(n).startsWith('data:') ? `<img src="${esc(n)}" width="${s}" height="${s}" style="object-fit:cover">` : A.icon(n, s);
  const fmtDate = (ts) => new Date(ts).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  const fmtTime = (ts) => new Date(ts).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  const words = (s) => (String(s || '').trim().match(/[^\s]+/g) || []).length;

  function toast(msg) {
    const root = $('#toast-root');
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }

  function applyTheme() {
    const p = S.getPrefs();
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = p.theme || 'dark';
    document.documentElement.dataset.motion = p.motion === false ? 'off' : 'on';
    document.documentElement.dataset.glass = p.glass === true ? 'on' : 'off';
    document.documentElement.style.setProperty('--dur', p.dur || 1);
    window.OSX.apply(p);
    document.documentElement.dataset.corners = p.square === false ? 'round' : 'square';
  }

  /* ---------- art helpers ---------- */
  function sceneMarkup(item) {
    if (item && item.image) return `<img src="${esc(item.image)}" alt="" />`;
    return A.scene((item && item.scene) || 'room');
  }
  function portraitMarkup(item) {
    if (item && item.image) return `<img src="${esc(item.image)}" alt="" />`;
    return A.portrait((item && item.portrait) || 'p1');
  }
  function readImageFile(cb) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      if (f.size > 1.6 * 1024 * 1024) { toast('≤ 1.6 MB'); return; }
      const fr = new FileReader();
      fr.onload = () => cb(String(fr.result));
      fr.readAsDataURL(f);
    };
    inp.click();
  }
  function sceneSelect(id, current) {
    return `<select id="${id}">${A.sceneNames.map(n => `<option value="${n}" ${current === n ? 'selected' : ''}>${esc(t('scene_' + n))}</option>`).join('')}</select>`;
  }

  /* ================= onboarding & lock ================= */
  function renderOnboarding() {
    applyTheme();
    const app = $('#app');
    app.innerHTML = `
      <div class="glass-bg" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="center-wrap" style="position:relative">
        <div class="auth-card" style="width:min(520px,100%)">
          <div class="auth-logo">${icon('portals', 44)}</div>
          <h1>${esc(t('onboard_title'))}</h1>
          <div class="sub">${esc(t('onboard_sub'))}</div>
          <label class="field"><span>${esc(t('onboard_lang'))}</span>
            <div class="row">
              <button class="btn small ${lang === 'ru' ? 'primary' : ''}" data-lang="ru">Русский</button>
              <button class="btn small ${lang === 'en' ? 'primary' : ''}" data-lang="en">English</button>
            </div>
          </label>
          <label class="field"><span>${esc(t('onboard_name'))}</span>
            <input id="ob-name" type="text" placeholder="${esc(t('onboard_name_ph'))}" /></label>
          <label class="field"><span>${esc(t('onboard_pass'))}</span>
            <input id="ob-pass" type="password" placeholder="${esc(t('onboard_pass_ph'))}" /></label>
          <div class="note">${esc(t('onboard_note'))}</div>
          <div class="row mt16">
            <button class="btn primary" id="ob-start">${esc(t('onboard_start'))}</button>
          </div>
        </div>
      </div>`;
    $$('[data-lang]', app).forEach(b => b.onclick = () => { lang = b.dataset.lang; S.setPref('lang', lang); renderOnboarding(); });
    $('#ob-start').onclick = async () => {
      try {
        await S.createState({ name: $('#ob-name').value.trim(), password: $('#ob-pass').value || null });
        locked = false; onboarded = true;
        S.setPref('onboarded', true);
        view = 'dashboard'; render();
      } catch (e) { toast(String(e.message || e)); }
    };
    
  }

  function renderLock() {
    applyTheme();
    $('#app').innerHTML = `
      <div class="center-wrap">
        <div class="auth-card" style="width:min(400px,100%);text-align:center">
          <div class="auth-logo" style="margin:0 auto 10px">${icon('lock', 44)}</div>
          <h1>${esc(t('lock_title'))}</h1>
          <input id="lock-pass" type="password" autofocus placeholder="••••••" />
          <div class="row mt16" style="justify-content:center">
            <button class="btn primary" id="lock-go">${esc(t('lock_unlock'))}</button>
          </div>
        </div>
      </div>`;
    const go = async () => {
      const ok = await S.unlock($('#lock-pass').value);
      if (!ok) { toast(t('lock_wrong')); return; }
      locked = false; render();
    };
    $('#lock-go').onclick = go;
    $('#lock-pass').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }

  /* ================= shell ================= */
  const NAV = [
    ['dashboard', 'home'], ['scripts', 'script'], ['journal', 'journal'], ['methods', 'methods'],
    ['portals', 'portals'], ['characters', 'characters'], ['affirmations', 'affirmations'],
    ['tools', 'tools'], ['settings', 'settings']
  ];

  function render() {
    if (!onboarded) return renderOnboarding();
    if (locked) return renderLock();
    if (window.OSX.blocked(render)) return;
    applyTheme();
    const app = $('#app');
    app.innerHTML = `
      <div class="glass-bg" aria-hidden="true"><i></i><i></i><i></i></div>
      <aside class="sidebar">
        <div class="brand"><img class="logo" src="logo.png" alt="" /><b>OpenShifting</b></div>
        <div class="nav-group">
          ${NAV.slice(0, -1).concat([['visual', 'image'], ['music', 'audio'], ['break', 'lock'], ['donate', 'star'], NAV[NAV.length - 1]]).map(([v, ic]) => `<button class="nav-btn ${view === v ? 'active' : ''}" data-nav="${v}">${icon(ic, 18)}<span>${esc({ visual: 'Визуализация', music: 'Аудио', donate: 'Донат', break: 'Перерыв' }[v] || t('nav_' + v))}</span></button>`).join('')}
        </div>
        <div class="spacer"></div>
        <div class="side-foot">v1.4.0 бета<br>обновлено 27.12.2026</div>
      </aside>
      <main><div class="content" id="content"></div></main>`;
    $$('[data-nav]', app).forEach(b => b.onclick = () => { view = b.dataset.nav; render(); });
    const c = $('#content');
    const views = { dashboard: viewDashboard, scripts: viewScripts, journal: viewJournal, methods: viewMethods, portals: viewPortals, characters: viewCharacters, affirmations: viewAffirmations, tools: viewTools, settings: viewSettings };
    const more = { visual: () => window.OSX.visual(c, toast, readImageFile), music: () => window.OSX.music(c, toast), donate: () => window.OSX.donate(c), break: () => window.OSX.pause(c, render) };
    (more[view] || views[view] || viewDashboard)(c);
    if (view === 'settings') window.OSX.settings(c, render);
    if (view === 'dashboard') window.OSX.tip(c, toast);
  }

  function head(c, title, actions) {
    c.insertAdjacentHTML('beforeend', `<div class="topbar"><h1>${esc(title)}</h1>${actions || ''}</div>`);
  }

  /* ================= dashboard ================= */
  const PLAN = ['script', 'read', 'journal', 'method'];
  const PLAN_KEYS = { script: 'dash_planWrite', read: 'dash_planRead', journal: 'dash_planJournal', method: 'dash_planMethod' };

  const planOf = (st) => st.plan || PLAN.map(k => ({ id: k, text: t(PLAN_KEYS[k]) }));

  function viewDashboard(c) {
    const st = S.getState();
    const days = Object.keys(st.practice.days || {}).length;
    const checks = S.getChecks();
    const last = st.scripts[0];
    const affs = st.affirmations.length ? st.affirmations : [];
    const aff = affs.length ? affs[Math.floor(Date.now() / 86400000) % affs.length] : null;
    c.innerHTML = `
      <div class="topbar"><h1 data-hello>${esc(t('dash_hello'))}, ${esc(st.profile.name || t('appName'))}</h1></div>
      <div class="grid cols-3 mb16">
        <div class="card stat"><span class="big">${S.streak()}</span><span class="lbl">${esc(t('dash_streak'))}</span></div>
        <div class="card stat"><span class="big">${days}</span><span class="lbl">${esc(t('dash_shiftDays'))}</span></div>
        <div class="card stat"><span class="big">${st.scripts.length}</span><span class="lbl">${esc(t('dash_scripts'))}</span></div>
      </div>
      <div class="grid cols-2">
        <div class="card">
          <h3>${esc(t('dash_plan'))}</h3>
          ${planOf(st).map(p => `<div class="plan-row"><label class="check ${checks[p.id] ? 'done' : ''}"><input type="checkbox" data-plan="${esc(p.id)}" ${checks[p.id] ? 'checked' : ''} /><span>${esc(p.text)}</span></label><button class="btn small ghost icon" data-plan-del="${esc(p.id)}" title="${esc(t('common_delete'))}">${icon('x', 14)}</button></div>`).join('')}
          <div class="row mt8 plan-add"><input type="text" id="plan-new" placeholder="${lang === 'ru' ? 'Свой пункт' : 'Your own item'}" /><button class="btn" id="plan-add">${esc(t('common_add'))}</button></div>
        </div>
        <div class="card">
          <h3>${esc(t('dash_quick'))}</h3>
          <div class="row">
            <button class="btn primary" data-go="newscript">${icon('plus', 16)} ${esc(t('dash_newScript'))}</button>
            <button class="btn" data-go="journal">${icon('journal', 16)} ${esc(t('dash_journal'))}</button>
            <button class="btn" data-go="portals">${icon('portals', 16)} ${esc(t('dash_enterPortal'))}</button>
            <button class="btn" data-go="tools">${icon('tools', 16)} ${esc(t('dash_timer'))}</button>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>${esc(t('dash_lastScript'))}</h3>
        ${last ? `<div class="item" style="margin-bottom:0">
          <span class="thumb">${sceneMarkup(last)}</span>
          <div class="grow">
            <div class="title"><span class="pill-type ${esc(last.type)}">${esc(last.type === 'WR' ? t('scripts_type_WRShort') : t('scripts_type_DRShort'))}</span>${esc(last.title || t('ed_untitled'))}</div>
            <div class="preview">${esc(plainText(last.text).slice(0, 180))}</div>
          </div>
          <div class="side"><button class="btn small primary" data-read="${last.id}">${icon('play', 15)} ${esc(t('scripts_read'))}</button></div>
        </div>` : `<div class="empty">${esc(t('dash_noScript'))}</div>`}
      </div>
      ${aff ? `<div class="card"><h3>${esc(t('dash_affirmation'))}</h3><div style="font-family:var(--serif);font-size:18px;font-style:italic;color:var(--accent)">“${esc(aff.text)}”</div></div>` : ''}`;
    $$('[data-plan]', c).forEach(el => el.onchange = async () => { S.toggleCheck(el.dataset.plan); el.closest('.check').classList.toggle('done', el.checked); await S.save(); });
    const addPlan = async () => {
      const v = $('#plan-new').value.trim(); if (!v) return;
      st.plan = planOf(st).concat({ id: S.uid(), text: v }); await S.save(); render();
    };
    $('#plan-add').onclick = addPlan;
    $('#plan-new').onkeydown = (e) => { if (e.key === 'Enter') addPlan(); };
    $$('[data-plan-del]', c).forEach(b => b.onclick = async () => { st.plan = planOf(st).filter(p => p.id !== b.dataset.planDel); await S.save(); render(); });
    $$('[data-go]', c).forEach(b => b.onclick = () => {
      const g = b.dataset.go;
      if (g === 'newscript') return openEditor(null);
      if (g === 'journal') return openJournalModal();
      view = g; render();
    });
    const r = $('[data-read]', c);
    if (r) r.onclick = () => openReader(r.dataset.read);
  }

  /* ================= scripts ================= */
  const TEMPLATES = [
    { title: { ru: 'Мой DR — стандартный', en: 'My DR — standard' }, type: 'DR', method: 'Raven', scene: 'room',
      text: {
        ru: 'Я просыпаюсь в своей желаемой реальности. Воздух здесь свежий, свет мягкий. Я чувствую себя спокойно и уверенно. Всё, что меня окружает, знакомо и приятно. Я — дома.\n\nЯ помню свой DR, когда открываю глаза. Звуки, запахи, люди — всё на своих местах. Моё тело лёгкое и отдохнувшее. Я благодарен этому дню.',
        en: 'I wake up in my desired reality. The air is fresh, the light is soft. I feel calm and confident. Everything around me is familiar and pleasant. I am home.\n\nI remember my DR when I open my eyes. Sounds, smells, people — all in place. My body is light and rested. I am grateful for this day.'
      } },
    { title: { ru: 'Возврат в WR', en: 'Return to WR' }, type: 'WR', method: 'Alice in Wonderland', scene: 'forest',
      text: {
        ru: 'Я возвращаюсь в свою рабочую реальность. Я знаю это место: здесь всё так, как я привык. Я спокойно вхожу в знакомый дом, меня никто не ждёт, но всё на своих местах.\n\nЯ помню, кто я здесь и зачем вернулся. Дыхание ровное. Я здесь по своей воле.',
        en: 'I return to my working reality. I know this place: everything here is the way I am used to. I calmly enter the familiar house; nobody waits for me, but everything is in place.\n\nI remember who I am here and why I came back. My breathing is even. I am here by my own will.'
      } },
    { title: { ru: 'Утро в DR', en: 'Morning in DR' }, type: 'DR', method: 'Julia', scene: 'sea',
      text: {
        ru: 'Я уже там. Я просыпаюсь в своей комнате в DR и сразу узнаю её. Я тянусь, улыбаюсь и думаю: «Это мой дом». Сегодня будет хороший день.',
        en: 'I am already there. I wake up in my DR room and recognise it at once. I stretch, smile and think: “This is my home.” Today will be a good day.'
      } }
  ];

  function viewScripts(c) {
    const st = S.getState();
    const tab = viewScripts.tab || 'all';
    const q = (viewScripts.q || '').toLowerCase();
    const list = st.scripts.filter(s => {
      if (tab === 'fav' ? !s.favorite : (tab !== 'all' && s.type !== tab)) return false;
      if (!q) return true;
      return (s.title + ' ' + s.text + ' ' + (s.tags || []).join(' ')).toLowerCase().includes(q);
    });
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('scripts_title'))}</h1>
        <button class="btn primary" id="scr-new">${icon('plus', 16)} ${esc(t('scripts_new'))}</button></div>
      <div class="tabs">
        ${[['all', 'scripts_all'], ['DR', 'scripts_dr'], ['WR', 'scripts_wr'], ['fav', 'scripts_favs']].map(([k, key]) =>
          `<button class="tab ${tab === k ? 'active' : ''}" data-tab="${k}">${esc(t(key))}</button>`).join('')}
      </div>
      <div class="row mb16">
        <input type="text" id="scr-q" placeholder="${esc(t('scripts_search'))}" value="${esc(viewScripts.q || '')}" style="max-width:320px" />
        <span class="muted small mono">${st.scripts.length}</span>
      </div>
      ${list.length ? list.map(s => `
        <div class="item">
          <span class="thumb">${sceneMarkup(s)}</span>
          <div class="grow">
            <div class="title"><span class="pill-type ${esc(s.type)}">${esc(s.type === 'WR' ? t('scripts_type_WRShort') : t('scripts_type_DRShort'))}</span>${esc(s.title || t('ed_untitled'))}${s.favorite ? ' ' + icon('star', 14) : ''}</div>
            <div class="preview">${esc(plainText(s.text).slice(0, 170))}</div>
            <div class="meta"><span>${words(s.text)} ${esc(t('scripts_words'))}</span>${s.method ? `<span>${esc(s.method)}</span>` : ''}<span>${esc(fmtDate(s.updatedAt || s.createdAt))}</span>${(s.tags || []).map(x => `<span class="tag">#${esc(x)}</span>`).join('')}</div>
          </div>
          <div class="side">
            <button class="btn small primary" data-read="${s.id}">${icon('play', 15)} ${esc(t('scripts_read'))}</button>
            <div class="row tight">
              <button class="btn small icon" data-edit="${s.id}" title="${esc(t('scripts_edit'))}">${icon('pencil', 16)}</button>
              <button class="btn small icon" data-fav="${s.id}" title="${esc(s.favorite ? t('scripts_unfav') : t('scripts_fav'))}">${icon('star', 16)}</button>
              <button class="btn small icon danger" data-del="${s.id}" title="${esc(t('scripts_delete'))}">${icon('trash', 16)}</button>
            </div>
          </div>
        </div>`).join('') : `<div class="empty">${esc(t('scripts_empty'))}
          <div class="row mt16">${TEMPLATES.map((tpl, i) => `<button class="btn small" data-tpl="${i}">${esc(tpl.title[lang])}</button>`).join('')}</div></div>`}
      <div class="card mt16"><h3>${esc(t('scripts_templates'))}</h3>
        <div class="row">${TEMPLATES.map((tpl, i) => `<button class="btn small" data-tpl="${i}">${esc(tpl.title[lang])}</button>`).join('')}</div>
      </div>`;
    $('#scr-new').onclick = () => openEditor(null);
    $$('[data-tab]', c).forEach(b => b.onclick = () => { viewScripts.tab = b.dataset.tab; render(); });
    const qEl = $('#scr-q');
    qEl.oninput = (e) => { viewScripts.q = e.target.value; };
    qEl.onkeydown = (e) => { if (e.key === 'Enter') render(); };
    $$('[data-tpl]', c).forEach(b => b.onclick = async () => {
      const tpl = TEMPLATES[+b.dataset.tpl];
      S.addScript({ title: tpl.title[lang], type: tpl.type, method: tpl.method, scene: tpl.scene, text: tpl.text[lang] });
      await S.save(); render(); toast(t('toast_saved'));
    });
    $$('[data-read]', c).forEach(b => b.onclick = () => openReader(b.dataset.read));
    $$('[data-edit]', c).forEach(b => b.onclick = () => openEditor(b.dataset.edit));
    $$('[data-fav]', c).forEach(b => b.onclick = async () => {
      const s = st.scripts.find(x => x.id === b.dataset.fav);
      S.updateScript(s.id, { favorite: !s.favorite }); await S.save(); render();
    });
    $$('[data-del]', c).forEach(b => b.onclick = async () => {
      if (!confirm(t('scripts_confirmDel'))) return;
      S.removeScript(b.dataset.del); await S.save(); render(); toast(t('toast_deleted'));
    });
  }

  /* ================= editor ================= */
  const MEDIA_TOKEN = /\[\[m:([a-z0-9]+)\]\]/gi;
  function plainText(text) {
    return String(text || '').replace(MEDIA_TOKEN, ' ').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function mediaHtml(item) {
    if (!item || !item.data) return '';
    const nm = esc(item.name || '');
    if (item.type === 'audio') return `<figure class="m-fig m-audio"><figcaption>${nm}</figcaption><audio controls preload="metadata" src="${esc(item.data)}"></audio></figure>`;
    if (item.type === 'video') return `<figure class="m-fig"><video controls preload="metadata" src="${esc(item.data)}"></video></figure>`;
    return `<figure class="m-fig"><img src="${esc(item.data)}" alt="${nm}" /></figure>`;
  }
  function mdToHtml(text, media) {
    let h = esc(text || '');
    h = h.replace(/^&gt; (.*)$/gm, '<quote>$1</quote>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|\W)\*([^*\n]+)\*/g, '$1<em>$2</em>');
    h = h.replace(/(^|\W)_([^_\n]+)_/g, '$1<u>$2</u>');
    if (media) {
      h = h.replace(MEDIA_TOKEN, (m, id) => mediaHtml(media[id]) || '');
    } else {
      h = h.replace(MEDIA_TOKEN, '');
    }
    return h;
  }
  function compressImage(file, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1280;
        let w = img.width, h = img.height;
        if (!w || !h) { cb(String(fr.result)); return; }
        if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        try {
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          cb(cv.toDataURL('image/jpeg', 0.72));
        } catch (e) { cb(String(fr.result)); }
      };
      img.onerror = () => cb(String(fr.result));
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  }
  function readAudioFile(cb) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'audio/*';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      if (f.size > 1.2 * 1024 * 1024) { toast(t('ed_media_tooBig') + ' (≤ 1.2 MB)'); return; }
      const fr = new FileReader();
      fr.onload = () => cb(String(fr.result), f.name);
      fr.readAsDataURL(f);
    };
    inp.click();
  }
  function readPhotoFile(cb) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      if (f.size > 8 * 1024 * 1024) { toast(t('ed_media_tooBig') + ' (≤ 8 MB)'); return; }
      compressImage(f, (d) => cb(d, f.name));
    };
    inp.click();
  }

  const SECTIONS = {
    ru: ['Кто я', 'Где я', 'Внешность', 'Близкие люди', 'Обычный день', 'Правила реальности', 'Возвращение'],
    en: ['Who I am', 'Where I am', 'Appearance', 'My people', 'A usual day', 'Rules of this reality', 'Coming back']
  };
  const secList = () => S.getState().sections || SECTIONS[lang];
  const secHTML = () => secList().map((x, i) => `<button class="chip" data-sec="${i}">+ ${esc(x)}</button>`).join('') + `<button class="chip" data-sec-edit>✎ ${lang === 'ru' ? 'Изменить' : 'Edit'}</button>`;
  function openEditor(id) {
    const st = S.getState();
    let script = id ? st.scripts.find(x => x.id === id) : null;
    const isNew = !script;
    if (!script) script = S.addScript({});
    const initial = JSON.parse(JSON.stringify(script));

    const el = document.createElement('div');
    el.className = 'editor-screen'; el.id = 'editor';
    const methods = allMethods();
    el.innerHTML = `
      <div class="ed-top">
        <button class="btn ghost small" id="ed-back">${icon('back', 16)} ${esc(t('common_back'))}</button>
        <input class="e-title" id="m-title" type="text" placeholder="${esc(t('ed_untitled'))}" value="${esc(script.title || '')}" />
        <span class="ed-status" id="ed-status">${esc(t('ed_autosave'))}</span>
        <button class="btn small primary" id="m-save">${esc(t('ed_save'))}</button>
        <button class="btn small" id="ed-done">${esc(t('ed_save_exit'))}</button>
      </div>
      <div class="ed-meta">
        <label>${esc(t('scripts_type'))}
          <select id="ed-type">
            <option value="DR" ${script.type !== 'WR' ? 'selected' : ''}>${esc(t('scripts_type_DRShort'))}</option>
            <option value="WR" ${script.type === 'WR' ? 'selected' : ''}>${esc(t('scripts_type_WRShort'))}</option>
          </select></label>
        <label>${esc(t('scripts_method'))}
          <select id="ed-method">${['', ...methods.map(m => m.name)].map(m => `<option value="${esc(m)}" ${script.method === m ? 'selected' : ''}>${esc(m || t('scripts_noMethod'))}</option>`).join('')}</select></label>
        <label>${esc(t('scripts_tags'))}
          <input id="ed-tags" type="text" value="${esc((script.tags || []).join(', '))}" style="min-width:150px" /></label>
        <label>${esc(t('scripts_scene'))}
          ${sceneSelect('ed-scene', script.scene || 'room')}</label>
        <button class="btn small" id="ed-img">${icon('image', 15)} ${esc(t('img_custom'))}</button>
        <button class="btn small ghost ${script.image ? '' : 'hidden'}" id="ed-img-rm">${esc(t('img_remove'))}</button>
        <span class="cover-pick" style="margin-left:auto"><button id="ed-cover" title="${esc(t('scripts_scene'))}"></button></span>
      </div>
      <div class="ed-tools">
        <button class="btn" data-cmd="bold" title="${esc(t('ed_bold'))}"><b>B</b></button>
        <button class="btn" data-cmd="italic" title="${esc(t('ed_italic'))}"><i>I</i></button>
        <button class="btn" data-cmd="underline" title="${esc(t('ed_underline'))}"><u>U</u></button>
        <span class="sep"></span>
        <button class="btn" data-cmd="quote" title="${esc(t('ed_quote'))}">&gt;</button>
        <button class="btn" data-cmd="para" title="${esc(t('ed_split'))}">¶</button>
        <button class="btn" data-cmd="clear">${esc(t('ed_clear'))}</button>
        <span class="sep"></span>
        <button class="btn" id="ed-undo" title="${esc(t('ed_undo'))}">↶</button>
        <button class="btn" id="ed-redo" title="${esc(t('ed_redo'))}">↷</button>
        <span class="sep"></span>
        <select id="ed-affins" style="width:auto;padding:4px 8px;font-size:13px"><option value="">${esc(t('ed_aff_insert'))}</option>${st.affirmations.map(a => `<option value="${esc(a.id)}">${esc(a.text.slice(0, 48))}</option>`).join('')}</select>
        <span class="sep"></span>
        <button class="btn" id="ed-add-img" title="${esc(t('ed_media_hint'))}">${icon('image', 15)} ${esc(t('ed_media_img'))}</button>
        <button class="btn" id="ed-add-audio" title="${esc(t('ed_media_hint'))}">${icon('audio', 15)} ${esc(t('ed_media_audio'))}</button>
        <span class="sep"></span>
        <button class="btn" id="ed-preview-btn">${esc(t('ed_preview'))}</button>
        <button class="btn" id="ed-read-btn">${icon('play', 14)} ${esc(t('ed_mode'))}</button>
      </div>
      <div class="ed-sections">${secHTML()}</div>
      <div class="ed-media hidden" id="ed-media"><span class="muted small">${esc(t('ed_media_hint'))}</span><div class="ed-media-list" id="ed-media-list"></div></div>
      <div class="ed-body">
        <textarea id="m-text" spellcheck="false" placeholder="${esc(t('ed_placeholder'))}">${esc(script.text || '')}</textarea>
        <div class="ed-preview hidden" id="ed-preview"><div class="r-text">${mdToHtml(script.text, script.media)}</div></div>
      </div>
      <div class="ed-foot">
        <span id="ed-words">${words(script.text)} ${esc(t('scripts_words'))}</span>
        <span id="ed-chars">${(script.text || '').length} ${esc(t('ed_chars'))}</span>
        <span id="ed-lines">${(script.text || '').split('\n').length} ${esc(t('ed_lines'))}</span>
        <span class="spread"></span>
        <span>${esc(t('ed_hint') || 'Ctrl+B / Ctrl+S')}</span>
      </div>`;
    document.body.appendChild(el);

    const ta = $('#m-text', el);
    let saveTimer = null, dirty = false;
    if (!script.media) script.media = {};

    const coverEl = $('#ed-cover', el);
    const paintCover = () => {
      coverEl.innerHTML = sceneMarkup(script);
      $('#ed-img-rm', el).classList.toggle('hidden', !script.image);
    };
    paintCover();
    coverEl.onclick = () => readImageFile((d) => { script.image = d; paintCover(); dirty = true; scheduleSave(); });
    $('#ed-img', el).onclick = () => readImageFile((d) => { script.image = d; paintCover(); dirty = true; scheduleSave(); });
    $('#ed-img-rm', el).onclick = () => { script.image = null; paintCover(); dirty = true; scheduleSave(); };

    const counts = () => {
      $('#ed-words', el).textContent = words(ta.value) + ' ' + t('scripts_words');
      $('#ed-chars', el).textContent = ta.value.length + ' ' + t('ed_chars');
      $('#ed-lines', el).textContent = ta.value.split('\n').length + ' ' + t('ed_lines');
      $('#ed-preview', el).querySelector('.r-text').innerHTML = mdToHtml(ta.value, script.media);
    };
    const scheduleSave = () => {
      dirty = true;
      $('#ed-status', el).textContent = t('ed_unsaved');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(doSave, 650);
    };
    const doSave = async () => {
      clearTimeout(saveTimer);
      const patch = {
        title: $('#m-title', el).value.trim(), type: $('#ed-type', el).value, method: $('#ed-method', el).value,
        tags: $('#ed-tags', el).value.split(',').map(x => x.trim()).filter(Boolean), text: ta.value,
        scene: $('#ed-scene', el).value, image: script.image || null, media: script.media || {}
      };
      S.updateScript(script.id, patch);
      try {
        await S.save();
      } catch (e) {
        toast(t('ed_media_quota'));
        $('#ed-status', el).textContent = t('ed_media_quota');
        return;
      }
      dirty = false;
      $('#ed-status', el).textContent = t('ed_autosave') + ' · ' + fmtTime(Date.now());
    };
    const closeEditor = async () => {
      if (dirty) await doSave();
      if (isNew && !ta.value.trim() && !$('#m-title', el).value.trim()) S.removeScript(script.id);
      await S.save();
      clearReader(); el.remove();
      view = 'scripts'; render();
    };

    ta.oninput = () => { counts(); scheduleSave(); };
    $('#m-title', el).oninput = scheduleSave;
    ['ed-type', 'ed-method', 'ed-tags', 'ed-scene'].forEach(k => { $('#' + k, el).onchange = () => { dirty = true; scheduleSave(); }; });
    $('#m-save', el).onclick = async () => { await doSave(); toast(t('toast_saved')); };
    $('#ed-done', el).onclick = closeEditor;
    $('#ed-back', el).onclick = closeEditor;

    const applyCmd = (cmd) => {
      const s = ta.selectionStart, e = ta.selectionEnd;
      const val = ta.value, sel = val.slice(s, e);
      let out, caret;
      if (cmd === 'bold') { out = '**' + (sel || (lang === 'en' ? 'text' : 'текст')) + '**'; caret = sel ? out.length : out.length - 2; }
      else if (cmd === 'italic') { out = '*' + (sel || 'текст') + '*'; caret = sel ? out.length : out.length - 1; }
      else if (cmd === 'underline') { out = '_' + (sel || 'текст') + '_'; caret = sel ? out.length : out.length - 1; }
      else if (cmd === 'quote') { out = '> ' + (sel || ''); caret = 2 + sel.length; }
      else if (cmd === 'para') { out = '\n\n'; caret = 2; }
      else if (cmd === 'clear') { out = ''; caret = 0; }
      else return;
      ta.value = val.slice(0, s) + out + val.slice(e);
      ta.selectionStart = ta.selectionEnd = s + caret;
      ta.focus(); counts(); scheduleSave();
    };
    $$('[data-cmd]', el).forEach(b => b.onclick = () => { if (b.dataset.cmd === 'clear') { ta.setRangeText('', ta.selectionStart, ta.selectionEnd, 'end'); counts(); scheduleSave(); } else applyCmd(b.dataset.cmd); });
    $('#ed-undo', el).onclick = () => { document.execCommand('undo'); counts(); scheduleSave(); };
    $('#ed-redo', el).onclick = () => { document.execCommand('redo'); counts(); scheduleSave(); };
    const insertAtCursor = (txt) => {
      const s = ta.selectionStart, e = ta.selectionEnd;
      const before = ta.value.slice(0, s), after = ta.value.slice(e);
      const pad = before && !before.endsWith('\n') ? '\n' : '';
      const ins = pad + txt + '\n';
      ta.value = before + ins + after;
      const pos = before.length + ins.length;
      ta.selectionStart = ta.selectionEnd = pos;
      ta.focus(); counts(); scheduleSave();
    };
    const paintMedia = () => {
      const list = $('#ed-media-list', el);
      const keys = Object.keys(script.media || {});
      if (!keys.length) {
        list.innerHTML = `<span class="muted small">${esc(t('ed_media_empty'))}</span>`;
        return;
      }
      list.innerHTML = keys.map(id => {
        const m = script.media[id];
        const thumb = m.type === 'image' ? `<img src="${esc(m.data)}" alt="" />` : icon(m.type === 'audio' ? 'audio' : 'video', 22);
        return `<span class="media-chip"><span class="mc-thumb">${thumb}</span><span class="mc-name">${esc(m.name || id)}</span><button class="btn small icon danger" data-rm-media="${esc(id)}" title="${esc(t('ed_media_remove'))}">${icon('x', 14)}</button></span>`;
      }).join('');
      $$('[data-rm-media]', list).forEach(b => b.onclick = () => {
        const id = b.dataset.rmMedia;
        delete script.media[id];
        ta.value = ta.value.replace(new RegExp('\\[\\[m:' + id + '\\]\\]\\n?', 'gi'), '');
        paintMedia(); counts(); scheduleSave();
      });
    };
    const addMedia = (type, data, name) => {
      const id = 'm' + Math.random().toString(36).slice(2, 9);
      script.media[id] = { type, name: name || '', data, addedAt: Date.now() };
      paintMedia();
      insertAtCursor('[[m:' + id + ']]');
      $('#ed-media', el).classList.remove('hidden');
    };
    $('#ed-media', el).classList.toggle('hidden', !Object.keys(script.media).length);
    paintMedia();
    const bindSec = () => {
      $$('[data-sec]', el).forEach(x => x.onclick = () => insertAtCursor((ta.value ? '\n' : '') + '**' + secList()[+x.dataset.sec] + '**'));
      $('[data-sec-edit]', el).onclick = () => {
        const o = document.createElement('div'); o.className = 'x-over';
        o.innerHTML = `<b>${lang === 'ru' ? 'Разделы: по одному на строку' : 'Sections: one per line'}</b><textarea style="flex:1"></textarea><div class="row"><button class="btn primary">${esc(t('common_save'))}</button><button class="btn">${lang === 'ru' ? 'Отмена' : 'Cancel'}</button></div>`;
        document.body.appendChild(o);
        const area = o.querySelector('textarea'), [ok, no] = o.querySelectorAll('button');
        area.value = secList().join('\n'); no.onclick = () => o.remove();
        ok.onclick = async () => { S.getState().sections = area.value.split('\n').map(x => x.trim()).filter(Boolean); await S.save(); o.remove(); $('[data-sec-edit]', el).parentElement.innerHTML = secHTML(); bindSec(); };
      };
    };
    bindSec();
    window.OSMedia = (tok) => mdToHtml(tok, script.media);
    $('#ed-add-img', el).onclick = () => readPhotoFile((d, nm) => addMedia('image', d, nm));
    $('#ed-add-audio', el).onclick = () => readAudioFile((d, nm) => addMedia('audio', d, nm));
    $('#ed-affins', el).onchange = (e) => {
      const a = st.affirmations.find(x => x.id === e.target.value);
      if (!a) return;
      insertAtCursor(a.text); e.target.value = '';
    };
    $('#ed-preview-btn', el).onclick = () => {
      const p = $('#ed-preview', el), hidden = p.classList.toggle('hidden');
      ta.classList.toggle('hidden', !hidden);
      $('#ed-preview-btn', el).classList.toggle('primary', hidden);
      if (hidden) ta.focus(); else counts();
    };
    $('#ed-read-btn', el).onclick = async () => { await doSave(); openReader(script.id); };
    ta.onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); } };
    window.OSX.editor(el, ta, () => { counts(); scheduleSave(); }, toast);
    setTimeout(() => ta.focus(), 30);
  }

  /* ================= reader ================= */
  let audio = null;
  function playSound(kind) {
    if (audio) { audio.close(); audio = null; }
    if (!kind) return;
    audio = new AudioContext();
    const out = audio.createGain(); out.gain.value = 0; out.connect(audio.destination);
    out.gain.linearRampToValueAtTime(kind === 'theta' ? 0.08 : 0.25, audio.currentTime + 3);
    if (kind === 'theta') {
      [[200, -1], [206, 1]].forEach(([f, side]) => { const o = audio.createOscillator(), p = audio.createStereoPanner(); o.frequency.value = f; p.pan.value = side; o.connect(p).connect(out); o.start(); });
      return;
    }
    const buf = audio.createBuffer(1, audio.sampleRate * 8, audio.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = kind === 'deep' ? last * 3 : w * 0.25 + last; }
    const src = audio.createBufferSource(), lp = audio.createBiquadFilter();
    src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = kind === 'deep' ? 500 : 3500;
    src.connect(lp).connect(out); src.start();
  }
  function clearReader() {
    playSound('');
    if (readerState) {
      clearInterval(readerState.timer); clearInterval(readerState.affTimer);
      const el = $('#reader'); if (el) el.remove();
      readerState = null;
    }
  }

  function openReader(id) {
    const st = S.getState();
    const s = st.scripts.find(x => x.id === id);
    if (!s) return;
    clearReader();
    readerState = { playing: false, timer: null, font: 20, speed: 4, affIdx: 0, start: Date.now() };
    const affs = (s.affirmation ? [{ text: s.affirmation }] : []).concat(st.affirmations.filter(a => a.showInReader !== false));
    const el = document.createElement('div');
    el.className = 'reader'; el.id = 'reader'; el.dataset.img = s.image || '';
    el.innerHTML = `
      <div class="r-head">
        <button class="btn small ghost" id="r-back">${icon('back', 16)} ${esc(t('reader_back'))}</button>
        <span class="t">${esc(s.title || t('ed_untitled'))} · ${words(s.text)} ${esc(t('reader_words'))}</span>
        <label>${esc(t('reader_font'))}</label>
        <input type="range" id="r-font" min="15" max="34" value="20" />
        <label>${esc(t('reader_speed'))}</label>
        <input type="range" id="r-speed" min="1" max="14" value="4" />
        <select id="r-sound" style="width:auto">${(lang === 'ru' ? [['', 'Без звука'], ['rain', 'Дождь'], ['deep', 'Глубокий шум'], ['theta', 'Тета 6 Гц (наушники)']] : [['', 'No sound'], ['rain', 'Rain'], ['deep', 'Deep noise'], ['theta', 'Theta 6 Hz (headphones)']]).map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>
        <button class="btn small primary" id="r-play">${icon('play', 14)} ${esc(t('reader_start'))}</button>
      </div>
      <div class="r-progress"><i id="r-prog"></i></div>
      <div class="r-body" id="r-body"><div class="r-text" id="r-text">${mdToHtml(s.text, s.media)}</div></div>
      <div class="r-aff" id="r-aff"></div>`;
    document.body.appendChild(el);
    const body = $('#r-body', el);
    const tick = () => {
      readerState.acc = (readerState.acc || 0) + readerState.speed / 3; const px = Math.floor(readerState.acc); readerState.acc -= px; body.scrollTop += px;
      const p = body.scrollTop / Math.max(1, body.scrollHeight - body.clientHeight);
      $('#r-prog').style.width = Math.min(100, Math.round(p * 100)) + '%';
    };
    const playToggle = () => {
      readerState.playing = !readerState.playing;
      if (readerState.playing) { readerState.timer = setInterval(tick, 60); $('#r-play').innerHTML = icon('pause', 14) + ' ' + t('reader_stop'); }
      else { clearInterval(readerState.timer); readerState.timer = null; $('#r-play').innerHTML = icon('play', 14) + ' ' + t('reader_start'); }
    };
    $('#r-play').onclick = playToggle;
    $('#r-font').oninput = (e) => { readerState.font = +e.target.value; $('#r-text').style.fontSize = readerState.font + 'px'; };
    $('#r-speed').oninput = (e) => { readerState.speed = +e.target.value; };
    if (affs.length) {
      const showAff = () => { $('#r-aff').textContent = '“' + affs[readerState.affIdx % affs.length].text + '”'; readerState.affIdx++; };
      showAff(); readerState.affTimer = setInterval(showAff, 9000);
    }
    body.onscroll = () => { $('#r-prog').style.width = Math.min(100, 100 * body.scrollTop / Math.max(1, body.scrollHeight - body.clientHeight)) + '%'; };
    $('#r-sound').onchange = (e) => playSound(e.target.value);
    const finish = async () => {
      clearReader();
      S.updateScript(s.id, { reads: (s.reads || 0) + 1, lastRead: Date.now() });
      S.markPractice(); await S.save(); render();
    };
    $('#r-back', el).onclick = finish;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }

  /* ================= journal ================= */
  const SYMPTOMS = ['sym_tingle', 'sym_float', 'sym_fall', 'sym_heaviness', 'sym_flashes', 'sym_sounds', 'sym_voices', 'sym_smell', 'sym_numb', 'sym_heat', 'sym_dreams', 'sym_none'];
  const OUTCOME_KEYS = { yes: 'journal_yes', no: 'journal_no', partial: 'journal_partial' };

  function viewJournal(c) {
    const st = S.getState();
    const j = st.journal;
    const avg = j.length ? (j.reduce((a, x) => a + (+x.mood || 0), 0) / j.length).toFixed(1) : '—';
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('journal_title'))}</h1><button class="btn primary" id="j-new">${icon('plus', 16)} ${esc(t('journal_new'))}</button></div>
      <div class="grid cols-2 mb16">
        <div class="card stat"><span class="big">${j.length}</span><span class="lbl">${esc(t('journal_total'))}</span></div>
        <div class="card stat"><span class="big">${avg}</span><span class="lbl">${esc(t('journal_avgMood'))}</span></div>
      </div>
      ${j.length ? j.map(e => `
        <div class="card">
          <div class="row between">
            <div><b>${esc(e.title || (e.date ? fmtDate(new Date(e.date).getTime()) : ''))}</b> <span class="muted small mono">· ${esc(e.date || '')}</span></div>
            <button class="btn small icon danger" data-dj="${e.id}" title="${esc(t('common_delete'))}">${icon('trash', 16)}</button>
          </div>
          <div class="row mt8">
            <span class="chip">${esc(t('journal_mood'))}: ${esc(e.mood)}</span>
            <span class="chip">${esc(t('journal_sleep'))}: ${esc(e.sleep)}</span>
            <span class="chip ${e.outcome === 'yes' ? 'on' : ''}">${esc(t('journal_outcome'))}: ${esc(t(OUTCOME_KEYS[e.outcome] || 'journal_no'))}</span>
          </div>
          ${(e.symptoms || []).length ? `<div class="row mt8">${e.symptoms.map(s => `<span class="tag">${esc(t(s) || s)}</span>`).join('')}</div>` : ''}
          ${e.note ? `<div class="mt8" style="font-size:14px;white-space:pre-wrap">${esc(e.note)}</div>` : ''}
        </div>`).join('') : `<div class="empty">${esc(t('journal_empty'))}</div>`}`;
    $('#j-new').onclick = () => openJournalModal();
    $$('[data-dj]', c).forEach(b => b.onclick = async () => {
      if (!confirm(t('common_delete') + '?')) return;
      S.removeJournal(b.dataset.dj); await S.save(); render();
    });
  }

  function openJournalModal() {
    const today = S.todayKey();
    modal(`
      <h2>${esc(t('journal_new'))}</h2>
      <label class="field"><span>${esc(t('journal_titleField'))}</span><input id="jn-title" type="text" /></label>
      <div class="row">
        <label class="field" style="flex:1"><span>${esc(t('journal_date'))}</span><input id="jn-date" type="date" value="${today}" /></label>
        <label class="field" style="flex:1"><span>${esc(t('journal_mood'))}</span><input id="jn-mood" type="number" min="1" max="10" value="6" /></label>
        <label class="field" style="flex:1"><span>${esc(t('journal_sleep'))}</span><input id="jn-sleep" type="number" min="1" max="10" value="6" /></label>
      </div>
      <label class="field"><span>${esc(t('journal_outcome'))}</span>
        <div class="row">${Object.keys(OUTCOME_KEYS).map(k => `<button type="button" class="chip" data-out="${k}">${esc(t(OUTCOME_KEYS[k]))}</button>`).join('')}</div></label>
      <label class="field"><span>${esc(t('journal_symptoms'))}</span>
        <div class="row" style="gap:6px">${SYMPTOMS.map(s => `<button type="button" class="chip" data-sym="${s}">${esc(t(s))}</button>`).join('')}</div></label>
      <label class="field"><span>${esc(t('journal_note'))}</span><textarea id="jn-note" rows="4"></textarea></label>
      <div class="actions"><button class="btn ghost" id="m-cancel">${esc(t('common_cancel'))}</button><button class="btn primary" id="m-save">${esc(t('common_save'))}</button></div>`);
    const picked = new Set(); let outcome = 'no';
    $$('[data-sym]').forEach(b => b.onclick = () => {
      const k = b.dataset.sym;
      if (picked.has(k)) { picked.delete(k); b.classList.remove('on'); } else { picked.add(k); b.classList.add('on'); }
    });
    $$('[data-out]').forEach(b => b.onclick = () => {
      outcome = b.dataset.out;
      $$('[data-out]').forEach(x => x.classList.toggle('on', x === b));
    });
    $$('[data-out]')[1].classList.add('on');
    $('#m-cancel').onclick = closeModal;
    $('#m-save').onclick = async () => {
      S.addJournal({
        title: $('#jn-title').value.trim(), date: $('#jn-date').value || today,
        mood: Math.min(10, Math.max(1, +$('#jn-mood').value || 5)),
        sleep: Math.min(10, Math.max(1, +$('#jn-sleep').value || 5)),
        outcome, symptoms: [...picked], note: $('#jn-note').value
      });
      S.markPractice(); await S.save(); closeModal(); render(); toast(t('journal_saveOk'));
    };
  }

  /* ================= methods ================= */
  function allMethods() {
    const st = S.getState();
    const builtin = (I.methods || []).map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc[lang] || m.desc.en, steps: m.steps[lang] || m.steps.en, custom: false }));
    const custom = (st.methods || []).map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc, steps: m.steps || [], custom: true }));
    return builtin.concat(custom);
  }

  function viewMethods(c) {
    const st = S.getState();
    const custom = st.methods || [];
    const builtin = (I.methods || []).map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc[lang] || m.desc.en, steps: m.steps[lang] || m.steps.en, custom: false }));
    const card = (m) => `
      <div class="card method-card">
        <div class="row between" style="align-items:flex-start">
          <div class="row" style="align-items:center;gap:12px">
            <span class="icon-box">${icon(m.icon || 'star', 22)}</span>
            <div>
              <h3 style="margin:0">${esc(m.name)}</h3>
              ${m.custom ? `<span class="tag">${esc(t('methods_custom'))}</span>` : ''}
            </div>
          </div>
          <div class="row tight">
            ${m.custom ? `<button class="btn small icon" data-m-edit="${m.id}" title="${esc(t('methods_edit'))}">${icon('pencil', 16)}</button>
              <button class="btn small icon danger" data-m-del="${m.id}" title="${esc(t('methods_delete'))}">${icon('trash', 16)}</button>` : ''}
            <button class="btn small primary" data-m-use="${esc(m.name)}">${esc(t('methods_use'))}</button>
          </div>
        </div>
        <div class="sub mt8">${esc(m.desc || '')}</div>
        <ol class="steps">${(m.steps || []).map(s => `<li>${esc(s)}</li>`).join('') || `<li class="faint">${esc(t('methods_empty'))}</li>`}</ol>
      </div>`;

    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('methods_title'))}</h1>
        <button class="btn primary" id="me-new">${icon('plus', 16)} ${esc(t('methods_new'))}</button></div>
      ${custom.length ? `<div class="mb8 muted small mono">${esc(t('methods_mine'))} · ${custom.length}</div>` + custom.map(m => card(m)).join('') : ''}
      <div class="mb8 muted small mono">${esc(t('methods_builtin'))} · ${builtin.length}</div>
      ${builtin.map(m => card(m)).join('')}`;
    $('#me-new').onclick = () => openMethodModal(null);
    $$('[data-m-use]', c).forEach(b => b.onclick = async () => {
      const m = allMethods().find(x => x.name === b.dataset.mUse);
      if (!m) return;
      S.addScript({ title: m.name, method: m.name, text: (m.steps || []).map((s, i) => (i + 1) + '. ' + s).join('\n') });
      await S.save(); render(); toast(t('toast_saved'));
    });
    $$('[data-m-edit]', c).forEach(b => b.onclick = () => openMethodModal(b.dataset.mEdit));
    $$('[data-m-del]', c).forEach(b => b.onclick = async () => {
      if (!confirm(t('methods_confirmDel'))) return;
      S.removeMethod(b.dataset.mDel); await S.save(); render();
    });
  }

  function openMethodModal(id) {
    const st = S.getState();
    const m = id ? st.methods.find(x => x.id === id) : null;
    const icons = ['star', 'moon', 'portals', 'image', 'journal', 'script', 'characters', 'methods', 'tools', 'sun'];
    modal(`
      <h2>${esc(id ? t('methods_edit') : t('methods_new'))}</h2>
      <label class="field"><span>${esc(t('methods_name'))}</span><input id="mt-name" type="text" value="${esc(m ? m.name : '')}" /></label>
      <label class="field"><span>${esc(t('methods_desc'))}</span><textarea id="mt-desc" rows="2">${esc(m ? m.desc : '')}</textarea></label>
      <label class="field"><span>${esc(t('methods_stepsEdit'))}</span><textarea id="mt-steps" rows="7">${esc(m ? (m.steps || []).join('\n') : '')}</textarea></label>
      <label class="field"><span>${esc(t('methods_icon'))}</span>
        <div class="row tight" id="mt-icons">${icons.map(i => `<button type="button" class="btn small icon ${m && m.icon === i ? 'primary' : ''}" data-ic="${i}">${icon(i, 18)}</button>`).join('')}<button type="button" class="btn small" id="mt-own">Свой значок</button></div></label>
      <div class="actions"><button class="btn ghost" id="m-cancel">${esc(t('common_cancel'))}</button><button class="btn primary" id="m-save">${esc(t('common_save'))}</button></div>`);
    let chosen = m ? m.icon : 'star';
    $('#mt-own').onclick = () => readImageFile((d) => { chosen = d; $('#mt-own').innerHTML = icon(d, 22); $$('#mt-icons [data-ic]').forEach(x => x.classList.remove('primary')); });
    $$('#mt-icons [data-ic]').forEach(b => b.onclick = () => { chosen = b.dataset.ic; $$('#mt-icons [data-ic]').forEach(x => x.classList.toggle('primary', x === b)); });
    $('#m-cancel').onclick = closeModal;
    $('#m-save').onclick = async () => {
      const data = {
        name: $('#mt-name').value.trim() || t('methods_custom'), desc: $('#mt-desc').value.trim(),
        steps: $('#mt-steps').value.split('\n').map(x => x.trim()).filter(Boolean), icon: chosen
      };
      if (m) S.updateMethod(m.id, data); else S.addMethod(data);
      await S.save(); closeModal(); render(); toast(t('toast_saved'));
    };
  }

  /* ================= portals ================= */
  function viewPortals(c) {
    const st = S.getState();
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('portals_title'))}</h1><button class="btn primary" id="p-new">${icon('plus', 16)} ${esc(t('portals_new'))}</button></div>
      <div class="grid cols-2">
        ${st.portals.length ? st.portals.map(p => `
          <div class="portal-card" data-portal="${p.id}">
            <span class="art">${sceneMarkup(p)}</span>
            <button class="btn small icon danger x" data-dp="${p.id}">${icon('trash', 16)}</button>
            <div class="body"><div class="nm">${esc(p.name || '—')}</div><div class="ds">${esc((p.desc || '').slice(0, 100))}</div></div>
          </div>`).join('') : `<div class="empty">${esc(t('portals_empty'))}</div>`}
      </div>`;
    $('#p-new').onclick = () => openPortalModal();
    $$('[data-dp]', c).forEach(b => b.onclick = async (e) => {
      e.stopPropagation(); if (!confirm(t('common_delete') + '?')) return;
      S.removePortal(b.dataset.dp); await S.save(); render();
    });
    $$('[data-portal]', c).forEach(el => el.onclick = () => openPortalView(el.dataset.portal));
  }

  function openPortalModal(id) {
    const st = S.getState();
    const p = id ? st.portals.find(x => x.id === id) : null;
    modal(`
      <h2>${esc(id ? t('common_edit') : t('portals_new'))}</h2>
      <label class="field"><span>${esc(t('portals_name'))}</span><input id="p-name" type="text" value="${esc(p ? p.name : '')}" /></label>
      <label class="field"><span>${esc(t('portals_scene'))}</span>
        <div class="cover-pick" id="p-pick"></div></label>
      <label class="field"><span>${esc(t('portals_desc'))}</span><textarea id="p-desc" rows="3">${esc(p ? p.desc : '')}</textarea></label>
      <label class="field"><span>${esc(t('portals_aff'))}</span><input id="p-aff" type="text" value="${esc(p ? p.affirmation : '')}" /></label>
      <div class="actions"><button class="btn ghost" id="m-cancel">${esc(t('common_cancel'))}</button><button class="btn primary" id="m-save">${esc(t('common_save'))}</button></div>`, true);
    let sceneName = p ? p.scene : 'forest';
    let image = p ? p.image : null;
    const paint = () => {
      const box = $('#p-pick');
      box.innerHTML = A.sceneNames.map(n => `<button type="button" data-sc="${n}" class="${sceneName === n && !image ? 'sel' : ''}">${A.scene(n)}</button>`).join('')
        + `<button type="button" data-img="1" class="${image ? 'sel' : ''}" style="width:92px">${image ? `<img src="${esc(image)}" />` : icon('image', 22)}</button>`;
      box.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { sceneName = b.dataset.sc; image = null; paint(); });
      box.querySelector('[data-img]').onclick = () => readImageFile((d) => { image = d; paint(); });
    };
    paint();
    $('#m-cancel').onclick = closeModal;
    $('#m-save').onclick = async () => {
      const data = { name: $('#p-name').value.trim() || '—', scene: sceneName, image, desc: $('#p-desc').value, affirmation: $('#p-aff').value };
      if (p) S.updatePortal(p.id, data); else S.addPortal(data);
      await S.save(); closeModal(); render(); toast(t('toast_saved'));
    };
  }

  function openPortalView(id) {
    const p = S.getState().portals.find(x => x.id === id);
    if (!p) return;
    const el = document.createElement('div');
    el.className = 'portal-view';
    el.innerHTML = `
      <div class="pv-art">${sceneMarkup(p)}</div>
      <h2>${esc(p.name)}</h2>
      <p>${esc(p.desc || '')}</p>
      <div class="pv-aff">${p.affirmation ? '“' + esc(p.affirmation) + '”' : esc(t('portals_breath'))}</div>
      <button class="btn mt16" id="pv-exit">${esc(t('portals_exit'))}</button>`;
    document.body.appendChild(el);
    $('#pv-exit', el).onclick = async () => { el.remove(); S.markPractice(); await S.save(); };
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }

  /* ================= characters ================= */
  function viewCharacters(c) {
    const st = S.getState();
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('chars_title'))}</h1><button class="btn primary" id="ch-new">${icon('plus', 16)} ${esc(t('chars_new'))}</button></div>
      ${st.characters.length ? `<div class="grid cols-2">${st.characters.map(ch => `
        <div class="card">
          <div class="row between" style="align-items:flex-start">
            <div class="row" style="align-items:center">
              <div class="char-avatar">${portraitMarkup(ch)}</div>
              <div><b>${esc(ch.name || '—')}</b><div class="muted small">${esc(ch.role || '')}</div></div>
            </div>
            <div class="row tight">
              <button class="btn small icon" data-edit="${ch.id}" title="${esc(t('common_edit'))}">${icon('pencil', 16)}</button>
              <button class="btn small icon danger" data-dc="${ch.id}" title="${esc(t('common_delete'))}">${icon('trash', 16)}</button>
            </div>
          </div>
          <div class="small muted mt8" style="white-space:pre-wrap">${esc(ch.desc || '')}</div>
          <div class="row mt8">${ch.traits ? ch.traits.split(',').map(x => `<span class="tag">${esc(x.trim())}</span>`).join('') : ''}</div>
        </div>`).join('')}</div>` : `<div class="empty">${esc(t('chars_empty'))}</div>`}`;
    $('#ch-new').onclick = () => openCharacterModal(null);
    $$('[data-edit]', c).forEach(b => b.onclick = () => openCharacterModal(b.dataset.edit));
    $$('[data-dc]', c).forEach(b => b.onclick = async () => {
      if (!confirm(t('common_delete') + '?')) return;
      S.removeCharacter(b.dataset.dc); await S.save(); render();
    });
  }

  function openCharacterModal(id) {
    const st = S.getState();
    const ch = id ? st.characters.find(x => x.id === id) : null;
    let portrait = ch ? (ch.portrait || 'p1') : 'p1';
    let image = ch ? ch.image : null;
    modal(`
      <h2>${esc(id ? t('common_edit') : t('chars_new'))}</h2>
      <div class="row">
        <label class="field" style="flex:1"><span>${esc(t('chars_name'))}</span><input id="c-name" type="text" value="${esc(ch ? ch.name : '')}" /></label>
        <label class="field" style="flex:1"><span>${esc(t('chars_role'))}</span><input id="c-role" type="text" value="${esc(ch ? ch.role : '')}" /></label>
      </div>
      <label class="field"><span>${esc(t('chars_portrait'))}</span>
        <div class="portrait-pick" id="c-pick"></div></label>
      <label class="field"><span>${esc(t('chars_desc'))}</span><textarea id="c-desc" rows="3">${esc(ch ? ch.desc : '')}</textarea></label>
      <label class="field"><span>${esc(t('chars_traits'))}</span><input id="c-traits" type="text" value="${esc(ch ? ch.traits : '')}" /></label>
      <div class="actions"><button class="btn ghost" id="m-cancel">${esc(t('common_cancel'))}</button><button class="btn primary" id="m-save">${esc(t('common_save'))}</button></div>`);
    const paintPick = () => {
      const box = $('#c-pick');
      box.innerHTML = A.portraitNames.map(n => `<button type="button" data-pt="${n}" class="${portrait === n && !image ? 'sel' : ''}">${A.portrait(n)}</button>`).join('')
        + `<button type="button" data-img="1" class="${image ? 'sel' : ''}">${image ? `<img src="${esc(image)}" />` : icon('image', 22)}</button>`;
      box.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { portrait = b.dataset.pt; image = null; paintPick(); });
      box.querySelector('[data-img]').onclick = () => readImageFile((d) => { image = d; paintPick(); });
    };
    paintPick();
    $('#m-cancel').onclick = closeModal;
    $('#m-save').onclick = async () => {
      const data = { name: $('#c-name').value.trim() || '—', role: $('#c-role').value.trim(), desc: $('#c-desc').value, traits: $('#c-traits').value, portrait, image };
      if (ch) S.updateCharacter(ch.id, data); else S.addCharacter(data);
      await S.save(); closeModal(); render(); toast(t('toast_saved'));
    };
  }

  /* ================= affirmations ================= */
  function viewAffirmations(c) {
    const st = S.getState();
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('aff_title'))}</h1></div>
      <div class="card">
        <div class="row">
          <input type="text" id="af-text" placeholder="${esc(t('aff_text'))}" style="flex:1" />
          <button class="btn primary" id="af-add">${icon('plus', 16)} ${esc(t('common_add'))}</button>
        </div>
        ${st.affirmations.length ? `<div class="mt16">${st.affirmations.map(a => `
          <div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:9px 0">
            <span style="font-family:var(--serif);font-size:16px;font-style:italic">“${esc(a.text)}”</span>
            <span class="row tight">
              <label class="small muted row tight" style="gap:6px"><input type="checkbox" data-show="${a.id}" ${a.showInReader !== false ? 'checked' : ''} style="width:auto" /> ${esc(t('aff_use_in_reader'))}</label>
              <button class="btn small icon danger" data-da="${a.id}" title="${esc(t('common_delete'))}">${icon('trash', 16)}</button>
            </span>
          </div>`).join('')}</div>` : `<div class="empty mt16">${esc(t('aff_empty'))}</div>`}
      </div>`;
    const add = async () => {
      const v = $('#af-text').value.trim(); if (!v) return;
      S.addAffirmation(v, { showInReader: S.getPrefs().affShow !== false }); await S.save(); render(); toast(t('toast_saved'));
    };
    $('#af-add').onclick = add;
    $('#af-text').onkeydown = (e) => { if (e.key === 'Enter') add(); };
    $$('[data-da]', c).forEach(b => b.onclick = async () => {
      if (!confirm(t('common_delete') + '?')) return;
      S.removeAffirmation(b.dataset.da); await S.save(); render();
    });
    $$('[data-show]', c).forEach(b => b.onchange = async () => {
      S.setPref('affShow', b.checked); S.updateAffirmation(b.dataset.show, { showInReader: b.checked }); await S.save();
    });
  }

  /* ================= tools ================= */
  const tm = { total: 600, left: 600, end: 0, iv: null };
  let ring = null;
  const L = (ru, en) => (lang === 'ru' ? ru : en);
  function stopSignal() { if (ring) { ring(); ring = null; } }
  function playSignal() {
    stopSignal();
    const set = S.getState().settings, kind = set.signalKind || 'bell';
    const vol = set.signalVol == null ? 0.7 : set.signalVol;
    if (kind === 'custom' && set.signal) {
      const au = new Audio(set.signal.data); au.volume = vol; au.loop = true; au.play().catch(() => {});
      const off = setTimeout(() => au.pause(), 60000);
      ring = () => { clearTimeout(off); au.pause(); };
      return;
    }
    const ac = new AudioContext();
    const notes = { bell: [[528, 0], [792, 0]], chime: [[523, 0], [659, 0.35], [784, 0.7], [1047, 1.05]], beep: [[880, 0], [880, 0.3], [880, 0.6]] }[kind] || [[528, 0]];
    for (let r = 0; r < 6; r++) notes.forEach(([f, at]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + r * 3 + at, len = kind === 'beep' ? 0.2 : 2;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol * 0.4), t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + len);
    });
    ring = () => ac.close();
  }
  function paintTimer() {
    const el = $('#timer-display'); if (!el) return;
    const two = (n) => String(n).padStart(2, '0'), x = tm.left;
    el.textContent = (x >= 3600 ? Math.floor(x / 3600) + ':' : '') + two(Math.floor(x / 60) % 60) + ':' + two(x % 60);
    $('#tm-bar').style.width = 100 * (1 - x / tm.total) + '%';
  }
  function pauseTimer() { clearInterval(tm.iv); tm.iv = null; }
  function runTimer() {
    pauseTimer();
    tm.end = Date.now() + tm.left * 1000;
    tm.iv = setInterval(async () => {
      tm.left = Math.max(0, Math.round((tm.end - Date.now()) / 1000)); paintTimer();
      if (!tm.left) { pauseTimer(); playSignal(); toast(t('tools_done')); S.markPractice(); await S.save(); }
    }, 250);
  }
  function viewTools(c) {
    const set = S.getState().settings, kind = set.signalKind || 'bell';
    const num = (id, label, v, max) => `<label class="field" style="margin:0;width:90px"><span>${label}</span><input id="${id}" type="number" min="0" max="${max}" value="${v}" /></label>`;
    const kinds = [['bell', L('Колокол', 'Bell')], ['chime', L('Перезвон', 'Chime')], ['beep', L('Сигнал', 'Beep')]].concat(set.signal ? [['custom', set.signal.name]] : []);
    c.innerHTML = `
      <div class="topbar"><h1>${L('Таймер', 'Timer')}</h1></div>
      <div class="card">
        <div class="timer-big" id="timer-display"></div>
        <div class="bar"><i id="tm-bar"></i></div>
        <div class="row mt16" style="justify-content:center">
          ${num('tm-h', L('Часы', 'Hours'), Math.floor(tm.total / 3600), 12)}${num('tm-m', L('Минуты', 'Minutes'), Math.floor(tm.total / 60) % 60, 59)}${num('tm-s', L('Секунды', 'Seconds'), tm.total % 60, 59)}
        </div>
        <div class="row mt8" style="justify-content:center">${[5, 10, 15, 30, 60].map(m => `<button class="chip" data-pre="${m}">${m} ${L('мин', 'min')}</button>`).join('')}</div>
        <div class="row mt16" style="justify-content:center">
          <button class="btn primary" id="tm-start">${esc(t('tools_start'))}</button>
          <button class="btn" id="tm-pause">${esc(t('tools_pause'))}</button>
          <button class="btn ghost" id="tm-reset">${esc(t('tools_reset'))}</button>
        </div>
      </div>
      <div class="card">
        <h3>${L('Звуковой сигнал', 'Alarm sound')}</h3>
        <div class="row"><select id="sg-kind" style="width:auto;min-width:200px">${kinds.map(k => `<option value="${k[0]}" ${kind === k[0] ? 'selected' : ''}>${esc(k[1])}</option>`).join('')}</select>
          <button class="btn" id="sg-test">${L('Прослушать', 'Play')}</button><button class="btn" id="sg-stop">${L('Остановить', 'Stop')}</button>
          <button class="btn" id="sg-add">${L('Свой звук', 'Own sound')}</button></div>
        <label class="field mt16" style="margin-bottom:0"><span>${L('Громкость', 'Volume')}</span><input type="range" id="sg-vol" min="0.05" max="1" step="0.05" value="${set.signalVol == null ? 0.7 : set.signalVol}" /></label>
      </div>`;
    paintTimer();
    const read = () => {
      const v = (id) => Math.max(0, Math.floor(+$(id).value || 0));
      tm.total = tm.left = Math.max(1, v('#tm-h') * 3600 + v('#tm-m') * 60 + v('#tm-s'));
    };
    ['#tm-h', '#tm-m', '#tm-s'].forEach(id => { $(id).oninput = () => { pauseTimer(); read(); paintTimer(); }; });
    $$('[data-pre]', c).forEach(b => b.onclick = () => { pauseTimer(); tm.total = tm.left = +b.dataset.pre * 60; viewTools(c); });
    $('#tm-start').onclick = () => { stopSignal(); if (!tm.left) tm.left = tm.total; runTimer(); };
    $('#tm-pause').onclick = () => { pauseTimer(); stopSignal(); };
    $('#tm-reset').onclick = () => { pauseTimer(); stopSignal(); tm.left = tm.total; paintTimer(); };
    $('#sg-kind').onchange = async (e) => { stopSignal(); set.signalKind = e.target.value; await S.save(); };
    $('#sg-vol').onchange = async (e) => { set.signalVol = +e.target.value; await S.save(); };
    $('#sg-test').onclick = playSignal;
    $('#sg-stop').onclick = stopSignal;
    $('#sg-add').onclick = () => readAudioFile(async (data, name) => {
      set.signal = { name, data }; set.signalKind = 'custom';
      try { await S.save(); } catch (e) { toast(t('ed_media_quota')); return; }
      viewTools(c);
    });
  }

  /* ================= settings ================= */
  let syncInfo = null, syncTimer = null;
  function viewSettings(c) {
    const st = S.getState();
    const prefs = S.getPrefs();
    c.innerHTML = `
      <div class="topbar"><h1>${esc(t('settings_title'))}</h1></div>
      <div class="card"><h3>${esc(t('settings_lang'))} · ${esc(t('settings_theme'))}</h3>
        <div class="row">
          <button class="btn small ${lang === 'ru' ? 'primary' : ''}" data-lang="ru">Русский</button>
          <button class="btn small ${lang === 'en' ? 'primary' : ''}" data-lang="en">English</button>
          <span class="spread"></span>
          <button class="btn small ${(prefs.theme || 'dark') === 'dark' ? 'primary' : ''}" data-theme="dark">${icon('moon', 15)} ${esc(t('settings_theme_dark'))}</button>
          <button class="btn small ${(prefs.theme || 'dark') === 'light' ? 'primary' : ''}" data-theme="light">${icon('sun', 15)} ${esc(t('settings_theme_light'))}</button>
        </div>
      </div>
      <div class="card"><h3>${esc(t('settings_ui'))}</h3>
        <label class="check"><input type="checkbox" id="set-motion" ${prefs.motion !== false ? 'checked' : ''} /><span>${esc(t('settings_motion'))}</span></label>
        <label class="check"><input type="checkbox" id="set-glass" ${prefs.glass === true ? 'checked' : ''} /><span>${esc(t('settings_glass'))}</span></label>
        <label class="check"><input type="checkbox" id="set-square" ${prefs.square !== false ? 'checked' : ''} /><span>${lang === 'ru' ? 'Незакруглённые углы' : 'Square corners'}</span></label>
        <label class="field mt8"><span>${lang === 'ru' ? 'Длительность переходов (правее — плавнее)' : 'Transition length (right is smoother)'}</span><input type="range" id="set-dur" min="0.5" max="3" step="0.25" value="${prefs.dur || 1}" /></label>
        <button class="btn" id="set-reset">${lang === 'ru' ? 'Сбросить настройки' : 'Reset settings'}</button>
      </div>
      <div class="card"><h3>${esc(t('settings_profile'))}</h3>
        <label class="field"><span>${esc(t('settings_name'))}</span><input id="st-name" type="text" value="${esc(st.profile.name || '')}" /></label>
        <label class="field"><span>${esc(t('settings_email'))}</span><input id="st-email" type="email" value="${esc(st.profile.email || '')}" /></label>
        <button class="btn primary" id="st-save">${esc(t('settings_save'))}</button>
      </div>
      <div class="card"><h3>${esc(t('settings_security'))}</h3>
        <div class="sub">${esc(t('settings_pwdHint'))}</div>
        <label class="field mt8"><span>${esc(t('settings_pwd'))}</span><input id="st-pwd" type="password" /></label>
        <div class="row">
          <button class="btn primary" id="st-pwd-set">${esc(t('settings_save'))}</button>
          ${st.settings.hasPassword ? `<button class="btn" id="st-pwd-remove">${esc(t('settings_removePwd'))}</button><button class="btn" id="st-lock">${esc(t('settings_lock'))}</button>` : ''}
        </div>
      </div>
      <div class="card"><h3>${esc(t('settings_sync'))}</h3>
        <div class="sub">${esc(t('settings_syncIntro'))}</div>
        <div class="mt8">${esc(t('settings_syncServer'))}: <span class="chip" id="sync-status">${esc(t('settings_syncStopped'))}</span></div>
        <div class="row mt8">
          <label class="field" style="margin:0;width:110px"><span>${esc(t('settings_port'))}</span><input id="st-port" type="number" value="${st.settings.syncPort || 43777}" /></label>
          <button class="btn primary" id="sync-start">${esc(t('settings_syncStart'))}</button>
          <button class="btn" id="sync-stop">${esc(t('settings_syncStop'))}</button>
        </div>
        <div id="sync-info" class="mt8"></div>
        <div class="sub mt8">${esc(t('settings_syncWarn'))}</div>
        <hr style="border:0;border-top:1px solid var(--line);margin:16px 0" />
        <div class="row">
          <label class="field" style="flex:1;margin:0"><span>${esc(t('settings_syncHost'))}</span><input id="sy-host" type="text" placeholder="192.168.1.10:43777" /></label>
          <label class="field" style="flex:0 0 130px;margin:0"><span>${esc(t('settings_syncKey'))}</span><input id="sy-code" type="text" placeholder="000000" /></label>
          <button class="btn primary" id="sync-go" style="align-self:flex-end">${esc(t('settings_syncGo'))}</button>
        </div>
        <div class="muted small mono mt8" id="sy-last"></div>
      </div>
      <div class="card"><h3>${esc(t('settings_data'))}</h3>
        <div class="row">
          <button class="btn" id="st-export">${icon('download', 16)} ${esc(t('settings_export'))}</button>
          <label class="btn" style="display:inline-flex">${icon('upload', 16)} ${esc(t('settings_import'))}<input id="st-import" type="file" accept="application/json,.json" style="display:none" /></label>
        </div>
        <div class="mt16 muted small">${esc(t('settings_storage'))}: ${esc(D ? t('settings_storagePortable') : t('settings_storageInstall'))}</div>
      </div>
      <div class="card"><button class="btn danger" id="set-wipe">${lang === 'ru' ? 'Удалить все данные приложения' : 'Delete all app data'}</button></div>
      <div class="card"><h3>${esc(t('settings_about'))}</h3>
        <div class="muted small">${esc(t('settings_aboutText'))}</div>
      </div>`;
    $$('[data-lang]', c).forEach(b => b.onclick = async () => { lang = b.dataset.lang; S.setPref('lang', lang); await S.save(); render(); });
    $$('[data-theme]', c).forEach(b => b.onclick = () => { S.setPref('theme', b.dataset.theme); render(); });
    $('#set-motion').onchange = (e) => { S.setPref('motion', e.target.checked); applyTheme(); };
    $('#set-square').onchange = (e) => { S.setPref('square', e.target.checked); applyTheme(); };
    $('#set-dur').oninput = (e) => { S.setPref('dur', +e.target.value); applyTheme(); };
    $('#set-reset').onclick = () => {
      if (!confirm(lang === 'ru' ? 'Вернуть настройки интерфейса по умолчанию? Записи останутся.' : 'Restore default interface settings? Your entries stay.')) return;
      lang = 'ru'; S.setPref('lang', 'ru'); S.setPref('theme', 'dark'); S.setPref('glass', false); S.setPref('motion', true); S.setPref('square', true); S.setPref('dur', 1); render();
    };
    $('#set-wipe').onclick = async () => {
      if (!confirm(lang === 'ru' ? 'Удалить все скрипты, дневник, профиль и настройки?' : 'Delete all scripts, journal, profile and settings?')) return;
      if (!confirm(lang === 'ru' ? 'Это нельзя отменить. Точно удалить?' : 'This cannot be undone. Delete?')) return;
      if (D && D.writeData) await D.writeData({});
      localStorage.clear(); indexedDB.deleteDatabase('os-audio'); location.reload();
    };
    $('#set-glass').onchange = (e) => { S.setPref('glass', e.target.checked); applyTheme(); render(); };
    $('#st-save').onclick = async () => {
      st.profile.name = $('#st-name').value.trim(); st.profile.email = $('#st-email').value.trim();
      await S.save(); toast(t('toast_saved')); render();
    };
    $('#st-pwd-set').onclick = async () => {
      const pw = $('#st-pwd').value;
      if (!pw) { toast(t('settings_pwdHint')); return; }
      await S.setPassword(pw); toast(t('settings_pwdSet')); render();
    };
    if ($('#st-pwd-remove')) $('#st-pwd-remove').onclick = async () => { await S.setPassword(null); toast(t('settings_pwdRemoved')); render(); };
    if ($('#st-lock')) $('#st-lock').onclick = async () => { await S.save(); locked = true; render(); };
    $('#st-export').onclick = () => exportFile();
    $('#st-import').onchange = (e) => importFile(e.target.files[0]);
    $('#sync-start').onclick = async () => {
      if (!D || !D.startSyncServer) { toast(t('settings_syncWarn')); return; }
      st.settings.syncPort = +$('#st-port').value || 43777;
      await S.save();
      try {
        syncInfo = await D.startSyncServer(st.settings.syncPort, S.getState());
        await paintSyncInfo();
      } catch (e) { toast(String(e.message || e)); }
    };
    $('#sync-stop').onclick = async () => {
      if (D && D.stopSyncServer) await D.stopSyncServer();
      syncInfo = null; clearInterval(syncTimer); syncTimer = null; render();
    };
    $('#sync-go').onclick = () => syncFromHost($('#sy-host').value.trim(), $('#sy-code').value.trim());
    paintSyncInfo();
  }

  async function paintSyncInfo() {
    if (!syncInfo || !D) return;
    clearInterval(syncTimer); syncTimer = null;
    const info = syncInfo;
    const el = document.getElementById('sync-status'); if (!el) return;
    el.textContent = t('settings_syncRunning'); el.classList.add('on');
    const box = document.getElementById('sync-info');
    if (box) {
      box.innerHTML = `
        <div class="row">
          <span class="chip on">${esc(t('settings_syncCode'))}: <b class="mono">${esc(info.code)}</b></span>
          ${(info.addresses || []).map(a => `<span class="chip mono">${esc(a)}:${esc(info.port)}</span>`).join('')}
        </div>
        ${info.qr ? `<div class="mt8">${icon('x', 0)}</div><div class="mt8" style="display:flex;gap:16px;align-items:flex-start"><img src="${info.qr}" alt="QR" style="width:170px;height:170px;border:1px solid var(--line);background:#fff;padding:6px" /></div>` : ''}`;
      const img = box.querySelector('img');
      if (img) {
        img.style.cursor = 'pointer';
        img.onclick = () => { const w = window.open('', '_blank'); if (w) w.document.write('<img src="' + img.src + '" style="image-rendering:pixelated;width:400px;height:400px">'); };
      }
    }
    if (!syncTimer) syncTimer = setInterval(() => paintSyncInfo(), 4000);
  }

  function exportFile() {
    const data = S.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'openshifting-backup-' + S.todayKey() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toast(t('toast_saved'));
  }

  function importFile(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = async () => {
      try {
        await S.importData(JSON.parse(String(r.result)));
        onboarded = true; S.setPref('onboarded', true);
        toast(t('settings_imported')); render();
      } catch (e) { toast(t('plugin_error') + ': ' + String(e.message || e)); }
    };
    r.readAsText(file);
  }

  /* ================= sync (client side) ================= */
  function mergeStates(a, b) {
    const out = JSON.parse(JSON.stringify(a));
    const keyed = (arr) => { const m = {}; (arr || []).forEach(x => { if (x && x.id) m[x.id] = x; }); return m; };
    const mergeArr = (ka, kb) => {
      const ma = keyed(ka), mb = keyed(kb), res = [];
      new Set([...Object.keys(ma), ...Object.keys(mb)]).forEach(id => {
        const x = ma[id], y = mb[id];
        if (!x) res.push(y); else if (!y) res.push(x); else res.push(((y.updatedAt || y.createdAt || 0) > (x.updatedAt || x.createdAt || 0)) ? y : x);
      });
      return res;
    };
    ['scripts', 'journal', 'portals', 'characters', 'affirmations', 'methods'].forEach(k => { if (k in out || (b && k in b)) out[k] = mergeArr(a[k], b[k]); });
    out.practice = out.practice || {};
    out.practice.days = Object.assign({}, (b.practice && b.practice.days) || {});
    out.practice.check = Object.assign({}, (a.practice && a.practice.check) || {});
    Object.keys((b.practice && b.practice.check) || {}).forEach(d => {
      out.practice.check[d] = Object.assign({}, out.practice.check[d] || {}, b.practice.check[d] || {});
    });
    if (b.practice && b.practice.days) Object.keys(b.practice.days).forEach(d => { out.practice.days[d] = Math.max(out.practice.days[d] || 0, b.practice.days[d] || 0); });
    if ((b.updatedAt || 0) > (a.updatedAt || 0)) out.profile = b.profile || out.profile;
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    return out;
  }

  async function syncFromHost(host, code) {
    if (!host || !code) { toast(t('settings_syncErr')); return; }
    if (!/^https?:\/\//.test(host)) host = 'http://' + host + (host.includes(':') ? '' : ':43777');
    const lastEl = $('#sy-last');
    try {
      const res = await fetch(host.replace(/\/+$/, '') + '/sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, state: S.getState() })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'bad code');
      Object.assign(S.getState(), mergeStates(S.getState(), data.state));
      await S.save();
      if (lastEl) lastEl.textContent = t('settings_syncLast') + ': ' + fmtTime(Date.now());
      toast(t('settings_syncOk')); render();
    } catch (e) {
      if (lastEl) lastEl.textContent = t('settings_syncErr') + ': ' + String(e.message || e);
      toast(t('settings_syncErr'));
    }
  }

  /* ================= modal helpers ================= */
  function modal(html, wide) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-back" id="m-back"><div class="modal${wide ? ' wide' : ''}">${html}</div></div>`;
    const back = $('#m-back');
    $$('label.field', root).forEach(l => { if (!l.querySelector('input,textarea,select')) { const d = document.createElement('div'); d.className = 'field'; d.innerHTML = l.innerHTML; l.replaceWith(d); } });
    back.onclick = (e) => { if (e.target === back) closeModal(); };
    document.onkeydown = (e) => { if (e.key === 'Escape') closeModal(); };
  }
  function closeModal() { $('#modal-root').innerHTML = ''; document.onkeydown = null; }

  /* ================= boot ================= */
  async function boot() {
    const prefs = await S.bootstrap();
    lang = prefs.prefs.lang || 'ru';
    onboarded = !!prefs.prefs.onboarded;
    if (D && D.onSyncState) {
      D.onSyncState(async (msg) => {
        if (msg && msg.type === 'synced' && msg.state && S.getState()) {
          Object.assign(S.getState(), mergeStates(S.getState(), msg.state));
          try { await S.save(); } catch (e) {}
          toast(t('settings_syncOk'));
          if (view === 'dashboard' || view === 'scripts') render();
        }
      });
    }
    if (!onboarded && prefs.hasState) onboarded = true;
    if (!onboarded || (!prefs.hasState)) { renderOnboarding(); return; }
    if (S.isLocked()) { locked = true; renderLock(); return; }
    S.loadPlain();
    render();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
