// Verden — retro 3D-visning av agentene (lav-poly, flat-shaded = retro, men mykt tegnet).
// Agentene sover i hvilehuset, går til stasjonen sin når de jobber, og løper til
// Trym-skranken når de trenger deg (Generative Agents-inspirert).
// Prosjekthusene ligger i en inngjerdet gård med port («PROSJEKTER»).
import * as THREE from 'three';

// Arbeidsstasjoner (ikke prosjekter — de ligger i gården og lages dynamisk).
const STATIONS = {
  skranke:   { x: 0,   z: 0,  label: 'TRYM',       color: 0x5be3c4 },
  terminal:  { x: 3.5, z: -2, label: 'TERMINALER', color: 0x9ca3af },
  verksted:  { x: 6,   z: -4, label: 'VERKSTED',   color: 0xf59e0b },
  studio:    { x: 9,   z: -1, label: 'STUDIO',     color: 0xa855f7 },
  tegnebord: { x: 8,   z: 3,  label: 'TEGNEBORD',  color: 0x00d9a3 },
  smie:      { x: 6,   z: 6,  label: 'SMIE',       color: 0xfb923c },
  post:      { x: 2,   z: 8,  label: 'POST',       color: 0x60a5fa },
  bibliotek: { x: -2,  z: 8,  label: 'BIBLIOTEK',  color: 0xe8c37a },
  hvile:     { x: -1,  z: 4,  label: 'HVILEHUS',   color: 0x7c7a78 }
};

// Prosjektgården: inngjerdet område til venstre, med port mot midten.
const YARD = { minX: -13.5, maxX: -4.5, minZ: -7, maxZ: 3, gateZ: -2, gateW: 2.4 };

const mat = (color, emissive = 0) => new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: emissive ? color : 0x000000, emissiveIntensity: emissive });
const box = (w, h, d, color, emissive) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, emissive));
const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);

