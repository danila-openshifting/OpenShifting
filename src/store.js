/* OpenShifting — storage layer. Local only: localStorage + optional desktop file bridge (window.OSDesktop). */
(function (root) {
  const LS_STATE = 'openshifting.state';
  const LS_VAULT = 'openshifting.vault';
  const LS_PREFS = 'openshifting.prefs'; // never encrypted: language, theme, window prefs

  const defaults = () => ({
    schema: 2,
    profile: { name: '', email: '' },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    deviceId: uid(),
    scripts: [], journal: [], portals: [], characters: [], affirmations: [], methods: [],
    practice: { days: {}, check: {} },
    settings: { hasPassword: false, pwHash: '', googleClientId: '', syncPort: 43777 }
  });

  function uid() { return 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

  let state = null;
  let password = null; // in-memory only while unlocked
  let prefs = { lang: 'ru', theme: 'dark', onboarded: false };

  function loadPrefs() {
    try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(LS_PREFS) || '{}')); } catch (e) {}
    return prefs;
  }
  function savePrefs() { try { localStorage.setItem(LS_PREFS, JSON.stringify(prefs)); } catch (e) {} }

  async function desktopRead() {
    if (root.OSDesktop && root.OSDesktop.readData) {
      try { return await root.OSDesktop.readData(); } catch (e) { return null; }
    }
    return null;
  }
  function desktopWrite(obj) {
    if (root.OSDesktop && root.OSDesktop.writeData) {
      try { const p = root.OSDesktop.writeData(obj); if (p && typeof p.catch === 'function') p.catch(() => {}); } catch (e) {}
    }
  }

  function readRawLocal() {
    const raw = localStorage.getItem(LS_STATE);
    if (!raw) return null;
    try { const o = JSON.parse(raw); if (o && typeof o === 'object') return o; } catch (e) {}
    return null;
  }
  function readVaultLocal() {
    const raw = localStorage.getItem(LS_VAULT);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function isLocked() { return !!localStorage.getItem(LS_VAULT); }
  function hasState() { return !!(readVaultLocal() || readRawLocal()); }

  async function bootstrap() {
    loadPrefs();
    const fileState = await desktopRead();
    if (fileState && typeof fileState === 'object' && (fileState.schema || fileState.state || fileState.vault)) {
      if (fileState.vault) {
        localStorage.setItem(LS_VAULT, JSON.stringify(fileState.vault));
        localStorage.removeItem(LS_STATE);
      } else if (fileState.state) {
        localStorage.setItem(LS_STATE, JSON.stringify(fileState.state));
      }
      if (fileState.prefs) { Object.assign(prefs, fileState.prefs); savePrefs(); }
    }
    return { locked: isLocked(), hasState: hasState(), prefs };
  }

  function getPrefs() { return prefs; }
  function setPref(k, v) { prefs[k] = v; savePrefs(); persist(); }

  function getState() { return state; }

  async function createState(opts = {}) {
    state = defaults();
    state.profile.name = opts.name || '';
    state.profile.email = opts.email || '';
    if (opts.password) { password = opts.password; state.settings.hasPassword = true; }
    await save();
    return state;
  }

  async function unlock(pw) {
    const vault = readVaultLocal();
    if (!vault) return false;
    try {
      const obj = await root.OSCrypto.decryptJson(vault, pw);
      state = Object.assign(defaults(), obj);
      password = pw;
      return true;
    } catch (e) { return false; }
  }

  function loadPlain() {
    const s = readRawLocal();
    state = Object.assign(defaults(), s || {});
    if (!state.practice) state.practice = { days: {}, check: {} };
    if (!state.practice.days) state.practice.days = {};
    if (!state.practice.check) state.practice.check = {};
    ['scripts', 'journal', 'portals', 'characters', 'affirmations', 'methods'].forEach(k => { if (!Array.isArray(state[k])) state[k] = []; });
    return state;
  }

  async function setPassword(pw) {
    password = pw || null;
    state.settings.hasPassword = !!pw;
    if (state) await save();
    return true;
  }

  async function save() {
    if (!state) return;
    state.updatedAt = Date.now();
    if (password) {
      const vault = await root.OSCrypto.encryptJson(state, password);
      localStorage.setItem(LS_VAULT, JSON.stringify(vault));
      localStorage.removeItem(LS_STATE);
      desktopWrite({ vault, prefs });
    } else {
      localStorage.setItem(LS_STATE, JSON.stringify(state));
      localStorage.removeItem(LS_VAULT);
      desktopWrite({ state, prefs });
    }
  }

  function persist() {
    if (!password && state) desktopWrite({ state, prefs });
    else if (state) desktopWrite({ prefs });
  }

  /* ---------- data mutations ---------- */
  function touch() { if (state) state.updatedAt = Date.now(); }

  function addScript(s) {
    const now = Date.now();
    const item = { id: uid(), title: '', type: 'DR', method: '', tags: [], text: '', affirmation: '', scene: 'room', image: null, favorite: false, createdAt: now, updatedAt: now, reads: 0, lastRead: null };
    Object.assign(item, s || {});
    state.scripts.unshift(item); touch(); return item;
  }
  function updateScript(id, patch) { const it = state.scripts.find(x => x.id === id); if (it) { Object.assign(it, patch, { updatedAt: Date.now() }); touch(); } return it; }
  function removeScript(id) { state.scripts = state.scripts.filter(x => x.id !== id); touch(); }

  function addJournal(e) {
    const now = Date.now();
    const item = { id: uid(), date: new Date().toISOString().slice(0, 10), title: '', mood: 6, sleep: 6, outcome: 'no', symptoms: [], note: '', createdAt: now, updatedAt: now };
    Object.assign(item, e || {});
    state.journal.unshift(item); touch(); return item;
  }
  function removeJournal(id) { state.journal = state.journal.filter(x => x.id !== id); touch(); }

  function addPortal(p) { const item = { id: uid(), name: '', scene: 'forest', image: null, desc: '', affirmation: '', createdAt: Date.now(), updatedAt: Date.now() }; Object.assign(item, p || {}); state.portals.unshift(item); touch(); return item; }
  function updatePortal(id, patch) { const it = state.portals.find(x => x.id === id); if (it) { Object.assign(it, patch, { updatedAt: Date.now() }); touch(); } return it; }
  function removePortal(id) { state.portals = state.portals.filter(x => x.id !== id); touch(); }

  function addCharacter(c) { const item = { id: uid(), name: '', role: '', desc: '', traits: '', portrait: 'p1', image: null, createdAt: Date.now(), updatedAt: Date.now() }; Object.assign(item, c || {}); state.characters.unshift(item); touch(); return item; }
  function updateCharacter(id, patch) { const it = state.characters.find(x => x.id === id); if (it) { Object.assign(it, patch, { updatedAt: Date.now() }); touch(); } return it; }
  function removeCharacter(id) { state.characters = state.characters.filter(x => x.id !== id); touch(); }

  function addAffirmation(text, extra) { const item = Object.assign({ id: uid(), text, showInReader: true, createdAt: Date.now() }, extra || {}); state.affirmations.push(item); touch(); return item; }
  function updateAffirmation(id, patch) { const it = state.affirmations.find(x => x.id === id); if (it) { Object.assign(it, patch); touch(); } return it; }
  function removeAffirmation(id) { state.affirmations = state.affirmations.filter(x => x.id !== id); touch(); }

  function addMethod(m) { const item = Object.assign({ id: uid(), custom: true, icon: 'star', name: '', desc: '', steps: [], createdAt: Date.now(), updatedAt: Date.now() }, m || {}); state.methods.unshift(item); touch(); return item; }
  function updateMethod(id, patch) { const it = state.methods.find(x => x.id === id); if (it) { Object.assign(it, patch, { updatedAt: Date.now() }); touch(); } return it; }
  function removeMethod(id) { state.methods = state.methods.filter(x => x.id !== id); touch(); }

  function todayKey(d) { const x = d || new Date(); return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function markPractice() {
    const day = todayKey();
    state.practice.days[day] = (state.practice.days[day] || 0) + 1;
    touch();
  }
  function toggleCheck(key) {
    const day = todayKey();
    const cur = (state.practice.check[day] = state.practice.check[day] || {});
    cur[key] = !cur[key];
    touch();
    return !!cur[key];
  }
  function getChecks() { return (state.practice.check[todayKey()]) || {}; }
  function streak() {
    const days = state.practice.days;
    let n = 0; const d = new Date();
    if (!days[todayKey(d)]) d.setDate(d.getDate() - 1);
    for (;;) {
      const k = todayKey(d);
      if (days[k]) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
  }

  function exportData() {
    return { app: 'OpenShifting', schema: 2, exportedAt: Date.now(), state: JSON.parse(JSON.stringify(state)), settings: { ...state.settings, pwHash: '' } };
  }

  async function importData(obj) {
    if (!obj || obj.app !== 'OpenShifting' || !obj.state) throw new Error('Неверный формат файла');
    state = Object.assign(defaults(), obj.state, { schema: 2, updatedAt: Date.now() });
    await save();
    return state;
  }

  root.OSStore = {
    bootstrap, createState, unlock, loadPlain, isLocked, hasState, getState, getPrefs, setPref,
    save, persist, uid, touch,
    addScript, updateScript, removeScript, addJournal, removeJournal,
    addPortal, updatePortal, removePortal, addCharacter, updateCharacter, removeCharacter,
    addAffirmation, updateAffirmation, removeAffirmation,
    addMethod, updateMethod, removeMethod,
    markPractice, streak, toggleCheck, getChecks, todayKey, setPassword, exportData, importData, defaults
  };
})(this);
