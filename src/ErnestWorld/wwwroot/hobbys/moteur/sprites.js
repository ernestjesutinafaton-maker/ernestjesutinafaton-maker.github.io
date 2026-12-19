/*
  Les personnages en « HD-2D » : un monde 3D, des personnages dessinés (2D) qui lui font face.
  Interface : createFigure / ATTACK / clothClock (utilisée par monde.js).

  - Les ennemis sont de vrais modèles 3D (dossier ../modeles/). Si un modèle ne charge pas,
    on retombe sur l'image détourée du même personnage (dossier ../sprites/), tournée vers la caméra.
  - Le roi du joueur est une vraie pièce d'échecs 3D, noire et brillante, cernée de blanc.
*/
import * as THREE from "../../lib/three/three.module.js";
import { stickerOutline } from "./encre.js";
import { GLTFLoader } from "../../lib/three/loaders/GLTFLoader.js";
import { DRACOLoader } from "../../lib/three/loaders/DRACOLoader.js";

// Les modèles .glb sont compressés avec Draco (géométrie) et WebP (textures) : 16 Mo avant, 1,4 Mo après.
// Le décodeur Draco est partagé avec la page /3d/ (dossier lib/three/libs/draco).
let dracoLoader = null;
function gltfLoader() {
  dracoLoader ??= new DRACOLoader().setDecoderPath(new URL("../../lib/three/libs/draco/gltf/", import.meta.url).href);
  return new GLTFLoader().setDRACOLoader(dracoLoader);
}

export const clothClock = { value: 0 };          // horloge des étoffes, lue par monde.js

// Couleur et nom de l'attaque de chaque pièce (le seul endroit où il y a de la couleur)
export const ATTACK = {
  P: { color: "#ffe9a8", name: "lance" },
  N: { color: "#cfe3ff", name: "argent" },
  B: { color: "#ff7a1a", name: "feu" },
  R: { color: "#28e0ff", name: "laser" },
  C: { color: "#ff3b5c", name: "laser" },
  A: { color: "#8dff3a", name: "feu" },
  Q: { color: "#c84bff", name: "magie" },
  Z: { color: "#ff5a1a", name: "feu" },
};

/*
  Quel dessin pour quelle pièce, et à quelle hauteur (en cases).
  Chaque boss a son propre grand dessin.
*/
const SPRITES = {
  P: { img: "P", h: 1.4, ratio: 0.559, model: "pion", front: 0, legs: true },
  N: { img: "N", h: 1.6, ratio: 0.905, model: "cavalier_trellis", front: 0 },
  B: { img: "B", h: 1.7, ratio: 0.913, model: "fou_trellis", front: 0 },
  R: { img: "R", h: 1.5, ratio: 0.842, model: "tour_trellis", front: 0 },
  C: { img: "C", h: 3.4, ratio: 0.932, boss: true, model: "chancelier_trellis", front: 0 },     // Chancelier : géant à tête de cheval et bras-canon
  A: { img: "A", h: 2.7, ratio: 0.949, boss: true, model: "archeveque_trellis", front: 0 },     // Archevêque : chimère lion-chèvre-serpent
  Q: { img: "Q", h: 3.6, ratio: 0.921, boss: true, model: "dame_trellis", front: 0 },     // La Dame : reine titan
  Z: { img: "Z", h: 3.1, ratio: 0.889, boss: true, model: "amazone_trellis", front: 0 },     // Amazone : dragon
};

/* ------------------------------------------------------------ textures partagées */

const loader = new THREE.TextureLoader();
const textures = new Map();
function spriteTexture(name) {
  if (!textures.has(name)) {
    const tex = loader.load(new URL(`../sprites/${name}.webp`, import.meta.url).href);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.set(name, tex);
  }
  return textures.get(name);
}

/* ------------------------------------------------------------ les personnages en vraie 3D (dossier ../modeles/) */