function prop(kind, color) {
  const g = new THREE.Group();
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
  switch (kind) {
    case 'skranke':
      add(box(2.4, 0.9, 0.8, 0x3a3735), 0, 0.45, 0);
      add(box(2.5, 0.08, 0.9, color, 0.4), 0, 0.92, 0);
      add(box(0.6, 0.4, 0.05, 0x111111), 0, 1.2, -0.2);
      add(box(0.52, 0.32, 0.02, color, 0.9), 0, 1.2, -0.17);
      break;
    case 'verksted':
      add(box(2, 0.8, 0.9, 0x5a4636), 0, 0.4, 0);
      add(box(0.6, 0.35, 0.4, color), -0.5, 0.98, 0);
      add(box(0.15, 0.5, 0.15, 0x9ca3af), 0.5, 1.05, 0.1);
      break;
    case 'studio':
      add(box(0.08, 1.4, 0.08, 0x444444), -0.3, 0.7, 0).rotation.z = 0.2;
      add(box(0.08, 1.4, 0.08, 0x444444), 0.3, 0.7, 0).rotation.z = -0.2;
      add(box(0.7, 0.45, 0.45, 0x222222), 0, 1.45, 0);
      add(box(0.25, 0.25, 0.3, color, 0.6), 0, 1.45, 0.35);
      add(box(1.6, 1.2, 0.05, 0xf6f4f2), 1.4, 0.9, -0.6);
      break;
    case 'tegnebord': {
      add(box(0.1, 0.9, 0.1, 0x555555), 0, 0.45, 0);
      const top = add(box(1.6, 0.06, 1.1, 0xe7e2da), 0, 0.95, 0);
      top.rotation.x = -0.35;
      add(box(0.9, 0.02, 0.5, color, 0.7), 0, 1.0, 0.02).rotation.x = -0.35;
      break;
    }
    case 'post':
      add(box(0.12, 1, 0.12, 0x333333), 0, 0.5, 0);
      add(box(0.6, 0.45, 0.8, color), 0, 1.2, 0);
      add(box(0.06, 0.3, 0.06, 0xef4444), 0.33, 1.4, 0.2);
      break;
    case 'bibliotek':
      add(box(2, 2, 0.5, 0x4a3828), 0, 1, -0.2);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
        const c = [0xe8c37a, 0xec4878, 0x60a5fa, 0x00d9a3, 0xa855f7][(i + r) % 5];
        add(box(0.18, 0.45, 0.35, c), -0.8 + i * 0.26, 0.35 + r * 0.62, -0.05);
      }
      break;
    case 'smie':
      add(box(0.9, 0.5, 0.5, 0x3d3d3d), 0, 0.25, 0);
      add(box(1.1, 0.25, 0.45, 0x555555), 0, 0.62, 0);
      add(box(0.7, 0.5, 0.7, 0x2a2a2a), 1.2, 0.25, 0);
      add(box(0.5, 0.2, 0.5, color, 1.2), 1.2, 0.55, 0);
      break;
    case 'terminal':
      for (let i = 0; i < 3; i++) {
        add(box(1, 0.7, 0.6, 0x2f2d2b), -1.2 + i * 1.2, 0.35, 0);
        add(box(0.7, 0.5, 0.06, 0x111111), -1.2 + i * 1.2, 1.0, -0.15);
        add(box(0.62, 0.42, 0.02, 0x5be3c4, 0.8), -1.2 + i * 1.2, 1.0, -0.11);
      }
      break;
    case 'hvile':
      for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
        const x = -1.6 + i * 0.8, z = r * 1.7;
        add(box(0.7, 0.3, 1.5, 0x3b3633), x, 0.15, z);
        add(box(0.6, 0.1, 1.0, 0x6b5f8a), x, 0.33, z + 0.2);
        add(box(0.4, 0.12, 0.3, 0xe7e2da), x, 0.36, z - 0.5);
      }
      break;
    case 'house': {
      // Et prosjekthus — tonet i prosjektets farge.
      const dark = new THREE.Color(color).multiplyScalar(0.3).getHex();
      add(box(2.2, 1.9, 1.9, dark), 0, 0.95, -0.3);
      const roof = add(new THREE.Mesh(new THREE.ConeGeometry(1.8, 1, 4), mat(new THREE.Color(color).multiplyScalar(0.45).getHex())), 0, 2.4, -0.3);
      roof.rotation.y = Math.PI / 4;
      add(box(1.5, 0.35, 0.05, color, 1), 0, 1.35, 0.67);     // lysende skilt
      add(box(0.55, 0.95, 0.05, 0x120a16), 0, 0.5, 0.67);     // dør
      break;
    }
  }
  return g;
}

