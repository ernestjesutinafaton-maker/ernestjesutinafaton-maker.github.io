/*
  Le style « gravure à l'encre » : noir et blanc, trame de petits points (comme une vieille impression).
  On l'ajoute aux matières 3D (plateau, éclats, roi) ; les dessins des ennemis et les attaques colorées
  n'en sont pas touchés. Les couleurs vives (rouge d'un coup reçu…) sont gardées telles quelles.
*/
import * as THREE from "../../lib/three/three.module.js";

// Taille d'un point de trame, en pixels d'écran (mise à jour par monde.js selon l'écran)
export const inkCell = { value: 4 };

export function inkify(material, { bias = 0, contrast = 1 } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCell = inkCell;
    shader.uniforms.uBias = { value: bias };
    shader.uniforms.uContrast = { value: contrast };
    shader.fragmentShader = "uniform float uCell; uniform float uBias; uniform float uContrast;\n" + shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      `#include <dithering_fragment>
      {
        vec3 src = gl_FragColor.rgb;
        float L = pow(clamp(dot(src, vec3(0.299, 0.587, 0.114)) * uContrast + uBias, 0.0, 1.0), 0.4545);
        // Trame inclinée à 45° : un point noir dont la taille grandit avec l'ombre
        vec2 p = gl_FragCoord.xy / uCell;
        vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p;
        float d = length(fract(q) - 0.5);
        float rad = pow(1.0 - L, 0.85) * 0.78;
        float ink = smoothstep(rad + 0.07, rad - 0.07, d);
        vec3 halftone = mix(vec3(0.86, 0.85, 0.82), vec3(0.006, 0.006, 0.008), ink);
        float sat = max(src.r, max(src.g, src.b)) - min(src.r, min(src.g, src.b));
        gl_FragColor.rgb = mix(halftone, src, smoothstep(0.12, 0.35, sat));
      }`
    );
  };
  material.customProgramCacheKey = () => `ink-${bias}-${contrast}`;
  material.needsUpdate = true;
  return material;
}

/* Le contour blanc « autocollant » autour d'une pièce : une copie un peu enflée, vue de l'intérieur */
export function stickerOutline(geometry, thickness = 0.025, color = "#e9e7e1") {
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  mat.userData.boosted = true;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       transformed += normalize(normal) * ${thickness.toFixed(4)};`
    );
  };
  mat.customProgramCacheKey = () => `sticker-${thickness}`;
  return new THREE.Mesh(geometry, mat);
}

/*
  La courbure : le monde est une petite planète. Tout ce qui s'éloigne de la caméra descend en arc de cercle.
  On modifie une fois pour toutes le morceau de code (le « chunk ») qui place chaque point à l'écran,
  sauf pour les ombres, qui restent dessinées à plat.
*/
export const BEND = 0.009;
if (!THREE.ShaderChunk.project_vertex_flat) {
  THREE.ShaderChunk.project_vertex_flat = THREE.ShaderChunk.project_vertex;
  THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(
    "gl_Position = projectionMatrix * mvPosition;",
    `mvPosition.y -= ${BEND.toFixed(5)} * (mvPosition.x * mvPosition.x + mvPosition.z * mvPosition.z);
     gl_Position = projectionMatrix * mvPosition;`
  );
  for (const id of ["depth", "distanceRGBA"]) {
    const s = THREE.ShaderLib[id];
    if (s) s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex_flat>");
  }
}
