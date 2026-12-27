/* Merge two OpenShifting states (used by the sync server) */
function keyed(arr) { const m = {}; (arr || []).forEach(x => { if (x && x.id) m[x.id] = x; }); return m; }
function mergeArr(ka, kb) {
  const ma = keyed(ka), mb = keyed(kb), out = [];
  new Set([...Object.keys(ma), ...Object.keys(mb)]).forEach(id => {
    const x = ma[id], y = mb[id];
    if (!x) out.push(y); else if (!y) out.push(x);
    else out.push(((y.updatedAt || y.createdAt || 0) > (x.updatedAt || x.createdAt || 0)) ? y : x);
  });
  return out;
}
function mergeStates(a, b) {
  a = a || {}; b = b || {};
  const out = JSON.parse(JSON.stringify(a));
  out.scripts = mergeArr(a.scripts, b.scripts);
  out.journal = mergeArr(a.journal, b.journal);
  out.portals = mergeArr(a.portals, b.portals);
  out.characters = mergeArr(a.characters, b.characters);
  out.affirmations = mergeArr(a.affirmations, b.affirmations);
  out.practice = out.practice || {};
  out.practice.days = Object.assign({}, out.practice.days || {});
  Object.keys((b.practice && b.practice.days) || {}).forEach(d => {
    out.practice.days[d] = Math.max(out.practice.days[d] || 0, (b.practice.days[d]) || 0);
  });
  if ((b.updatedAt || 0) > (a.updatedAt || 0)) {
    out.profile = b.profile || out.profile;
    if (b.practice) {
      out.practice.cr = b.practice.cr != null ? b.practice.cr : out.practice.cr;
      out.practice.crNote = b.practice.crNote != null ? b.practice.crNote : out.practice.crNote;
      if (b.practice.clone) out.practice.clone = b.practice.clone;
    }
  }
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}
module.exports = { mergeStates };