function makeAgent(color) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const c = new THREE.Color(color);
  const torso = box(0.46, 0.55, 0.32, c.getHex()); torso.position.y = 0.72; body.add(torso);
  const head = box(0.42, 0.4, 0.4, 0xe9c9a8); head.position.y = 1.2; body.add(head);
  const hair = box(0.44, 0.12, 0.42, c.clone().multiplyScalar(0.55).getHex()); hair.position.y = 1.43; body.add(hair);
  for (const x of [-0.09, 0.09]) { const eye = box(0.06, 0.07, 0.02, 0x111111); eye.position.set(x, 1.22, 0.205); body.add(eye); }
  const legs = [-0.12, 0.12].map((x) => { const l = box(0.16, 0.45, 0.18, 0x2a2928); l.geometry.translate(0, -0.22, 0); l.position.set(x, 0.45, 0); body.add(l); return l; });
  const arms = [-0.3, 0.3].map((x) => { const a = box(0.12, 0.45, 0.14, c.getHex()); a.geometry.translate(0, -0.2, 0); a.position.set(x, 0.95, 0); body.add(a); return a; });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 20), new THREE.MeshBasicMaterial({ color: 0x5be3c4, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; g.add(ring);
  return { group: g, body, legs, arms, ring, torso };
}

export function createWorld(container, { onSelect } = {}) {
  // Full oppløsning + antialiasing = myke kanter, ingen pikselkryp når kameraet snur.
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15130f);
  scene.fog = new THREE.Fog(0x15130f, 42, 80);

  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
  const view = { yaw: Math.PI / 4, pitch: 0.95, zoom: 1.15, target: new THREE.Vector3(-1, 0, 0), goal: new THREE.Vector3(-1, 0, 0) };

  // Mye lysere enn før — det var nesten svart.
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x3a322a, 2.0));
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const sun = new THREE.DirectionalLight(0xffe9c8, 2.2);
  sun.position.set(10, 20, 8); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0.8);
  fill.position.set(-10, 8, -6); scene.add(fill);

  // Bakken
  const tc = document.createElement('canvas'); tc.width = tc.height = 24;
  const tx = tc.getContext('2d');
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    tx.fillStyle = (x + y) % 2 ? '#413a33' : '#4a423a';
    if (Math.random() < 0.06) tx.fillStyle = '#554b41';
    tx.fillRect(x, y, 1, 1);
  }
  const groundTex = new THREE.CanvasTexture(tc);
  groundTex.magFilter = THREE.NearestFilter; groundTex.minFilter = THREE.LinearMipmapLinearFilter;
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(2, 2);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(34, 0.4, 34), [mat(0x1a1817), mat(0x1a1817), new THREE.MeshLambertMaterial({ map: groundTex }), mat(0x1a1817), mat(0x1a1817), mat(0x1a1817)]);
  ground.position.set(-2, -0.2, 0); scene.add(ground);

  // Arbeidsstasjonene
  for (const [id, s] of Object.entries(STATIONS)) {
    const deep = id === 'hvile' ? 4.6 : 3.2; const dz = id === 'hvile' ? 0.8 : 0;
    const wide = id === 'hvile' ? 4.0 : 3.2;
    const pad = box(wide, 0.06, deep, 0x2c2927); pad.position.set(s.x, 0.03, s.z + dz); scene.add(pad);
    const edge = box(wide + 0.1, 0.04, deep + 0.1, s.color, 0.25); edge.position.set(s.x, 0.01, s.z + dz); scene.add(edge);
    const p = prop(id, s.color); p.position.set(s.x, 0.06, s.z - 0.6); scene.add(p);
    s.labelAt = new THREE.Vector3(s.x, id === 'hvile' ? 2.2 : 2.6, id === 'hvile' ? s.z - 1.6 : s.z);
  }

  // ---------- Prosjektgård med gjerde og port ----------
  const fenceWood = 0x4a382a, fenceCap = 0x6b5440;
  function fenceSeg(x1, z1, x2, z2) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const w = Math.max(Math.abs(x2 - x1), 0.14), d = Math.max(Math.abs(z2 - z1), 0.14);
    const body = box(w, 0.8, d, fenceWood); body.position.set(cx, 0.4, cz); scene.add(body);
    const cap = box(w + 0.05, 0.1, d + 0.05, fenceCap); cap.position.set(cx, 0.86, cz); scene.add(cap);
  }
  function postAt(x, z, h = 1.2) { const p = box(0.22, h, 0.22, fenceCap); p.position.set(x, h / 2, z); scene.add(p); }
  const { minX, maxX, minZ, maxZ, gateZ, gateW } = YARD;
  fenceSeg(minX, minZ, maxX, minZ);            // topp
  fenceSeg(minX, maxZ, maxX, maxZ);            // bunn
  fenceSeg(minX, minZ, minX, maxZ);            // venstre
  fenceSeg(maxX, minZ, maxX, gateZ - gateW / 2); // høyre over porten
  fenceSeg(maxX, gateZ + gateW / 2, maxX, maxZ); // høyre under porten
  for (const [px, pz] of [[minX, minZ], [maxX, minZ], [minX, maxZ], [maxX, maxZ]]) postAt(px, pz, 1.3);
  // Portstolper + bjelke over porten
  postAt(maxX, gateZ - gateW / 2, 1.8); postAt(maxX, gateZ + gateW / 2, 1.8);
  const beam = box(0.24, 0.22, gateW + 0.5, fenceCap); beam.position.set(maxX, 1.75, gateZ); scene.add(beam);

  // ---------- HTML-etiketter over scenen ----------
  const overlay = document.createElement('div');
  overlay.className = 'world-labels';
  container.appendChild(overlay);
  const tags = []; // { el, pos: () => Vector3 }
  function addLabel(cls, text, color, posFn) {
    const el = document.createElement('div');
    el.className = cls; el.textContent = text; if (color) el.style.color = color;
    overlay.appendChild(el);
    const ref = { el, pos: posFn };
    tags.push(ref);
    return ref;
  }
  for (const s of Object.values(STATIONS)) addLabel('st-label', s.label, hex(s.color), () => s.labelAt);
  // «PROSJEKTER» over porten
  addLabel('st-label gate-label', 'PROSJEKTER', '#cbb5ff', () => new THREE.Vector3(maxX, 2.5, gateZ));

  // ---------- Prosjekthus (dynamisk) ----------
  const projects = new Map(); // id → { group, label, pos, color }
  function projectPos(id) { return projects.get(id)?.pos; }
  function setProjects(list = []) {
    const ids = new Set(list.map((p) => p.id));
    for (const [id, pr] of projects) if (!ids.has(id)) {
      scene.remove(pr.group); pr.pad.remove?.(); pr.label.el.remove();
      const i = tags.indexOf(pr.label); if (i >= 0) tags.splice(i, 1);
      projects.delete(id);
    }
    list.forEach((p, i) => {
      const col = Math.floor(i / 3), row = i % 3;
      const x = -8 - col * 3.4, z = -5 + row * 3.4;
      const color = new THREE.Color(p.color || '#7c6cf0').getHex();
      let pr = projects.get(p.id);
      if (!pr) {
        const group = new THREE.Group();
        const pad = box(3.0, 0.06, 3.0, 0x2c2927); pad.position.set(0, 0.03, 0); group.add(pad);
        const edge = box(3.1, 0.04, 3.1, color, 0.25); edge.position.set(0, 0.01, 0); group.add(edge);
        const house = prop('house', color); house.position.set(0, 0.06, -0.3); group.add(house);
        scene.add(group);
        const label = addLabel('st-label proj-label', (p.name || p.id).toUpperCase(), hex(color), () => new THREE.Vector3(x, 3.4, z));
        pr = { group, label, pos: { x, z, color }, color };
        projects.set(p.id, pr);
      }
      pr.group.position.set(x, 0, z);
      pr.pos.x = x; pr.pos.z = z;
      pr.label.el.textContent = (p.name || p.id).toUpperCase();
      pr.label.pos = () => new THREE.Vector3(x, 3.4, z);
    });
  }

  // Posisjon for en stasjon ELLER et prosjekt (agenter kan tilhøre begge).
  function stationPos(key) {
    if (STATIONS[key]) return STATIONS[key];
    const p = projectPos(key);
    if (p) return p;
    return STATIONS.verksted;
  }

  // ---------- Agenter ----------
  const agents = new Map();
  const sparks = [];

  function slot(e, idx) {
    if (e.status === 'idle') {
      const s = STATIONS.hvile; const i = idx % 5; const row = Math.floor(idx / 5) % 2;
      return { x: s.x - 1.6 + i * 0.8, z: s.z + 0.1 + row * 1.7, lie: true };
    }
    if (e.status === 'needs_human') {
      const s = STATIONS.skranke;
      return { x: s.x - 1 + (idx % 4) * 0.7, z: s.z + 1.0 };
    }
    const s = stationPos(e.station);
    return { x: s.x - 0.6 + (idx % 3) * 0.6, z: s.z + 0.9 + Math.floor(idx / 3) * 0.6 };
  }

  function setTag(a, e) {
    a.tag.dataset.status = e.status;
    a.tagName.textContent = e.name;
    a.tagName.style.color = e.color;
    const icon = { needs_human: '!', error: '×', idle: 'z' }[e.status] || '';
    a.tagIcon.textContent = icon;
    const bub = e.status === 'working' ? (e.activity || 'jobber …') : e.status === 'needs_human' ? e.name + ' trenger deg!' : e.status === 'error' ? 'Noe gikk galt' : '';
    a.tagBubble.textContent = bub.length > 40 ? bub.slice(0, 39) + '…' : bub;
    a.tagBubble.hidden = !bub;
    a.tagName.hidden = e.status === 'needs_human';
  }

  function update(list) {
    const ids = new Set(list.map((e) => e.id));
    for (const [id, a] of agents) if (!ids.has(id)) { scene.remove(a.group); a.tag.remove(); tags.splice(tags.indexOf(a.tagRef), 1); agents.delete(id); }
    const counters = {};
    for (const e of list) {
      let a = agents.get(e.id);
      if (!a) {
        const m = makeAgent(e.color);
        const home = STATIONS.hvile;
        a = { ...m, pos: new THREE.Vector3(home.x + (Math.random() - 0.5) * 2, 0.06, home.z + 1.5) };
        a.group.userData.id = e.id;
        a.group.traverse((o) => { o.userData.id = e.id; });
        scene.add(a.group);
        a.tag = document.createElement('div');
        a.tag.className = 'ag-tag';
        a.tag.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="bub"></span>';
        [a.tagIcon, a.tagName, a.tagBubble] = a.tag.children;
        overlay.appendChild(a.tag);
        const self = a;
        // Fast høyde: skiltet henger stille over figuren (ingen hopp/risting).
        a.tagRef = { el: a.tag, pos: () => new THREE.Vector3(self.pos.x, self.lying ? 1.3 : 1.9, self.pos.z) };
        tags.push(a.tagRef);
        agents.set(e.id, a);
      }
      const key = e.status === 'idle' ? 'hvile' : e.status === 'needs_human' ? 'skranke' : e.station;
      counters[key] = (counters[key] || 0);
      a.target = slot(e, counters[key]++);
      a.data = e;
      setTag(a, e);
    }
  }

  let selectedId = null;
  function focus(id) {
    selectedId = id;
    const a = agents.get(id);
    if (a) view.goal.set(a.pos.x, 0, a.pos.z);
  }

  // ---------- Kamera ----------
  function placeCamera() {
    const d = 60;
    // Snap når vi er framme, ellers lerp-er kameraet i det uendelige og etikettene
    // skjelver (sub-pixel → Math.round snapper fram og tilbake = «lagger»).
    if (view.target.distanceToSquared(view.goal) < 1e-5) view.target.copy(view.goal);
    else view.target.lerp(view.goal, 0.08);
    const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    camera.position.set(
      view.target.x + Math.cos(view.yaw) * cp * d,
      view.target.y + sp * d,
      view.target.z + Math.sin(view.yaw) * cp * d
    );
    camera.lookAt(view.target);
  }

  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    const size = 14 / view.zoom; const asp = w / h;
    camera.left = -size * asp; camera.right = size * asp; camera.top = size; camera.bottom = -size;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // ---------- Input: orbit, tilt, zoom, pan ----------
  let drag = null;
  const el = renderer.domElement;
  el.style.touchAction = 'none';
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch,
      gx: view.goal.x, gz: view.goal.z, moved: false,
      pan: e.button === 2 || e.button === 1 || e.shiftKey };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    if (drag.pan) {
      // Flytt det kameraet ser på, i bakkeplanet.
      const k = (14 / view.zoom) / (container.clientHeight || 1) * 2;
      const rx = Math.sin(view.yaw), rz = -Math.cos(view.yaw);   // skjerm-høyre
      const fx = -Math.cos(view.yaw), fz = -Math.sin(view.yaw);  // skjerm-opp (bakke)
      const nx = drag.gx - (dx * rx + dy * fx) * k;
      const nz = drag.gz - (dx * rz + dy * fz) * k;
      view.goal.set(Math.max(-16, Math.min(12, nx)), 0, Math.max(-12, Math.min(12, nz)));
    } else {
      view.yaw = drag.yaw + dx * 0.008;
      view.pitch = Math.max(0.35, Math.min(1.52, drag.pitch + dy * 0.006)); // tilt: nesten ovenfra → lavt
    }
  });
  el.addEventListener('pointerup', (e) => {
    const d = drag; drag = null;
    if (!d || d.moved) return;
    const r = el.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([...agents.values()].map((a) => a.group), true).find((h) => h.object.userData.id);
    if (hit) { focus(hit.object.userData.id); onSelect?.(hit.object.userData.id); }
  });
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    view.zoom = Math.min(3.2, Math.max(0.45, view.zoom * (e.deltaY > 0 ? 0.9 : 1.1)));
    resize();
  }, { passive: false });

  // ---------- Animasjon ----------
  const clock = new THREE.Clock();
  function tick() {
    if (!container.offsetParent || document.hidden) { clock.getDelta(); requestAnimationFrame(tick); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    for (const a of agents.values()) {
      if (!a.target) continue;
      const dx = a.target.x - a.pos.x, dz = a.target.z - a.pos.z;
      const dist = Math.hypot(dx, dz);
      const speed = a.data.status === 'needs_human' ? 3.4 : 2.2;
      const moving = dist > 0.05;
      if (moving) {
        const step = Math.min(dist, speed * dt);
        a.pos.x += (dx / dist) * step; a.pos.z += (dz / dist) * step;
        a.group.rotation.y = Math.atan2(dx, dz);
      }
      const lying = !moving && a.target.lie;
      if (lying) a.group.rotation.y = 0;
      a.body.rotation.x += ((lying ? -Math.PI / 2 : 0) - a.body.rotation.x) * 0.12;
      let y = 0.06;
      const swing = moving ? Math.sin(t * 12) * 0.6 : 0;
      a.legs[0].rotation.x = swing; a.legs[1].rotation.x = -swing;
      a.arms[0].rotation.x = -swing; a.arms[1].rotation.x = swing;
      if (!moving && a.data.status === 'working') {
        y += Math.abs(Math.sin(t * 7 + a.pos.x)) * 0.06;
        a.arms[1].rotation.x = -1.2 + Math.sin(t * 14) * 0.5;
        const s = stationPos(a.data.station);
        a.group.rotation.y = Math.atan2(s.x - a.pos.x, s.z - 0.6 - a.pos.z);
        if (Math.random() < dt * 5) spark(a.pos, s.color || 0xffffff);
      }
      if (!moving && a.data.status === 'needs_human') {
        y += Math.max(0, Math.sin(t * 5)) * 0.3;
        a.group.rotation.y = Math.PI;
      }
      if (lying) y = 0.5;
      a.group.position.set(a.pos.x, y, a.pos.z);
      a.torso.material.emissive.setHex(a.data.status === 'error' && Math.sin(t * 6) > 0 ? 0x550000 : 0x000000);
      a.lying = lying;
      a.tag.classList.toggle('lying', lying);
      a.tag.classList.toggle('sel', a.group.userData.id === selectedId);
      a.ring.visible = a.group.userData.id === selectedId;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt; p.mesh.position.addScaledVector(p.v, dt); p.v.y -= 4 * dt;
      if (p.life <= 0) { scene.remove(p.mesh); sparks.splice(i, 1); }
    }
    placeCamera();
    renderer.render(scene, camera);
    const w = container.clientWidth, h = container.clientHeight, v = new THREE.Vector3();
    for (const tg of tags) {
      v.copy(tg.pos()).project(camera);
      const vis = v.z < 1;
      tg.el.style.display = vis ? '' : 'none';
      if (vis) tg.el.style.transform = `translate(${Math.round(((v.x + 1) / 2) * w)}px, ${Math.round(((1 - v.y) / 2) * h)}px) translate(-50%, -100%)`;
    }
    requestAnimationFrame(tick);
  }

  function spark(pos, color) {
    if (sparks.length > 60) return;
    const m = box(0.08, 0.08, 0.08, color, 1);
    m.position.set(pos.x + (Math.random() - 0.5) * 0.6, 1.1, pos.z - 0.4);
    scene.add(m);
    sparks.push({ mesh: m, life: 0.7, v: new THREE.Vector3((Math.random() - 0.5) * 1.5, 2 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5) });
  }

  tick();
  return { update, focus, setProjects };
}
