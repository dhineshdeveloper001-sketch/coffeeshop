import type * as THREE_NS from "three";

export interface CoffeeCupRig {
  group: THREE_NS.Group;
  cremaMesh: THREE_NS.Mesh;
  foamMesh: THREE_NS.Mesh;
  cremaUniforms: { uTime: { value: number }; uFoamMix: { value: number } };
  steamPoints: THREE_NS.Points;
  steamSpeeds: Float32Array;
  dispose: () => void;
}

export interface BeanData {
  basePos: [number, number, number];
  speed: number;
  phase: number;
  rot: [number, number, number];
  rotSpeed: [number, number, number];
  scale: number;
}

export interface InstancedBeansRig {
  group: THREE_NS.Group;
  shellMesh: THREE_NS.InstancedMesh;
  seamMesh: THREE_NS.InstancedMesh;
  beans: BeanData[];
  updateMatrix: (
    index: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    s: number,
  ) => void;
  commit: () => void;
  dispose: () => void;
}

/**
 * High-performance procedural ceramic espresso cup, saucer, sculpted handle,
 * brushed brass accents, GLSL swirling crema/microfoam shader, and soft steam.
 * Optimized radial segments for smooth 60fps rendering on desktop & mobile.
 */
export function createCoffeeCupRig(THREE: typeof THREE_NS): CoffeeCupRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const stonewareMat = new THREE.MeshStandardMaterial({
    color: 0x2a201b,
    roughness: 0.54,
    metalness: 0.16,
  });
  const innerGlazeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c23,
    roughness: 0.34,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc18a52,
    roughness: 0.24,
    metalness: 0.88,
  });
  disposables.push(stonewareMat, innerGlazeMat, brassMat);

  // 1. Sculpted Saucer (40 radial segments — crisp silhouette, ~45% fewer tris)
  const saucerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(1.48, 0.08),
    new THREE.Vector2(1.78, 0.22),
    new THREE.Vector2(1.76, 0.27),
    new THREE.Vector2(1.46, 0.17),
    new THREE.Vector2(0.86, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerPts, 40);
  const saucer = new THREE.Mesh(saucerGeo, stonewareMat);
  group.add(saucer);
  disposables.push(saucerGeo);

  // Subtle brass inlay ring on saucer
  const saucerRingGeo = new THREE.TorusGeometry(1.48, 0.014, 8, 44);
  const saucerRing = new THREE.Mesh(saucerRingGeo, brassMat);
  saucerRing.rotation.x = Math.PI / 2;
  saucerRing.position.y = 0.18;
  group.add(saucerRing);
  disposables.push(saucerRingGeo);

  // 2. Cup Outer Body
  const cupOuterPts = [
    new THREE.Vector2(0.0, 0.09),
    new THREE.Vector2(0.64, 0.09),
    new THREE.Vector2(0.84, 0.34),
    new THREE.Vector2(1.04, 0.92),
    new THREE.Vector2(1.12, 1.44),
    new THREE.Vector2(1.09, 1.5),
  ];
  const cupOuterGeo = new THREE.LatheGeometry(cupOuterPts, 44);
  const cupOuter = new THREE.Mesh(cupOuterGeo, stonewareMat);
  group.add(cupOuter);
  disposables.push(cupOuterGeo);

  // Cup Inner Wall
  const cupInnerPts = [
    new THREE.Vector2(1.09, 1.5),
    new THREE.Vector2(1.0, 1.5),
    new THREE.Vector2(0.95, 1.38),
    new THREE.Vector2(0.88, 0.88),
    new THREE.Vector2(0.72, 0.36),
    new THREE.Vector2(0.0, 0.24),
  ];
  const cupInnerGeo = new THREE.LatheGeometry(cupInnerPts, 40);
  const cupInner = new THREE.Mesh(cupInnerGeo, innerGlazeMat);
  group.add(cupInner);
  disposables.push(cupInnerGeo);

  // Brushed brass lip rim
  const rimGeo = new THREE.TorusGeometry(1.045, 0.022, 10, 44);
  const rim = new THREE.Mesh(rimGeo, brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.49;
  group.add(rim);
  disposables.push(rimGeo);

  // 3. Ergonomic Sculpted Handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.99, 1.24, 0),
    new THREE.Vector3(1.48, 1.22, 0),
    new THREE.Vector3(1.56, 0.72, 0),
    new THREE.Vector3(1.24, 0.44, 0),
    new THREE.Vector3(0.84, 0.46, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 22, 0.088, 10, false);
  const handle = new THREE.Mesh(handleGeo, stonewareMat);
  group.add(handle);
  disposables.push(handleGeo);

  // 4. Custom GLSL Swirling Espresso Crema -> Microfoam Shader
  const cremaUniforms = {
    uTime: { value: 0 },
    uFoamMix: { value: 0.22 },
  };
  const cremaGeo = new THREE.CircleGeometry(0.96, 36);
  const cremaMat = new THREE.ShaderMaterial({
    uniforms: cremaUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uFoamMix;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);

        float swirl1 = sin(a * 3.0 + r * 9.0 - uTime * 0.5) * 0.5 + 0.5;
        float swirl2 = cos(a * 5.0 - r * 11.0 + uTime * 0.35) * 0.5 + 0.5;

        vec3 darkEspresso = vec3(0.11, 0.055, 0.03);
        vec3 cremaAmber = vec3(0.76, 0.54, 0.32);
        vec3 microfoam = vec3(0.95, 0.89, 0.78);

        float edge = smoothstep(0.42, 0.96, r);
        vec3 base = mix(darkEspresso, cremaAmber, swirl1 * 0.58 + edge * 0.52);
        base = mix(base, microfoam, smoothstep(0.75, 1.0, r) * 0.28 + swirl2 * 0.08);

        float heartX = abs(p.x) * 1.15;
        float heartY = p.y - 0.12 + sqrt(max(0.0, heartX)) * 0.42;
        float heart = 1.0 - smoothstep(0.32, 0.46, length(vec2(p.x, heartY)));
        vec3 finalCol = mix(base, microfoam, heart * uFoamMix * 0.92);

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
  const cremaMesh = new THREE.Mesh(cremaGeo, cremaMat);
  cremaMesh.rotation.x = -Math.PI / 2;
  cremaMesh.position.y = 1.32;
  group.add(cremaMesh);
  disposables.push(cremaGeo, cremaMat);

  // Subtle rim foam collar
  const foamGeo = new THREE.TorusGeometry(0.93, 0.025, 8, 40);
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xe6d3b3,
    roughness: 0.7,
    metalness: 0.02,
    transparent: true,
    opacity: 0.65,
  });
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.rotation.x = Math.PI / 2;
  foamMesh.position.y = 1.325;
  group.add(foamMesh);
  disposables.push(foamGeo, foamMat);

  // 5. Silky wispy steam puffs (soft radial CanvasTexture)
  const steamCanvas = document.createElement("canvas");
  steamCanvas.width = 48;
  steamCanvas.height = 48;
  const sCtx = steamCanvas.getContext("2d");
  if (sCtx) {
    const grad = sCtx.createRadialGradient(24, 24, 1, 24, 24, 23);
    grad.addColorStop(0, "rgba(242, 233, 216, 0.5)");
    grad.addColorStop(0.5, "rgba(242, 233, 216, 0.16)");
    grad.addColorStop(1, "rgba(242, 233, 216, 0)");
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 48, 48);
  }
  const steamTex = new THREE.CanvasTexture(steamCanvas);

  const steamCount = 16;
  const steamPos = new Float32Array(steamCount * 3);
  const steamSpeeds = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const rad = Math.random() * 0.48;
    steamPos[i * 3] = Math.cos(theta) * rad;
    steamPos[i * 3 + 1] = 1.48 + Math.random() * 1.9;
    steamPos[i * 3 + 2] = Math.sin(theta) * rad;
    steamSpeeds[i] = 0.0045 + Math.random() * 0.004;
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
  const steamMat = new THREE.PointsMaterial({
    map: steamTex,
    size: 0.95,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  group.add(steamPoints);
  disposables.push(steamGeo, steamMat, steamTex);

  return {
    group,
    cremaMesh,
    foamMesh,
    cremaUniforms,
    steamPoints,
    steamSpeeds,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * GPU-instanced roasted coffee beans: ONLY 2 draw calls for any number of beans!
 */
export function createInstancedBeans(
  THREE: typeof THREE_NS,
  count: number,
): InstancedBeansRig {
  const group = new THREE.Group();

  const beanGeo = new THREE.SphereGeometry(0.14, 12, 10);
  beanGeo.scale(1.0, 0.62, 1.42);

  const seamGeo = new THREE.CapsuleGeometry(0.015, 0.24, 4, 8);
  seamGeo.rotateX(Math.PI / 2);
  seamGeo.translate(0, 0.055, 0);

  const beanMat = new THREE.MeshStandardMaterial({
    color: 0x3f2617,
    roughness: 0.38,
    metalness: 0.16,
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: 0x160c07,
    roughness: 0.85,
  });

  const shellMesh = new THREE.InstancedMesh(beanGeo, beanMat, count);
  const seamMesh = new THREE.InstancedMesh(seamGeo, seamMat, count);
  shellMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  seamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  group.add(shellMesh);
  group.add(seamMesh);

  const beans: BeanData[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
    const radius = 2.0 + (i % 5) * 0.52;
    const x = Math.cos(angle) * radius;
    const y = (Math.sin(i * 1.9) * 1.9) + ((i % 3) - 1) * 0.35;
    const z = Math.sin(angle) * (radius * 0.72) - 0.2;
    const scale = 0.68 + (i % 5) * 0.15;

    const bean: BeanData = {
      basePos: [x, y, z],
      speed: 0.35 + (i % 4) * 0.14,
      phase: i * 1.13,
      rot: [i * 0.5, i * 0.9, i * 0.3],
      rotSpeed: [0.004 + (i % 3) * 0.002, 0.005 + (i % 2) * 0.0025, 0.0015],
      scale,
    };
    beans.push(bean);

    dummy.position.set(x, y, z);
    dummy.rotation.set(bean.rot[0], bean.rot[1], bean.rot[2]);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    shellMesh.setMatrixAt(i, dummy.matrix);
    seamMesh.setMatrixAt(i, dummy.matrix);
  }

  shellMesh.instanceMatrix.needsUpdate = true;
  seamMesh.instanceMatrix.needsUpdate = true;

  const updateMatrix = (
    index: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    s: number,
  ) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    shellMesh.setMatrixAt(index, dummy.matrix);
    seamMesh.setMatrixAt(index, dummy.matrix);
  };

  const commit = () => {
    shellMesh.instanceMatrix.needsUpdate = true;
    seamMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    shellMesh,
    seamMesh,
    beans,
    updateMatrix,
    commit,
    dispose: () => {
      beanGeo.dispose();
      seamGeo.dispose();
      beanMat.dispose();
      seamMat.dispose();
      shellMesh.dispose();
      seamMesh.dispose();
    },
  };
}
