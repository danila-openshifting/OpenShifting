/* OpenShifting — line art: icons, scenes, portraits. No emoji anywhere. */
(function (root) {
  'use strict';
  const ICON_ATTR = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"';
  const SCENE_ATTR = 'stroke="currentColor" fill="none" stroke-width="1.3" stroke-linecap="square" stroke-linejoin="miter"';

  const icons = {
    home: '<path d="M3 11 L12 4 L21 11"/><path d="M5 10 V20 H19 V10"/><path d="M10 20 V14 H14 V20"/>',
    script: '<rect x="5" y="3" width="14" height="18"/><path d="M9 8 H15 M9 12 H15 M9 16 H13"/>',
    journal: '<path d="M12 6 C10 4 7 4 4 5 V19 C7 18 10 18 12 20 C14 18 17 18 20 19 V5 C17 4 14 4 12 6 Z"/><path d="M12 6 V20"/>',
    methods: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11 Z"/>',
    portals: '<path d="M7 21 V10 A5 5 0 0 1 17 10 V21"/><path d="M3 21 H21"/><path d="M7 15 H17"/>',
    characters: '<circle cx="9" cy="8" r="3"/><path d="M3 20 C3 16 6 14 9 14 C12 14 15 16 15 20"/><path d="M16 5.5 A3 3 0 0 1 16 11"/><path d="M17 14.5 C19.5 15.2 21 17 21 20"/>',
    affirmations: '<path d="M4 7 H9 V12 H6 C6 14 7 16 9 17"/><path d="M15 7 H20 V12 H17 C17 14 18 16 20 17"/>',
    tools: '<circle cx="12" cy="12" r="9"/><path d="M12 7 V12 L15 14"/>',
    settings: '<path d="M4 7 H20 M4 12 H20 M4 17 H20"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>',
    plus: '<path d="M12 5 V19 M5 12 H19"/>',
    pencil: '<path d="M4 20 L4 16 L16 4 L20 8 L8 20 Z"/><path d="M14 6 L18 10"/>',
    trash: '<path d="M4 7 H20"/><path d="M9 7 V4 H15 V7"/><path d="M6 7 L7 20 H17 L18 7"/><path d="M10 11 V16 M14 11 V16"/>',
    play: '<path d="M7 4 L19 12 L7 20 Z"/>',
    pause: '<path d="M8 5 V19 M16 5 V19"/>',
    reset: '<path d="M4 12 A8 8 0 1 0 7 6"/><path d="M4 4 V8 H8"/>',
    download: '<path d="M12 4 V15"/><path d="M7 11 L12 16 L17 11"/><path d="M4 20 H20"/>',
    upload: '<path d="M12 16 V5"/><path d="M7 9 L12 4 L17 9"/><path d="M4 20 H20"/>',
    lock: '<rect x="5" y="10" width="14" height="10"/><path d="M8 10 V7 A4 4 0 0 1 16 7 V10"/><path d="M12 14 V17"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M19.1 4.9 L17 7 M7 17 L4.9 19.1"/>',
    moon: '<path d="M19 14 A8 8 0 1 1 10 5 A6.5 6.5 0 0 0 19 14 Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.5 15.5 L21 21"/>',
    star: '<path d="M12 3 L14.6 9.2 L21 9.8 L16.2 14 L17.6 20.4 L12 17 L6.4 20.4 L7.8 14 L3 9.8 L9.4 9.2 Z"/>',
    check: '<path d="M4 12 L9 17 L20 6"/>',
    x: '<path d="M5 5 L19 19 M19 5 L5 19"/>',
    back: '<path d="M19 12 H5 M11 6 L5 12 L11 18"/>',
    image: '<rect x="3" y="4" width="18" height="16"/><path d="M3 16 L8 11 L12 15 L16 10 L21 15"/><circle cx="8" cy="8" r="1.4"/>',
    eye: '<path d="M2 12 C5 6 19 6 22 12 C19 18 5 18 2 12 Z"/><circle cx="12" cy="12" r="2.5"/>',
    audio: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z"/><path d="M16 9 C17.5 10.5 17.5 13.5 16 15"/><path d="M19 6.5 C22 9 22 15 19 17.5"/>',
    video: '<rect x="3" y="6" width="12" height="12"/><path d="M15 10 L21 7 V17 L15 14 Z"/>'
  };

  function icon(name, size) {
    const s = size || 18;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" ' + ICON_ATTR + ' aria-hidden="true">' + (icons[name] || '') + '</svg>';
  }

  /* --- full-bleed line scenes (400x240) used as drawn covers --- */
  const scenes = {
    room:
      '<path d="M0 205 H400"/><path d="M30 205 V150 H180 V205"/><path d="M30 172 H180"/><rect x="40" y="150" width="46" height="16"/>' +
      '<path d="M215 205 V120"/><path d="M200 120 H230 L240 88 H190 Z"/>' +
      '<rect x="268" y="36" width="104" height="108"/><path d="M320 36 V144 M268 90 H372"/>' +
      '<path d="M268 144 H372"/><path d="M0 205 H24"/>',
    forest:
      '<path d="M0 210 H400"/>' +
      '<path d="M90 62 L120 128 H60 Z"/><path d="M90 104 L130 170 H50 Z"/><path d="M90 170 V210"/>' +
      '<path d="M215 78 L247 146 H183 Z"/><path d="M215 122 L255 188 H175 Z"/><path d="M215 188 V210"/>' +
      '<path d="M320 96 L348 160 H292 Z"/><path d="M320 138 L356 200 H284 Z"/><path d="M320 200 V210"/>' +
      '<circle cx="340" cy="48" r="24"/><path d="M60 40 H66 M62 40 H64 M120 28 H126 M122 28 H124 M170 48 H176"/>',
    city:
      '<path d="M0 210 H400"/>' +
      '<rect x="30" y="100" width="56" height="110"/><rect x="96" y="60" width="70" height="150"/>' +
      '<rect x="176" y="120" width="54" height="90"/><rect x="240" y="80" width="76" height="130"/><rect x="326" y="140" width="46" height="70"/>' +
      '<path d="M44 116 H72 M44 132 H72 M44 148 H72 M44 164 H72 M110 76 H152 M110 92 H152 M110 108 H152 M110 124 H152 M110 140 H152 M110 156 H152 M110 172 H152"/>' +
      '<path d="M190 136 H216 M190 152 H216 M190 168 H216 M254 96 H302 M254 112 H302 M254 128 H302 M254 144 H302 M254 160 H302 M254 176 H302 M254 192 H302 M340 156 H358 M340 172 H358"/>' +
      '<circle cx="356" cy="50" r="22"/>',
    sea:
      '<path d="M0 150 H400"/><circle cx="312" cy="96" r="28"/>' +
      '<path d="M150 150 V104 L196 150 Z"/><path d="M140 150 H206"/>' +
      '<path d="M30 176 q16 -8 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0"/>' +
      '<path d="M10 196 q16 -8 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0"/>' +
      '<path d="M40 70 q6 -6 12 0 M60 62 q6 -6 12 0"/><path d="M100 50 H106 M140 36 H146 M132 66 H138"/>',
    mountains:
      '<path d="M0 210 H400"/>' +
      '<path d="M10 210 L120 84 L218 210"/><path d="M138 210 L256 48 L392 210"/>' +
      '<path d="M128 98 L120 112 L110 104 M240 78 L256 96 L272 80 M248 112 L256 122 L264 112"/>' +
      '<circle cx="334" cy="64" r="22"/>' +
      '<path d="M60 60 q8 -8 16 0 q8 -8 16 0 M118 48 q6 -6 12 0 q6 -6 12 0"/>',
    space:
      '<circle cx="200" cy="120" r="54"/><ellipse cx="200" cy="120" rx="112" ry="26"/>' +
      '<path d="M200 66 V74 M200 166 V174 M146 120 H154 M246 120 H254"/>' +
      '<path d="M60 48 H72 M66 42 V54 M330 60 H342 M336 54 V66 M320 176 H332 M326 170 V182 M80 180 H90 M85 175 V185 M366 120 H372 M369 117 V123"/>'
  };
  const sceneNames = ['room', 'forest', 'city', 'sea', 'mountains', 'space'];

  function scene(name, cls) {
    return '<svg class="scene ' + (cls || '') + '" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" ' + SCENE_ATTR + ' aria-hidden="true">' + (scenes[name] || scenes.room) + '</svg>';
  }

  /* --- portraits (120x120) --- */
  const portraits = {
    p1: '<circle cx="60" cy="48" r="20"/><path d="M20 112 C20 88 40 76 60 76 C80 76 100 88 100 112"/><path d="M42 40 C48 26 72 26 78 40"/>',
    p2: '<circle cx="60" cy="48" r="20"/><path d="M20 112 C20 88 40 76 60 76 C80 76 100 88 100 112"/><path d="M40 42 C34 70 36 88 42 100"/><path d="M80 42 C86 70 84 88 78 100"/>',
    p3: '<circle cx="60" cy="48" r="20"/><path d="M20 112 C20 88 40 76 60 76 C80 76 100 88 100 112"/><path d="M40 34 H80"/><path d="M46 34 V18 H74 V34"/>',
    p4: '<path d="M38 54 L32 26 L52 42"/><path d="M82 54 L88 26 L68 42"/><circle cx="60" cy="62" r="24"/><path d="M40 112 C40 96 48 88 60 88 C72 88 80 96 80 112"/><path d="M48 60 H52 M68 60 H72"/><path d="M56 72 H60 H64"/>'
  };
  const portraitNames = ['p1', 'p2', 'p3', 'p4'];

  function portrait(name, cls) {
    return '<svg class="portrait ' + (cls || '') + '" viewBox="0 0 120 120" ' + SCENE_ATTR + ' aria-hidden="true">' + (portraits[name] || portraits.p1) + '</svg>';
  }

  function sceneLabel(key, t) {
    return t('scene_' + key);
  }

  root.OSArt = { icon, scene, portrait, sceneNames, portraitNames, sceneLabel };
})(this);