const models = new Map();
function loadModel(name) {
  if (!models.has(name)) {
    models.set(name, gltfLoader().loadAsync(new URL(`../modeles/${name}.glb`, import.meta.url).href).then((gltf) => {
      let mesh = null;
      gltf.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
      if (!mesh) throw new Error("modèle sans forme : " + name);
      if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingBox();            // pour poser les pieds au sol, quelle que soit sa taille
      mesh.geometry.userData.shared = true;          // une seule forme pour tous les pions
      return { geometry: mesh.geometry, map: mesh.material.map };
    }));
  }
  return models.get(name);
}

/*
  Matière d'un personnage 3D : en noir et blanc, et les jambes bougent toutes seules.
  Le modèle n'a pas de squelette : sous les hanches, on fait pivoter chaque moitié (gauche / droite) en sens opposé.
*/
function modelMaterial(map, walk) {
  const mat = new THREE.MeshLambertMaterial({ map, emissive: "#555555", emissiveMap: map });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPhase = walk.phase;
    shader.uniforms.uWalk = walk.amount;
    shader.vertexShader = "uniform float uPhase;\nuniform float uWalk;\n" + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      float hip = -0.1;
      if (position.y < hip && abs(position.x - 0.04) < 0.15) {   // les jambes seulement (pas la lance) ; leur milieu est un peu décalé
        float swing = sin(uPhase) * 0.34 * uWalk * sign(position.x - 0.04) * smoothstep(0.0, 0.07, hip - position.y);
        float dy = position.y - hip, dz = position.z;
        transformed.y = hip + dy * cos(swing) - dz * sin(swing);
        transformed.z = dy * sin(swing) + dz * cos(swing);
      }`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114))), gl_FragColor.rgb, step(0.25, diffuse.r - diffuse.g));`);
  };
  return mat;
}

let blobTexture = null;                           // l'ombre ronde sous les pieds
function shadowTexture() {
  if (blobTexture) return blobTexture;
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, "rgba(0,0,0,0.85)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  blobTexture = new THREE.CanvasTexture(c);
  return blobTexture;
}

const ease = (p) => p * p * (3 - 2 * p);

/* ------------------------------------------------------------ le roi : une vraie pièce d'échecs */

function kingPiece() {
  // Le profil qu'on fait tourner autour de l'axe vertical (rayon, hauteur)
  const pts = [
    [0.0, 0.0], [0.31, 0.0], [0.32, 0.03], [0.3, 0.07], [0.25, 0.1], [0.2, 0.14],
    [0.15, 0.22], [0.125, 0.34], [0.115, 0.46], [0.13, 0.52], [0.2, 0.56], [0.21, 0.6],
    [0.14, 0.63], [0.17, 0.68], [0.22, 0.75], [0.225, 0.82], [0.19, 0.89], [0.12, 0.94], [0.0, 0.95],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  // Un roi noir brillant, cerné de blanc (visible sur les deux couleurs de cases)
  const ink = new THREE.MeshPhysicalMaterial({ color: "#17171b", roughness: 0.25, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, emissive: "#000000" });
  const g = new THREE.Group();
  const bodyGeo = new THREE.LatheGeometry(pts, 40);
  const body = new THREE.Mesh(bodyGeo, ink);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.27, 0.075), ink); crossV.position.y = 1.06;
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.075), ink); crossH.position.y = 1.1;
  for (const m of [body, crossV, crossH]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  // Le contour blanc « autocollant »,
  g.add(stickerOutline(bodyGeo, 0.035, "#ffffff"));
  const hv = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.33, 0.14), g.children[0].material); // même matière que stickerOutline, remplacée juste après
  const sticker = g.children[g.children.length - 1].material;
  hv.material = sticker; hv.position.y = 1.06;
  const hh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.14), sticker); hh.position.y = 1.1;
  g.add(hv, hh);
  g.userData.mats = [ink];
  return g;
}

/* ------------------------------------------------------------ un personnage vivant */

