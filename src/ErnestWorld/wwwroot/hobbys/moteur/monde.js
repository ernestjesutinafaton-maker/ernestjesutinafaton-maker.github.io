/* =========================================================================
   Le roi infini · le monde 3D : l'échiquier noir et blanc suspendu au-dessus de l'abîme,
   la caméra à hauteur de personnage (derrière le roi, comme dans un jeu d'aventure),
   les lumières, le halo (bloom), et la mise en scène de chaque tour de jeu.
   ========================================================================= */
import * as THREE from "../../lib/three/three.module.js";
import { createFigure, clothClock, ATTACK } from "./sprites.js";
import { Effects } from "./effets.js";
import { inkCell, BEND } from "./encre.js";

const PAPER = "#e6e6ea";                          // la couleur de l'horizon (le brouillard s'y fond)
import { W, key, dangerMap, kingStatus } from "./regles.js";

const wx = (x) => x - 3.5;
const wz = (y) => -y;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class World {
  constructor(canvas, { quality = "high" } = {}) {
    this.canvas = canvas;
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.ratio = Math.min(window.devicePixelRatio || 1, quality === "high" ? 1 : 0.8);   // baisse toute seule si la machine peine
    this.renderer.setPixelRatio(this.ratio);
    this.slow = { time: 0, frames: 0, last: 0 };
    this.renderer.toneMapping = THREE.NoToneMapping;      // les dessins gardent leurs vraies couleurs
    this.renderer.shadowMap.enabled = false;        // trop lourd pour les petites cartes graphiques : les ombres rondes suffisent
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = this.#skyTexture();
    this.scene.fog = new THREE.FogExp2(PAPER, 0.016);
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 120);

    this.clock = 0;
    this.timers = [];
    this.figs = new Map();           // id de pièce -> personnage
    this.rows = new Map();           // rangée -> [tuiles]
    this.falling = [];
    this.king = null;
    this.state = null;
    this.mode = "menu";              // « menu » (la caméra tourne) ou « jeu » (derrière le roi)
    this.shake = 0;
    this.deadCam = 0;
    this.hooks = {};

    this.#lights();
    this.#environment();
    this.#void();
    this.#markers();
    this.#darkness();
    this.threat = new Set();         // les pièces qui mettent le roi en échec
    this.fx = new Effects(this.scene);

    // Matières « cartoon » : 3 paliers de lumière (comme un dessin animé), couleurs vives
    const bands = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    bands.minFilter = bands.magFilter = THREE.NearestFilter; bands.needsUpdate = true;
    this.bands = bands;
    this.tileMat = [
      new THREE.MeshToonMaterial({ color: "#f6f6f4", gradientMap: bands }),
      new THREE.MeshToonMaterial({ color: "#33333a", gradientMap: bands }),
    ];
    this.tileGeo = new THREE.BoxGeometry(0.985, 0.34, 0.985);
    this.edgeGeo = new THREE.EdgesGeometry(this.tileGeo);
    this.edgeMat = new THREE.LineBasicMaterial({ color: "#08080a" });
    this.ovGeo = new THREE.PlaneGeometry(0.9, 0.9);
    this.ray = new THREE.Raycaster();
    this.ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.resize();
    addEventListener("resize", () => this.resize());
  }

  /* ---------------------------------------------------------- décor */

  // Un ciel dégradé en noir et blanc (gris en haut, blanc à l'horizon)
  #skyTexture() {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#8e8e96"); gr.addColorStop(0.55, "#d4d4da"); gr.addColorStop(0.8, "#e6e6ea"); gr.addColorStop(1, "#ffffff");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  #lights() {
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#8c8c92", 1.15));
    const moon = this.moon = new THREE.DirectionalLight("#ffffff", 2.3);
    moon.position.set(-5, 9, 6);
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    const c = moon.shadow.camera;
    c.left = -9; c.right = 9; c.top = 11; c.bottom = -9; c.near = 1; c.far = 40;
    moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; moon.shadow.radius = 4;
    this.scene.add(moon, moon.target);
    this.kingLight = new THREE.PointLight("#ffffff", 1.6, 8, 2);
    this.scene.add(this.kingLight);
    // Un contre-jour froid venant de l'avant, pour dessiner les silhouettes ennemies
    this.rim = new THREE.DirectionalLight("#ffffff", 0.0);
    this.rim.position.set(2, 3, -8);
    this.scene.add(this.rim, this.rim.target);
  }

  #environment() {
    // Un ciel fabriqué à la main, juste pour les reflets des armures
    const pm = new THREE.PMREMGenerator(this.renderer);
    const env = new THREE.Scene();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = mix(vec3(0.02,0.02,0.035), vec3(0.32,0.36,0.5), smoothstep(-0.3, 1.0, h)); gl_FragColor = vec4(c,1.0); }",
    }));
    env.add(dome);
    for (const [x, y, z, w, h, col, i] of [[-8, 6, 4, 8, 4, "#ffffff", 4], [9, 4, -6, 5, 5, "#9fb4ff", 2.5], [0, 10, 0, 10, 10, "#dfe6ff", 1.2], [0, 2, -14, 12, 3, "#ffd9a8", 1.6]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    this.scene.environment = pm.fromScene(env, 0.04).texture;
    this.scene.environmentIntensity = 0.5;
    pm.dispose();
  }

  #void() {
    // Des éclats d'échiquier qui flottent dans l'abîme, et une lune pâle à l'horizon
    const n = 260;
    const geo = new THREE.BoxGeometry(1, 0.2, 1);
    this.shards = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.05 }), n);
    this.shardData = [];
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const d = { x: (Math.random() - 0.5) * 60, y: -2 - Math.random() * 14, z: -Math.random() * 80 + 20, s: 0.3 + Math.random() * 1.6, rx: Math.random() * 6, ry: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 };
      if (Math.abs(d.x) < 5.5 && d.y > -3.5) d.y -= 4;
      this.shardData.push(d);
      this.shards.setColorAt(i, col.set(["#ffffff", "#c4c4ca", "#8a8a92", "#4a4a52", "#1c1c20"][Math.floor(Math.random() * 5)]));
    }
    this.shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.shards);
    // Le halo de la lune
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(235,240,255,0.95)"); gr.addColorStop(0.2, "rgba(190,205,255,0.35)"); gr.addColorStop(1, "rgba(120,140,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    this.moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.0, 1.0, 1.1) }));
    this.moonSprite.scale.set(20, 20, 1); this.moonSprite.visible = false;
    this.scene.add(this.moonSprite);
  }

  // Les ténèbres : une nappe noire au bord flou, qui avance derrière le roi
  #darkness() {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.12, "rgba(0,0,0,0.92)"); gr.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const geo = new THREE.PlaneGeometry(40, 20, 40, 40);        // découpée pour suivre la courbure
    geo.rotateX(-Math.PI / 2);
    this.darkMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
    this.darkMesh.renderOrder = 1;
    this.darkMesh.position.y = 0.06;
    this.scene.add(this.darkMesh);
    this.puffAt = 0;
  }

  #markers() {
    // Les cases où le roi peut aller : un anneau blanc ; une capture possible : un anneau orange qui bat
    this.markers = [];
    const ring = new THREE.RingGeometry(0.26, 0.34, 40);
    const dot = new THREE.CircleGeometry(0.12, 24);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const a = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: "#16161b", transparent: true, depthWrite: false }));
      const b = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: "#16161b", transparent: true, opacity: 0.8, depthWrite: false }));
      a.rotation.x = b.rotation.x = -Math.PI / 2;
      g.add(a, b); g.visible = false; g.position.y = 0.04;
      this.scene.add(g); this.markers.push({ g, a, b });
    }
  }

  /* ---------------------------------------------------------- l'échiquier */

  #makeTile(x, y) {
    const mesh = new THREE.Mesh(this.tileGeo, this.tileMat[(x + y) % 2 === 0 ? 1 : 0]);
    mesh.position.set(wx(x), -0.17, wz(y));
    mesh.receiveShadow = true;
    mesh.add(new THREE.LineSegments(this.edgeGeo, this.edgeMat));               // le trait d'encre autour de la case
    const ov = new THREE.Mesh(this.ovGeo, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false }));
    ov.rotation.x = -Math.PI / 2; ov.position.set(wx(x), 0.012, wz(y)); ov.visible = false;
    this.scene.add(mesh, ov);
    return { mesh, ov, x, y, vy: 0, fall: false, drop: 0 };
  }

  #syncTiles(state) {
    for (let y = state.floor; y < state.genY + 3; y++) {
      if (this.rows.has(y)) continue;
      const row = [];
      for (let x = 0; x < W; x++) {
        const t = this.#makeTile(x, y);
        t.mesh.position.y = -0.17 - 3; t.drop = 3;               // la case monte du vide en arrivant
        row.push(t);
      }
      this.rows.set(y, row);
    }
    for (const [y, row] of this.rows) {
      if (y >= state.floor) continue;
      for (const t of row) { t.fall = true; t.vy = 0; t.spin = (Math.random() - 0.5) * 2; this.fx.dust(t.mesh.position); this.falling.push(t); }
      this.rows.delete(y);
    }
  }

  /* ---------------------------------------------------------- les personnages */

  #addFigure(piece) {
    const fig = createFigure(piece.t, { seed: piece.id });
    fig.group.traverse((o) => { if (o.isLight) o.visible = false; });        // pas de lumières en plus : le halo suffit
    fig.group.position.set(wx(piece.x), 0, wz(piece.y));
    fig.piece = piece;
    fig.id = piece.id;
    this.scene.add(fig.group);
    this.figs.set(piece.id, fig);
    return fig;
  }

  // Les matières « lumineuses » (yeux, orbes, lentilles) sont rendues plus vives pour que le halo les attrape
  #boost(root) {
    root.traverse((o) => {
      if (o.isMesh && o.material && o.material.isMeshBasicMaterial && !o.material.userData.boosted) {
        o.material = o.material.clone(); o.material.userData.boosted = true; o.material.color.multiplyScalar(2.6);
      }
    });
  }

  #addKing(state) {
    this.king = createFigure("K", { king: true, seed: 3 });
    this.king.group.traverse((o) => { if (o.isLight) o.visible = false; });
    this.king.group.position.set(wx(state.king.x), 0, wz(state.king.y));
    this.king.look(Math.PI);
    this.king.yaw = Math.PI;
    this.scene.add(this.king.group);
  }

  #syncPieces(state) {
    const ids = new Set();
    for (const p of state.pieces.values()) { ids.add(p.id); if (!this.figs.has(p.id)) this.#addFigure(p); }
    for (const [id, fig] of [...this.figs]) if (!ids.has(id)) this.#remove(fig, true);
  }

  #remove(fig, fell = false) {
    this.figs.delete(fig.id);
    if (fell) { fig.fallV = 0; fig.fallSpin = (Math.random() - 0.5) * 1.5; this.falling.push({ fig }); }
    else { this.#dropFigure(fig); }
  }

  // Chaque personnage a ses géométries et matières à lui (les textures, partagées, restent en mémoire)
  #dropFigure(fig) {
    this.scene.remove(fig.group);
    fig.group.traverse((o) => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
  }

  // Seule la matière du voile est propre à la case : le reste est partagé
  #dropTile(t) {
    this.scene.remove(t.mesh, t.ov);
    t.ov.material.dispose();
  }

  /* ---------------------------------------------------------- l'état du jeu */

  setState(state) {
    for (const f of this.figs.values()) this.#dropFigure(f);
    this.figs.clear();
    for (const row of this.rows.values()) for (const t of row) this.#dropTile(t);
    this.rows.clear();
    for (const t of this.falling) { if (t.mesh) this.#dropTile(t); else this.#dropFigure(t.fig || t.dying); }
    this.falling.length = 0;
    if (this.king) this.#dropFigure(this.king);
    this.fx.clear();
    this.state = state;
    this.deadCam = 0;
    this.threat.clear();
    this.aimed = null;
    this.cine = null;
    this.timers.length = 0;
    this.flash = 0;
    for (let y = state.floor; y < state.genY + 3; y++) {
      const row = [];
      for (let x = 0; x < W; x++) row.push(this.#makeTile(x, y));
      this.rows.set(y, row);
    }
    this.#addKing(state);
    for (const p of state.pieces.values()) this.#addFigure(p);
    this.hints(state);
    this.snapCamera();
  }

  // Les menaces (grises ; en couleur quand une pièce attaque vraiment) et les coups possibles du roi
  hints(state) {
    const lo = state.floor, hi = state.king.y + 11;
    const dm = dangerMap(state, lo, hi);
    for (const [y, row] of this.rows) {
      for (const t of row) {
        const list = (y <= hi) ? dm.get(key(t.x, y)) : null;
        if (this.aimed?.cells.has(key(t.x, y))) {                     // case visée par un boss
          t.ov.material.color.set(this.aimed.color);
          t.hot = true; t.target = 1; t.ov.visible = true;
        } else if (list && list.length) {
          const hot = list.find((p) => this.threat.has(p.id));
          t.ov.material.color.set(hot ? ATTACK[hot.t].color : "#85858d");
          t.hot = !!hot;
          t.target = hot ? 1 : 0.7; t.ov.visible = true;
        } else { t.target = 0; t.hot = false; }
      }
    }
    const { moves, check } = kingStatus(state);
    this.legal = moves;
    this.markers.forEach((m, i) => {
      const mv = moves[i];
      if (!mv) { m.g.visible = false; return; }
      m.g.visible = true;
      m.g.position.set(wx(mv.x), 0.04, wz(mv.y));
      const c = (mv.x + mv.y) % 2 === 0 ? "#ffffff" : "#0c0c0e";   // blanc sur case noire, noir sur case blanche
      m.a.material.color.set(c); m.b.material.color.set(c);
      m.cap = !!mv.capture;
    });
    this.check = check;
  }

  // Quelle case sous le doigt ou la souris ? (null si en dehors)
  pick(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const p = new THREE.Vector3();
    this.ground.constant = 0;
    for (let i = 0; i < 4; i++) {                                    // le sol est courbe : on affine l'endroit touché
      if (!this.ray.ray.intersectPlane(this.ground, p)) return null;
      const dx = p.x - this.camera.position.x, dz = p.z - this.camera.position.z;
      this.ground.constant = BEND * (dx * dx + dz * dz);
    }
    if (!this.ray.ray.intersectPlane(this.ground, p)) return null;
    const x = Math.floor(p.x + 4), y = Math.round(-p.z);
    return x >= 0 && x < W ? { x, y } : null;
  }

  project(v3) {
    const v = v3.clone().applyMatrix4(this.camera.matrixWorldInverse);
    v.y -= BEND * (v.x * v.x + v.z * v.z);                          // même courbure que le dessin
    v.applyMatrix4(this.camera.projectionMatrix);
    const r = this.canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * r.width + r.left, y: (-v.y * 0.5 + 0.5) * r.height + r.top, visible: v.z < 1 };
  }

  figOfPiece(piece) { return this.figs.get(piece.id); }
  kingPos() { return this.king ? this.king.group.position : new THREE.Vector3(); }

  /* ---------------------------------------------------------- les déplacements */

  #moveTo(fig, x, z, speed, hop = 0, minDur = 0.24) {
    fig.from = fig.group.position.clone();
    fig.to = new THREE.Vector3(x, 0, z);
    const dist = fig.from.distanceTo(fig.to);
    fig.dur = Math.max(minDur, dist / speed);
    fig.mt = 0; fig.moving = true; fig.hop = hop;
    fig.walk(true);
    fig.look(Math.atan2(x - fig.from.x, z - fig.from.z));
  }

  wait(sec) { return new Promise((res) => this.timers.push({ at: this.clock + sec, fn: res })); }
  after(sec, fn) { this.timers.push({ at: this.clock + sec, fn }); }

  // Un pas du roi (il n'attend personne)
  kingMove(events, to, state) {
    const k = this.king;
    this.threat.clear();
    this.#moveTo(k, wx(to.x), wz(to.y), 9, 0.12, 0.13);
    if (events.captured) {
      const victim = this.figs.get(events.captured.id);
      if (victim) {
        this.figs.delete(victim.id);
        k.attack("swing");
        const vp = victim.group.position.clone(); vp.y = 0.6;
        const col = ATTACK[victim.type].color;
        this.fx.slash(vp, k.yaw, "#ffffff", 0.8);
        this.fx.burst(vp, col, 36, 3.2, 0.16, 0.9);
        if (victim.boss) { this.fx.shockwave(victim.group.position, col); this.fx.pillar(victim.group.position, col, 1.0); this.shake = 0.5; }
        victim.hit(); victim.die(); victim.walk(false);
        this.falling.push({ dying: victim });
        this.after(1.0, () => { this.#dropFigure(victim); this.falling = this.falling.filter((i) => i.dying !== victim); });
        this.hooks.popup?.(events.gained, vp, victim.boss);
      }
    }
    this.#syncTiles(state);
    this.#syncPieces(state);
    this.hints(state);
  }

  // Le boss glisse vers une autre colonne (jamais d'une rangée à l'autre)
  bossSlide(boss, state) {
    const fig = this.figs.get(boss.id);
    if (fig) this.#moveTo(fig, wx(boss.x), wz(boss.y), 10, 0.25, 0.35);
    this.hints(state);
  }

  // Le boss prend son élan et les cases visées s'allument dans sa couleur
  aim(boss, cells, state) {
    const fig = this.figs.get(boss.id);
    if (!fig) return;
    fig.charging = true;
    this.aimed = { id: boss.id, color: ATTACK[boss.t].color, cells: new Set(cells.map((c) => key(c.x, c.y))) };
    this.fx.ring(fig.group.position, this.aimed.color, 2.2, 0.9);
    this.hints(state);
  }

  clearAim(state) {
    if (!this.aimed) return;
    const fig = this.figs.get(this.aimed.id);
    if (fig) fig.charging = false;
    this.aimed = null;
    this.hints(state);
  }

  // Le coup part sur la zone annoncée, le roi l'a évitée
  bossStrike(boss, cells) {
    const fig = this.figs.get(boss.id);
    if (!fig) return;
    const color = ATTACK[boss.t].color;
    this.attackFx(fig, new THREE.Vector3(wx(cells[0].x), 0.5, wz(cells[0].y)));
    this.shake = Math.max(this.shake, 0.35);
    this.after(0.3, () => { for (const c of cells) this.fx.burst(new THREE.Vector3(wx(c.x), 0.15, wz(c.y)), color, 9, 1.6, 0.14, 0.5); });
  }

  // Le roi touché vole en arrière
  kingKnock(state) {
    this.after(0.3, () => {
      this.king.hit();
      this.shake = Math.max(this.shake, 0.6);
      this.flash = 1;
      this.#moveTo(this.king, wx(state.king.x), wz(state.king.y), 9, 1.1, 0.4);
      this.hints(state);
    });
  }

  // La caméra va regarder un endroit pendant « dur » secondes, puis revient derrière le roi
  cinematic(x, y, dur, { close = false } = {}) {
    this.cine = { x: wx(x), z: wz(y), until: this.clock + dur, close };
  }

  // La mort d'un boss : colonne de lumière, ondes et caméra rapprochée
  bossFall(x, y, type, dur) {
    const p = new THREE.Vector3(wx(x), 0, wz(y)), color = ATTACK[type].color;
    this.cinematic(x, y, dur, { close: true });
    for (let i = 1; i <= 3; i++) this.after(i * 0.22, () => {
      this.fx.ring(p, color, 1.5 + i, 0.7);
      this.fx.burst(p.clone().setY(0.4 + i * 0.5), color, 30, 3, 0.16, 0.8);
      this.shake = Math.max(this.shake, 0.3);
    });
  }

  // Les ténèbres avalent des rangées
  darkStep(state, fell) {
    if (!fell.length && this.floorSeen === state.floor) return;
    this.floorSeen = state.floor;
    this.#syncTiles(state);
    for (const p of fell) { const f = this.figs.get(p.id); if (f) this.#remove(f, true); }
    this.hints(state);
  }

  // Des pièces préparent leur coup : leurs cases s'allument en couleur
  threaten(ids, state) {
    this.threat = new Set(ids);
    for (const id of ids) { const f = this.figs.get(id); if (f) { f.attack("cast"); this.fx.ring(f.group.position, ATTACK[f.type].color, 1.6, 0.8); } }
    this.hints(state);
  }

  // Le roi est resté en échec : l'attaque part
  strikeFx(ids) {
    for (const id of ids) { const f = this.figs.get(id); if (f) this.attackFx(f); }
    this.after(0.8, () => this.playDeath());
  }

  /* ---------------------------------------------------------- les attaques en couleur */

  // « at » : l'endroit visé quand le coup ne touche pas le roi
  attackFx(fig, at = null) {
    const k = at || this.king.group.position;
    const target = new THREE.Vector3(k.x, 0.7, k.z);
    const origin = fig.group.position.clone(); origin.y = 0.7 * fig.scale;
    const col = ATTACK[fig.type].color;
    const dir = Math.atan2(k.x - origin.x, k.z - origin.z);
    fig.look(dir);
    const hitKing = () => { if (at) return; this.king.hit(); this.shake = Math.max(this.shake, 0.3); this.flash = 1; };
    const mid = origin.clone().lerp(target, 0.5);
    switch (fig.type) {
      case "P":
        fig.attack("thrust");
        this.after(0.2, () => { this.fx.slash(mid, dir, col, 0.5); this.fx.burst(target, col, 18, 2.2, 0.1, 0.5); hitKing(); });
        break;
      case "N":                                                   // l'argent : un grand arc froid et des éclats
        fig.attack("swing");
        this.after(0.22, () => {
          this.fx.slash(target.clone().setY(0.8), dir, "#e8f0ff", 1.0, 0.35);
          this.fx.slash(target.clone().setY(0.6), dir + 0.5, "#9fc3ff", 0.8, 0.3);
          this.fx.burst(target, "#e8f0ff", 40, 3.4, 0.12, 0.8);
          this.fx.bolt(origin.clone().setY(1.6), target, "#cfe0ff", 0.3);
          hitKing();
        });
        break;
      case "B":                                                   // le feu : une boule enflammée
        fig.attack("cast");
        this.after(0.28, () => {
          const hand = origin.clone(); hand.y = 1.4;
          this.fx.shot(hand, target, col, { size: 0.22, onHit: () => { this.fx.smoke(target); hitKing(); } });
          if (Math.random() < 0.5) this.fx.shot(hand.clone().add(new THREE.Vector3(0.2, -0.1, 0)), target.clone().add(new THREE.Vector3(0.25, 0, 0)), "#ffb347", { arrow: true, speed: 9 });
        });
        break;
      case "R":                                                   // le laser du canon de la charrette
        fig.attack("cast");
        this.after(0.25, () => { const from = origin.clone(); from.y = 0.85; this.fx.beam(from, target, col, 0.55, 0.05); this.fx.smoke(from, 8); hitKing(); });
        break;
      case "C":                                                   // le titan de siège : onde de choc et laser rouge
        fig.attack("swing");
        this.after(0.3, () => {
          this.fx.shockwave(fig.group.position, "#ff3b5c");
          const from = origin.clone(); from.y = 2.8;
          this.fx.beam(from, target, col, 0.7, 0.09);
          hitKing(); this.shake = 0.55;
        });
        break;
      case "A":                                                   // la chimère : crachat de poison et queue enflammée
        fig.attack("cast");
        this.after(0.25, () => {
          const mouth = origin.clone(); mouth.y = 1.5;
          this.fx.breath(mouth, target, "#8dff3a", 0.6);
          this.fx.shot(mouth, target, "#ff9a2e", { size: 0.25, speed: 6 });
          this.after(0.5, () => { this.fx.poison(target); hitKing(); });
        });
        break;
      case "Q":                                                   // la reine titane : orage violet
        fig.attack("cast");
        this.after(0.3, () => {
          this.fx.ring(fig.group.position, col, 3.5, 0.8);
          for (let i = 0; i < 3; i++) this.after(i * 0.1, () => this.fx.bolt(target.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 5, (Math.random() - 0.5) * 1.2)), target.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)), i % 2 ? "#ffffff" : col, 0.4));
          this.fx.pillar(target, col, 0.9);
          hitKing(); this.shake = 0.5;
        });
        break;
      case "Z":                                                   // le dragon : souffle de feu, puis de glace
        fig.attack("cast");
        this.after(0.3, () => {
          const mouth = origin.clone(); mouth.y = 1.9;
          this.fx.breath(mouth, target, "#ff7a1a", 0.8);
          this.after(0.6, () => { this.fx.burst(target, "#ff7a1a", 50, 3.2, 0.2, 0.9); this.fx.frost(target, "#8fe8ff"); this.fx.smoke(target); hitKing(); });
          this.shake = 0.45;
        });
        break;
    }
  }

  // Le roi tombe dans le noir
  swallow() {
    this.king.fallV = 0; this.king.fallSpin = 1.2;
    this.falling.push({ fig: this.king });
    this.deadCam = 1;
  }

  playDeath() {
    this.king.die();
    const p = this.king.group.position.clone(); p.y = 0.6;
    this.fx.burst(p, "#ffffff", 70, 3.2, 0.16, 1.2);
    this.fx.ring(this.king.group.position, "#ffffff", 3, 1.0);
    this.deadCam = 1;
  }

  snapCamera() {
    this._look = null;                 // sinon le regard glisse depuis la partie précédente
    this.cam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    this.#cameraTargets(0, this.cam);
    this.camera.position.copy(this.cam.pos);
    this.camera.lookAt(this.cam.look);
  }

  /* ---------------------------------------------------------- la caméra à hauteur de personnage */

  #cameraTargets(dt, out) {
    const k = this.king ? this.king.group.position : new THREE.Vector3();
    const portrait = this.camera.aspect < 0.85;
    if (this.mode === "menu") {
      const a = this.clock * 0.12;
      out.pos.set(k.x + Math.sin(a) * 4.6, 1.5 + Math.sin(a * 0.7) * 0.15, k.z + Math.cos(a) * 4.6 - 1.0);
      out.look.set(k.x, 2.3, k.z - 1.2);
    } else if (this.deadCam > 0) {
      out.pos.set(k.x + 1.9, 0.55, k.z + 2.2);
      out.look.set(k.x, 0.25, k.z);
    } else if (this.cine && this.clock < this.cine.until) {
      const { x, z, close } = this.cine;
      const away = (close ? 3.2 : 5.4) * (portrait ? 1.3 : 1);
      out.pos.set(x * 0.6 + (close ? 1.4 : 0), close ? 1.7 : 2.2, z + away);
      out.look.set(x, close ? 0.9 : 1.5, z);
    } else {
      // Derrière l'épaule du roi, à hauteur d'homme, le regard vers l'horizon
      const back = portrait ? 5.6 : 3.9, up = portrait ? 2.5 : 2.1;
      out.pos.set(k.x * 0.55, up, k.z + back);
      out.look.set(k.x * 0.75, 0.35, k.z - 4.2);
    }
    return out;
  }

  /* ---------------------------------------------------------- l'image */

  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.85 ? 66 : 58;
    this.camera.updateProjectionMatrix();
    this.fx.resize(h * this.renderer.getPixelRatio());
    inkCell.value = Math.max(3, Math.round(h * this.renderer.getPixelRatio() / 190));      // la trame grossit avec la taille de l'écran
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    this.clock += dt;
    clothClock.value = this.clock;
    // Minuteurs
    for (let i = this.timers.length - 1; i >= 0; i--) if (this.timers[i].at <= this.clock) { const t = this.timers.splice(i, 1)[0]; t.fn(); }

    // Déplacements
    const all = this.king ? [this.king, ...this.figs.values()] : [...this.figs.values()];
    for (const f of all) {
      if (f.moving) {
        f.mt += dt;
        const k = Math.min(1, f.mt / f.dur), e = k * k * (3 - 2 * k) * 0.35 + k * 0.65;
        f.group.position.lerpVectors(f.from, f.to, e);
        f.group.position.y = Math.sin(k * Math.PI) * f.hop;
        if (k >= 1) { f.moving = false; f.walk(false); f.group.position.y = 0; }
      } else if (f !== this.king && this.king && f.deadT < 0) {
        const p = f.group.position, kp = this.king.group.position;
        f.look(Math.atan2(kp.x - p.x, kp.z - p.z));                 // les ennemis surveillent le roi
      } else if (f === this.king && !f.moving && f.deadT < 0) {
        f.look(Math.PI);
      }
      f.update(dt, this.clock);
    }
    for (const it of this.falling) if (it.dying) it.dying.update(dt, this.clock);

    // Les ténèbres suivent leur position dans les règles
    const dark = this.state ? this.state.dark : -4;
    this.darkMesh.position.z = -dark + 10 - 0.8;
    this.darkMesh.visible = this.mode !== "menu";
    if (this.mode !== "menu" && this.state.turn > 0 && this.clock >= this.puffAt) {
      this.puffAt = this.clock + 0.07;
      this.fx.smoke(new THREE.Vector3((Math.random() - 0.5) * 9, 0.1, -dark - 0.3), 3);
    }

    // Cases : montée, chute, menaces qui pulsent
    for (const row of this.rows.values()) for (const t of row) {
      if (t.drop > 0) { t.drop = Math.max(0, t.drop - dt * 6 * (1 + t.drop)); t.mesh.position.y = -0.17 - t.drop; }
      const target = t.target || 0;
      const m = t.ov.material;
      m.opacity += (target * (0.8 + 0.2 * Math.sin(this.clock * (t.hot ? 16 : 3) + t.x + t.y)) - m.opacity) * Math.min(1, dt * 10);
      if (m.opacity < 0.01 && target === 0) t.ov.visible = false;
    }
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const it = this.falling[i];
      if (it.dying) continue;
      if (it.fig) {
        it.fig.fallV += dt * 9; const g = it.fig.group;
        g.position.y -= it.fig.fallV * dt; g.rotation.z += it.fig.fallSpin * dt;
        if (g.position.y < -14) { this.#dropFigure(it.fig); this.falling.splice(i, 1); }
      } else {
        it.vy += dt * 9; it.mesh.position.y -= it.vy * dt; it.mesh.rotation.x += it.spin * dt; it.mesh.rotation.z += it.spin * 0.6 * dt;
        it.ov.visible = false;
        if (it.mesh.position.y < -16) { this.#dropTile(it); this.falling.splice(i, 1); }
      }
    }
    for (const m of this.markers) if (m.g.visible) {
      const s = 1 + Math.sin(this.clock * 5) * (m.cap ? 0.18 : 0.08);
      m.a.scale.setScalar(s); m.a.material.opacity = 0.7 + Math.sin(this.clock * 5) * 0.25;
    }

    // Caméra
    if (!this.cam) this.snapCamera();
    this.#cameraTargets(dt, this.cam);
    const kk = this.mode === "menu" ? 2.2 : this.deadCam ? 1.8 : 4.2;
    this.camera.position.x = damp(this.camera.position.x, this.cam.pos.x, kk, dt);
    this.camera.position.y = damp(this.camera.position.y, this.cam.pos.y, kk, dt);
    this.camera.position.z = damp(this.camera.position.z, this.cam.pos.z, kk, dt);
    this._look = this._look || this.cam.look.clone();
    this._look.x = damp(this._look.x, this.cam.look.x, kk, dt); this._look.y = damp(this._look.y, this.cam.look.y, kk, dt); this._look.z = damp(this._look.z, this.cam.look.z, kk, dt);
    this.shake = Math.max(0, this.shake - dt * 1.4);
    const sh = this.shake * 0.08;
    this.camera.position.x += (Math.random() - 0.5) * sh; this.camera.position.y += (Math.random() - 0.5) * sh;
    this.camera.lookAt(this._look);

    // Lumières, lune, éclats suivent le roi
    const kp = this.king ? this.king.group.position : new THREE.Vector3();
    this.kingLight.position.set(kp.x, 2.6, kp.z + 0.8);
    this.kingLight.color.set(this.check ? "#ff5a4a" : "#ffffff");
    this.kingLight.intensity = (this.check ? 2.0 + Math.sin(this.clock * 9) * 0.6 : 1.6) + (this.flash || 0) * 4;
    this.flash = Math.max(0, (this.flash || 0) - dt * 3);
    this.moon.position.set(kp.x - 5, 9, kp.z + 6); this.moon.target.position.set(kp.x, 0, kp.z - 2);
    this.rim.position.set(kp.x + 2, 3, kp.z - 9); this.rim.target.position.set(kp.x, 0, kp.z);
    this.moonSprite.position.set(kp.x - 6, 11, kp.z - 46);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
    for (let i = 0; i < this.shardData.length; i++) {
      const d = this.shardData[i];
      d.rx += d.vr * dt; d.ry += d.vr * 0.7 * dt;
      let z = d.z; while (z > kp.z + 22) { z -= 90; d.z = z; } while (z < kp.z - 70) { z += 90; d.z = z; }
      d.y += Math.sin(this.clock * 0.3 + i) * 0.002;
      e.set(d.rx, d.ry, 0); q.setFromEuler(e); s3.set(d.s, d.s, d.s); p3.set(d.x + kp.x * 0.5, d.y, d.z);
      m4.compose(p3, q, s3); this.shards.setMatrixAt(i, m4);
    }
    this.shards.instanceMatrix.needsUpdate = true;
    this.fx.ambient(kp, dt);
    this.fx.update(dt);
  }

  render() {
    this.#adaptQuality();
    this.renderer.render(this.scene, this.camera);
  }

  // Si les images mettent trop de temps à venir, on dessine un peu moins fin (jamais sous 60 %)
  #adaptQuality() {
    const now = performance.now(), q = this.slow;
    const gap = now - q.last; q.last = now;
    if (gap > 1000) return;                                   // onglet en pause : ça ne compte pas
    q.time += gap; q.frames++;
    if (q.frames < 20) return;
    if (q.time / q.frames > 30 && this.ratio > 0.6) {
      this.ratio = Math.max(0.6, this.ratio - 0.15);
      this.renderer.setPixelRatio(this.ratio);
      this.resize();
    }
    q.time = 0; q.frames = 0;
  }
}
