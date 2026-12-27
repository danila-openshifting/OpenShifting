/* OpenShifting — local vault crypto (PBKDF2-SHA256 + AES-256-GCM), works in Electron renderer and Android WebView */
(function (root) {
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const subtle = (root.crypto && root.crypto.subtle) ? root.crypto.subtle : null;

  function b64(buf) { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function rnd(n) { const a = new Uint8Array(n); root.crypto.getRandomValues(a); return a; }

  async function derive(password, saltB64, iterations = 210000) {
    const salt = typeof saltB64 === 'string' ? unb64(saltB64) : saltB64;
    const base = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  async function encryptJson(obj, password) {
    if (!subtle) throw new Error('WebCrypto unavailable');
    const salt = rnd(16), iv = rnd(12);
    const key = await derive(password, salt);
    const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    return { v: 1, kdf: 'PBKDF2-SHA256', iter: 210000, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
  }

  async function decryptJson(vault, password) {
    if (!subtle) throw new Error('WebCrypto unavailable');
    if (!vault || vault.v !== 1) throw new Error('Bad vault');
    const key = await derive(password, vault.salt, vault.iter || 210000);
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(vault.iv) }, key, unb64(vault.ct));
    return JSON.parse(dec.decode(pt));
  }

  /* simple sync hash for local login check (never used as encryption) */
  async function sha256Hex(text) {
    if (!subtle) return 'plain:' + text;
    const d = await subtle.digest('SHA-256', enc.encode(text));
    return Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('');
  }

  root.OSCrypto = { encryptJson, decryptJson, sha256Hex, b64, unb64, rnd };
})(this);