export function createFigure(type, { king = false, seed = 0 } = {}) {
  const group = new THREE.Group();            // celui que le monde déplace
  const body = new THREE.Group();             // celui qu'on fait bouger (rebond, élan, chute)
  group.add(body);

  const f = {
    type, group, body, seed: seed * 1.7 + 0.3, time: seed, phase: 0, walkBlend: 0, walking: false,
    atk: -1, atkKind: "thrust", atkDur: 0.7, hitT: 0, deadT: -1, yaw: 0, targetYaw: 0,
    king, boss: false, scale: 1, alpha: 1, charging: false, chargeBlend: 0,
  };

  let mesh, mats = [], spriteH = 1, model = null;
  const walk = { phase: { value: 0 }, amount: { value: 0 } };
  if (king) {
    mesh = kingPiece();
    mats = mesh.userData.mats;
    body.add(mesh);
  } else if (SPRITES[type]?.model) {
    const def = model = SPRITES[type];
    f.baseColor = new THREE.Color("#ffffff");
    f.boss = !!def.boss;
    f.scale = def.boss ? 2.2 : 1;
    loadModel(def.model).then(({ geometry, map }) => {
      const mat = modelMaterial(map, walk);
      mats.push(mat);
      mesh = new THREE.Mesh(geometry, mat);
      const { min, max } = geometry.boundingBox;
      const size = def.h / (max.y - min.y);
      mesh.scale.setScalar(size);
      mesh.position.y = -min.y * size;
      mesh.onBeforeRender = (_r, _s, camera) => {
        // Un personnage qui passe tout près de la caméra s'efface
        const near = Math.hypot(camera.position.x - group.position.x, camera.position.z - group.position.z) - (f.boss ? 1.6 : 0.9);
        const opacity = f.alpha * Math.min(1, Math.max(0, near / 1.4));
        mat.transparent = opacity < 1; mat.opacity = opacity;
      };
      body.add(mesh);
    }).catch((err) => {
      // Le modèle 3D n'a pas pu se charger : on l'oublie (pour réessayer plus tard) et on affiche l'image à la place
      models.delete(def.model);
      console.warn("Modèle 3D indisponible, image de secours :", err);
      makeSprite();
    });
  } else {
    makeSprite();
  }

  // Plan B (et personnages sans modèle) : l'image détourée, toujours de face pour la caméra
  function makeSprite() {
    const def = SPRITES[type] || SPRITES.P;
    spriteH = def.h;
    f.boss = !!def.boss;
    f.scale = def.boss ? 2.2 : 1;
    const tex = spriteTexture(def.img);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
    mat.userData.boosted = true;               // monde.js ne doit pas la rendre plus vive
    mat.color.set(def.tint || "#ffffff").multiplyScalar(1.0);
    mats = [mat];
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    mesh = new THREE.Mesh(geo, mat);
    const ratio = def.ratio;                       // largeur / hauteur de l'image
    mesh.scale.set(spriteH * ratio, spriteH, 1);
    mesh.castShadow = false;
    // Toujours de face pour la caméra (tourne seulement autour de l'axe vertical)
    mesh.onBeforeRender = (_r, _s, camera) => {
      const wp = group.position;
      const dx = camera.position.x - wp.x, dz = camera.position.z - wp.z;
      mesh.rotation.y = Math.atan2(dx, dz);
      // Un personnage qui passe tout près de la caméra s'efface (sinon il cacherait l'écran)
      const near = Math.hypot(dx, dz) - (f.boss ? 1.6 : 0.9);
      mat.opacity = f.alpha * Math.min(1, Math.max(0, near / 1.4));
    };
    body.add(mesh);
    f.baseColor = mat.color.clone();
  }

  // L'ombre au sol (ne bouge pas avec le rebond)
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.6 });
  shadowMat.userData.boosted = true;
  const shadowR = king ? 0.5 : (f.boss ? 1.5 : 0.55) ;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(shadowR * 2, shadowR * 2), shadowMat);
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
  group.add(shadow);

  f.walk = (on) => { f.walking = on; };
  f.look = (angle) => { f.targetYaw = angle; };
  f.attack = (kind) => { f.atk = 0; f.atkKind = kind; f.atkDur = kind === "cast" ? 0.9 : 0.65; };
  f.hit = () => { f.hitT = 1; };
  f.die = () => { f.deadT = 0; };
  f.attackPoint = () => new THREE.Vector3(0, 0.55 * f.scale, 0).applyMatrix4(group.matrixWorld);

  f.update = (dt) => {
    f.time += dt;
    f.walkBlend += ((f.walking ? 1 : 0) - f.walkBlend) * Math.min(1, dt * 9);
    f.phase += dt * (f.boss ? 6 : 11) * (0.3 + f.walkBlend * 0.9);
    if (f.atk >= 0) { f.atk += dt / f.atkDur; if (f.atk >= 1) f.atk = -1; }
    if (f.hitT > 0) f.hitT = Math.max(0, f.hitT - dt * 3.2);
    let d = f.targetYaw - f.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    f.yaw += d * Math.min(1, dt * 9);

    const idle = Math.sin(f.time * 2 + f.seed);
    const stride = Math.abs(Math.sin(f.phase)) * f.walkBlend;
    const atk = f.atk >= 0 ? Math.sin(f.atk * Math.PI) : 0;

    if (king) {
      // Une pièce qui glisse, se balance un peu et fait un petit saut périlleux quand elle mange
      body.position.set(0, stride * 0.07 + atk * 0.22, 0);
      body.rotation.z = Math.sin(f.phase) * 0.05 * f.walkBlend + Math.sin(f.hitT * 18) * 0.12 * f.hitT;
      body.rotation.y = f.atk >= 0 ? f.atk * Math.PI * 2 : 0;
      for (const m of mats) { if (m.emissive) m.emissive.set("#ff2a2a").multiplyScalar(f.hitT * 0.9); }
    } else {
      const sy = 1 + idle * 0.012 - stride * 0.05 + atk * 0.04;
      const sx = 1 - idle * 0.008 + stride * 0.03 - atk * 0.02;
      body.scale.set(sx, sy, 1);
      body.position.set(Math.sin(f.yaw) * atk * 0.28 * Math.min(1.4, f.scale), stride * 0.08 * f.scale + Math.max(0, idle) * 0.012, Math.cos(f.yaw) * atk * 0.28 * Math.min(1.4, f.scale));
      body.rotation.z = Math.sin(f.yaw) * 0.05 * f.walkBlend;
      // Boss qui prend son élan : il recule, se grandit et tremble de plus en plus
      f.chargeBlend += ((f.charging ? 1 : 0) - f.chargeBlend) * Math.min(1, dt * (f.charging ? 4 : 12));
      const c = f.chargeBlend;
      body.scale.x *= 1 + c * 0.06; body.scale.y *= 1 + c * 0.1;
      body.position.y += c * 0.15;
      body.position.z -= c * 0.45;
      body.rotation.z += c * (0.09 + Math.sin(f.time * 30) * 0.025 * c);
      if (model) {
        // En 3D : le personnage se tourne vraiment vers où il regarde, et marche
        if (mesh) mesh.rotation.y = f.yaw + model.front;
        walk.phase.value = f.phase;
        walk.amount.value = model.legs ? f.walkBlend : 0;    // les autres glissent sans bouger les jambes
        body.scale.z = body.scale.x;
      }
      // Touché : le personnage clignote en rouge vif
      if (mats[0]) mats[0].color.copy(f.baseColor).lerp(new THREE.Color("#ff3030"), f.hitT * 0.8);
    }

    shadow.scale.setScalar(1 - stride * 0.1);
    shadowMat.opacity = 0.6 * (1 - Math.min(1, Math.max(0, f.deadT)));

    if (f.deadT >= 0) {
      f.deadT += dt;
      const p = Math.min(1, f.deadT / 0.9);
      if (king) {
        body.rotation.x = -ease(p) * 1.5;
        body.position.y = -Math.max(0, f.deadT - 0.5) * 2.2;
      } else {
        // L'ennemi se dissout : il monte un peu en s'effaçant
        f.alpha = 1 - p; body.position.y += p * 0.35 * f.scale;
        body.scale.multiplyScalar(1 + p * 0.1);
      }
    }
  };

  group.userData.fig = f;
  return f;
}
