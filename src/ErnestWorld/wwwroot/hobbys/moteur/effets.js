
/* =========================================================================
   Le roi infini · les effets : étincelles, feu, éclats d'argent, lasers, sorts.
   Les couleurs sont les seules de tout le monde (qui reste noir et blanc) : chaque attaque a la sienne.
   - argent (cavalier) : éclats froids, arcs de lame ;
   - feu (fou, archevêque, dragon) : boules de feu, flèches enflammées, souffle ;
   - laser (tour, chancelier) : rayon cyan ou rouge qui traverse l'écran ;
   - magie (dame) : anneaux et rayons violets.
   ========================================================================= */
import * as THREE from "../../lib/three/three.module.js";
import { BEND } from "./encre.js";

const INK = "#151518";                 // l'encre : remplace le blanc, invisible sur le papier

const MAX = 1800;
const UP = new THREE.Vector3(0, 1, 0);

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    // Les particules : un seul « Points » dessiné d'un coup
    this.pos = new Float32Array(MAX * 3);
    this.col = new Float32Array(MAX * 3);
    this.size = new Float32Array(MAX);
    this.vel = new Float32Array(MAX * 3);
    this.age = new Float32Array(MAX).fill(99);
    this.life = new Float32Array(MAX).fill(1);
    this.size0 = new Float32Array(MAX);
    this.grav = new Float32Array(MAX);
    this.cursor = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(this.size, 1));
    this.points = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.NormalBlending,
      uniforms: { scale: { value: 600 } },
      vertexShader: `attribute float size; varying vec3 vC; uniform float scale;
        void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0);
          mv.y -= ${BEND.toFixed(5)} * (mv.x * mv.x + mv.z * mv.z);
          gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC;
        void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.55, d);
          gl_FragColor = vec4(vC, a); }`,
      vertexColors: true,
    }));
    this.points.frustumCulled = false;
    this.group.add(this.points);
    this.items = [];                    // faisceaux, lames, anneaux : des objets qui vivent un instant
    this.tmp = new THREE.Color();
  }

  // Efface tout ce qui reste d'une partie précédente
  clear() {
    for (const it of this.items) if (it.o) this.#discard(it.o);
    this.items.length = 0;
    this.age.fill(99);
    this.size.fill(0);
    this.points.geometry.attributes.size.needsUpdate = true;
  }

  #discard(o) {
    this.group.remove(o);
    o.traverse((c) => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
  }

  resize(h) { this.points.material.uniforms.scale.value = h * 0.9; }

  emit(p, v, color, size, life, grav = 0) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % MAX;
    this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
    this.vel[i * 3] = v.x; this.vel[i * 3 + 1] = v.y; this.vel[i * 3 + 2] = v.z;
    this.tmp.set(color);
    this.col[i * 3] = this.tmp.r; this.col[i * 3 + 1] = this.tmp.g; this.col[i * 3 + 2] = this.tmp.b;
    this.size0[i] = size; this.size[i] = size; this.age[i] = 0; this.life[i] = life; this.grav[i] = grav;
  }

  // Une gerbe de particules
  burst(p, color, n = 24, speed = 2.2, size = 0.12, life = 0.6, grav = -2) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), s = speed * (0.35 + Math.random() * 0.75);
      this.emit(p, { x: Math.sin(b) * Math.cos(a) * s, y: Math.abs(Math.cos(b)) * s + 0.4, z: Math.sin(b) * Math.sin(a) * s }, color, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.6), grav);
    }
  }

  // Un faisceau lumineux entre deux points (laser)
  beam(from, to, color, dur = 0.5, radius = 0.045) {
    const len = from.distanceTo(to);
    const g = new THREE.CylinderGeometry(radius, radius, len, 10, 1, true);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 1, blending: THREE.NormalBlending, depthWrite: false });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, len, 6, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(INK), transparent: true, opacity: 1, blending: THREE.NormalBlending, depthWrite: false }));
    const o = new THREE.Mesh(g, m);
    o.add(core);
    o.position.copy(from).lerp(to, 0.5);
    o.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize());
    this.group.add(o);
    this.items.push({ o, t: 0, dur, kind: "beam", m, core });
    // Étincelles le long du faisceau et à l'impact
    for (let i = 0; i < 18; i++) {
      const p = from.clone().lerp(to, Math.random());
      this.emit(p, { x: (Math.random() - 0.5) * 0.6, y: Math.random() * 0.5, z: (Math.random() - 0.5) * 0.6 }, color, 0.1, 0.4, 0);
    }
    this.burst(to, color, 30, 3, 0.14, 0.5);
  }

  // Un projectile qui voyage (boule de feu, flèche enflammée) puis éclate
  shot(from, to, color, { speed = 7, size = 0.2, arrow = false, onHit } = {}) {
    const o = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(arrow ? 0.045 : 0.1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(arrow ? INK : color) }));
    if (arrow) { core.scale.set(1, 1, 4); }
    o.add(core);
    o.position.copy(from);
    this.group.add(o);
    const dir = to.clone().sub(from);
    o.lookAt(to);
    this.items.push({ o, kind: "shot", from: from.clone(), to: to.clone(), t: 0, dur: Math.max(0.15, dir.length() / speed), color, size, arrow, onHit });
  }

  // Une lame en arc de cercle (épée, lance)
  slash(p, yaw, color, radius = 0.7, dur = 0.28) {
    const g = new THREE.RingGeometry(radius * 0.7, radius, 28, 1, 0, Math.PI * 0.8);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 1, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide });
    const o = new THREE.Mesh(g, m);
    o.position.copy(p);
    o.rotation.set(-Math.PI / 2 + 0.6, 0, 0);
    o.rotation.order = "YXZ";
    o.rotation.y = yaw - Math.PI * 0.4;
    this.group.add(o);
    this.items.push({ o, kind: "slash", t: 0, dur, m, spin: 6, baseYaw: o.rotation.y });
  }

  // Un anneau qui s'élargit sur le sol
  ring(p, color, radius = 1.4, dur = 0.7) {
    const o = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 1, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }));
    o.rotation.x = -Math.PI / 2; o.position.copy(p); o.position.y += 0.03;
    this.group.add(o);
    this.items.push({ o, kind: "ring", t: 0, dur, radius });
  }

  // Souffle (de feu, de glace...) : un flot de particules d'un point vers un autre
  breath(from, to, color, dur = 0.7) {
    this.items.push({ kind: "breath", from: from.clone(), to: to.clone(), color, t: 0, dur });
  }

  // Une colonne de lumière (sort, victoire)
  pillar(p, color, dur = 0.8) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.8, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }));
    o.position.copy(p); o.position.y += 2.5;
    this.group.add(o);
    this.items.push({ o, kind: "pillar", t: 0, dur });
  }

  // Un éclair : une ligne brisée qui scintille (dame, orage)
  bolt(from, to, color, dur = 0.35) {
    const pts = [];
    const n = 9;
    const dir = to.clone().sub(from);
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    for (let i = 0; i <= n; i++) {
      const p = from.clone().lerp(to, i / n);
      const j = i === 0 || i === n ? 0 : (Math.random() - 0.5) * 0.5;
      p.addScaledVector(side, j); p.y += (Math.random() - 0.5) * 0.3 * (i > 0 && i < n ? 1 : 0);
      pts.push(p);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, blending: THREE.NormalBlending, depthWrite: false }));
    const halo = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.9, blending: THREE.NormalBlending, depthWrite: false }));
    line.add(halo);
    this.group.add(line);
    this.items.push({ o: line, kind: "bolt", t: 0, dur, m: line.material, h: halo.material });
    for (const p of pts) this.emit(p, { x: (Math.random() - 0.5) * 0.8, y: Math.random() * 0.8, z: (Math.random() - 0.5) * 0.8 }, color, 0.12, 0.4, 0);
    this.burst(to, color, 24, 3.2, 0.14, 0.55);
  }

  // Glace : des cristaux qui jaillissent du sol, et un souffle froid
  frost(p, color = "#8fe8ff", n = 7) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random(), r = 0.15 + Math.random() * 0.45;
      const h = 0.35 + Math.random() * 0.5;
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.07 + Math.random() * 0.05, h, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.95, blending: THREE.NormalBlending, depthWrite: false }));
      c.position.set(p.x + Math.cos(a) * r, p.y + h / 2 - 0.05, p.z + Math.sin(a) * r);
      c.rotation.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4);
      this.group.add(c);
      this.items.push({ o: c, kind: "crystal", t: -i * 0.04, dur: 0.9, h });
    }
    this.burst({ x: p.x, y: p.y + 0.2, z: p.z }, color, 26, 1.8, 0.1, 0.8, -0.3);
  }

  // Poison : des bulles vertes qui montent d'un nuage
  poison(p, color = "#8dff3a") {
    for (let i = 0; i < 34; i++) {
      this.emit({ x: p.x + (Math.random() - 0.5) * 0.7, y: p.y + Math.random() * 0.3, z: p.z + (Math.random() - 0.5) * 0.7 },
        { x: (Math.random() - 0.5) * 0.3, y: 0.5 + Math.random() * 0.9, z: (Math.random() - 0.5) * 0.3 }, color, 0.2 + Math.random() * 0.22, 1.1 + Math.random() * 0.7, 0);
    }
  }

  // Onde de choc : les titans qui frappent le sol (anneau, poussière et débris)
  shockwave(p, color = INK) {
    this.ring(p, color, 3.2, 0.7);
    this.ring(p, "#ffb347", 2.2, 0.55);
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 2.5;
      this.emit({ x: p.x, y: p.y + 0.05, z: p.z }, { x: Math.cos(a) * s, y: 0.3 + Math.random() * 1.2, z: Math.sin(a) * s }, Math.random() < 0.5 ? "#9a9aa3" : "#7a7a85", 0.22, 0.9, -1.2);
    }
  }

  // Fumée : des volutes grises qui montent doucement
  smoke(p, n = 14) {
    for (let i = 0; i < n; i++) {
      this.emit({ x: p.x + (Math.random() - 0.5) * 0.3, y: p.y, z: p.z + (Math.random() - 0.5) * 0.3 },
        { x: (Math.random() - 0.5) * 0.4, y: 0.4 + Math.random() * 0.6, z: (Math.random() - 0.5) * 0.4 }, "#5a5a63", 0.3 + Math.random() * 0.25, 1.4 + Math.random(), 0);
    }
  }

  // Poussière d'une case qui s'écroule
  dust(p) {
    for (let i = 0; i < 12; i++) {
      this.emit({ x: p.x + (Math.random() - 0.5) * 0.9, y: p.y, z: p.z + (Math.random() - 0.5) * 0.9 },
        { x: (Math.random() - 0.5) * 0.6, y: -0.2 - Math.random() * 0.6, z: (Math.random() - 0.5) * 0.6 }, "#8e8e98", 0.2, 1.1, 0);
    }
  }

  // Des braises et des lucioles de poussière qui flottent autour du roi
  ambient(center, dt) {
    this._amb = (this._amb || 0) + dt;
    while (this._amb > 0.05) {
      this._amb -= 0.05;
      const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * 6;
      this.emit({ x: center.x + Math.cos(a) * r, y: -0.5 + Math.random() * 0.5, z: center.z - Math.random() * 10 + 3 },
        { x: (Math.random() - 0.5) * 0.15, y: 0.25 + Math.random() * 0.3, z: (Math.random() - 0.5) * 0.15 }, Math.random() < 0.7 ? "#ffffff" : "#55555c", 0.045, 5 + Math.random() * 3, 0);
    }
  }

  update(dt) {
    // Particules
    for (let i = 0; i < MAX; i++) {
      if (this.age[i] >= this.life[i]) { this.size[i] = 0; continue; }
      this.age[i] += dt;
      const k = this.age[i] / this.life[i];
      this.vel[i * 3 + 1] += this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.size[i] = this.size0[i] * (1 - k * 0.8) * (k < 0.1 ? k * 10 : 1);
    }
    const geo = this.points.geometry;
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.attributes.size.needsUpdate = true;
    // Objets éphémères
    for (let n = this.items.length - 1; n >= 0; n--) {
      const it = this.items[n];
      it.t += dt;
      const k = Math.min(1, Math.max(0, it.t) / it.dur);
      if (it.kind === "beam") {
        const f = 1 - k; const flick = 0.75 + Math.random() * 0.5;
        it.m.opacity = f * flick; it.core.material.opacity = f; it.o.scale.set(1 + (1 - f) * 0.2 + Math.sin(it.t * 60) * 0.12, 1, 1 + Math.sin(it.t * 55) * 0.12);
      } else if (it.kind === "shot") {
        it.o.position.lerpVectors(it.from, it.to, k);
        const c = it.arrow ? "#ffb347" : it.color;
        for (let q = 0; q < 3; q++) this.emit(it.o.position, { x: (Math.random() - 0.5) * 0.5, y: Math.random() * 0.6, z: (Math.random() - 0.5) * 0.5 }, c, it.size * 0.9, 0.5, 0.5);
        if (k >= 1) { this.burst(it.to, it.color, 26, 2.8, 0.16, 0.6); if (it.onHit) it.onHit(); }
      } else if (it.kind === "slash") {
        it.m.opacity = 1 - k; it.o.rotation.y = it.baseYaw + k * 1.1; it.o.scale.setScalar(0.9 + k * 0.4);
      } else if (it.kind === "ring") {
        it.o.scale.setScalar(0.2 + k * it.radius); it.o.material.opacity = 1 - k;
      } else if (it.kind === "pillar") {
        it.o.material.opacity = (1 - k) * 0.8; it.o.scale.x = it.o.scale.z = 1 - k * 0.7;
      } else if (it.kind === "bolt") {
        const f = 1 - k; it.m.opacity = f * (0.6 + Math.random() * 0.6); it.h.opacity = f;
      } else if (it.kind === "crystal") {
        if (it.t < 0) continue;
        const kk = Math.min(1, it.t / it.dur);
        it.o.scale.set(1, Math.min(1, kk * 4), 1); it.o.position.y = it.o.position.y; it.o.material.opacity = kk < 0.6 ? 0.95 : 0.95 * (1 - (kk - 0.6) / 0.4);
      } else if (it.kind === "breath") {
        for (let q = 0; q < 14; q++) {
          const p = it.from.clone();
          const d = it.to.clone().sub(it.from);
          const sp = 5 + Math.random() * 3;
          this.emit(p, { x: d.x * sp / d.length() + (Math.random() - 0.5), y: d.y * sp / d.length() + (Math.random() - 0.3), z: d.z * sp / d.length() + (Math.random() - 0.5) }, Math.random() < 0.4 ? "#ffc933" : it.color, 0.2 + Math.random() * 0.15, 0.5 + Math.random() * 0.25, 0.8);
        }
      }
      if (k >= 1) {
        if (it.o) this.#discard(it.o);
        this.items.splice(n, 1);
      }
    }
  }
}
