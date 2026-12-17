import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Eye, EyeOff, RotateCcw } from "lucide-react";

type CameraPresetKey = "overview" | "handi" | "platters" | "overhead";

interface CameraPreset {
  id: CameraPresetKey;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  description: string;
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: "overview",
    label: "Round Table",
    position: [0, 3.35, 5.1],
    target: [0, 0.45, 0],
    description: "Full A/C family round table set with copper handi & starters",
  },
  {
    id: "handi",
    label: "Chittimuthyalu Handi",
    position: [1.35, 2.15, 2.25],
    target: [0, 0.72, 0],
    description: "Hammered copper dum handi with saffron Chittimuthyalu rice",
  },
  {
    id: "platters",
    label: "Lollipop & 555",
    position: [-2.3, 1.95, 2.65],
    target: [-0.65, 0.55, 0.45],
    description: "Chicken Lollipop brass platter & sizzling Chicken 555 skillet",
  },
  {
    id: "overhead",
    label: "Top-Down Feast",
    position: [0.05, 5.65, 0.85],
    target: [0, 0.3, 0],
    description: "Bird's-eye spread across the carved rosewood dining table",
  },
];

// Reusable module-scope math objects (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyEuler = new THREE.Euler();
const _dummyScale = new THREE.Vector3();
const _riceColor = new THREE.Color();

function createWoodTableTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#3B2016";
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 380; i++) {
    const y = (i / 380) * 1024;
    const tone = 18 + Math.sin(i * 0.23) * 12;
    ctx.strokeStyle = `rgba(${45 + tone}, ${22 + tone * 0.6}, ${14 + tone * 0.4}, 0.35)`;
    ctx.lineWidth = 2 + (i % 5);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.012 + i * 0.3) * 7);
    }
    ctx.stroke();
  }

  // Concentric polish vignette
  const grad = ctx.createRadialGradient(512, 512, 80, 512, 512, 512);
  grad.addColorStop(0, "rgba(255, 214, 165, 0.08)");
  grad.addColorStop(0.7, "rgba(0, 0, 0, 0)");
  grad.addColorStop(1, "rgba(18, 8, 5, 0.42)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHammeredCopperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#B86637";
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 18) {
    for (let x = 0; x < 512; x += 18) {
      const jx = x + ((y / 18) % 2) * 9 + (Math.sin(x * 13 + y) * 2);
      const jy = y + Math.cos(y * 7 + x) * 2;
      const g = ctx.createRadialGradient(jx - 2, jy - 2, 1, jx, jy, 9);
      g.addColorStop(0, "rgba(255, 205, 160, 0.35)");
      g.addColorStop(0.6, "rgba(165, 82, 38, 0.25)");
      g.addColorStop(1, "rgba(90, 38, 18, 0.3)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(jx, jy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  grad.addColorStop(0, "rgba(10, 5, 3, 0.72)");
  grad.addColorStop(0.55, "rgba(10, 5, 3, 0.32)");
  grad.addColorStop(1, "rgba(10, 5, 3, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function RoyalTable3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>("overview");
  const [autoSpin, setAutoSpin] = useState(true);
  const [dockVisible, setDockVisible] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  const presetRef = useRef<CameraPresetKey>("overview");
  const transitionActiveRef = useRef(false);
  const autoSpinRef = useRef(true);
  const requestRenderRef = useRef<(() => void) | null>(null);

  const selectPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    presetRef.current = key;
    transitionActiveRef.current = true;
    requestRenderRef.current?.();
  };

  const toggleAutoSpin = () => {
    setAutoSpin((prev) => {
      const next = !prev;
      autoSpinRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL probe via GPU renderer string (never UA)
    const isSoftwareGl = (() => {
      const probe = document.createElement("canvas").getContext("webgl2");
      if (!probe) return true;
      const ext = probe.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension("WEBGL_lose_context")?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("Interactive 3D view is unavailable on this browser.");
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.width = "100%";
    canvasEl.style.height = "100%";
    canvasEl.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvasEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError("3D canvas paused — scroll or reload to restore.");
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRenderRef.current?.();
    };
    canvasEl.addEventListener("webglcontextlost", handleContextLost);
    canvasEl.addEventListener("webglcontextrestored", handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x180e0c);
    scene.fog = new THREE.FogExp2(0x180e0c, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 3.35, 5.1);

    const controls = new OrbitControls(camera, canvasEl);
    controls.target.set(0, 0.45, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.0;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minPolarAngle = 0.15;
    controls.enablePan = false;
    controls.update();

    controls.addEventListener("start", () => {
      transitionActiveRef.current = false;
    });

    // Studio warm key light + cool fill + rim + warm diya point light
    const hemiLight = new THREE.HemisphereLight(0xdbe8ff, 0x3b1f14, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe1b5, 2.3);
    keyLight.position.set(4.5, 7.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb677, 0.9);
    rimLight.position.set(-4.5, 3.6, -4.0);
    scene.add(rimLight);

    const diyaLight = new THREE.PointLight(0xffa447, 1.8, 4.5, 2);
    diyaLight.position.set(0.9, 1.0, -0.75);
    scene.add(diyaLight);

    // Textures & Materials (varying roughness & metalness across adjacent parts)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const woodTex = createWoodTableTexture();
    woodTex.anisotropy = maxAniso;
    const copperTex = createHammeredCopperTexture();
    copperTex.anisotropy = maxAniso;
    const shadowTex = createContactShadowTexture();

    const disposables: Array<{ dispose: () => void }> = [woodTex, copperTex, shadowTex];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    const rosewoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.34,
        metalness: 0.06,
      })
    );
    const darkWoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x26130d,
        roughness: 0.55,
        metalness: 0.05,
      })
    );
    const brassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4a448,
        metalness: 0.92,
        roughness: 0.22,
        anisotropy: 0.7,
        clearcoat: 0.3,
      })
    );
    const copperMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: copperTex,
        color: 0xd87a4a,
        metalness: 0.88,
        roughness: 0.26,
        clearcoat: 0.2,
      })
    );
    const runnerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b151e,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    const bananaLeafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2f6b29,
        roughness: 0.45,
        metalness: 0.04,
      })
    );
    const castIronMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e1b1a,
        roughness: 0.78,
        metalness: 0.45,
      })
    );
    const ceramicMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf4ede0,
        roughness: 0.16,
        metalness: 0.02,
        clearcoat: 0.85,
      })
    );
    const lollipopGlazeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x9e1b1b,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.65,
      })
    );
    const boneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6dac5,
        roughness: 0.6,
        metalness: 0.02,
      })
    );
    const foilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8dde3,
        roughness: 0.2,
        metalness: 0.94,
      })
    );
    const salanMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2651f,
        roughness: 0.28,
        metalness: 0.05,
      })
    );
    const raitaMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf6f3ea,
        roughness: 0.42,
        metalness: 0.0,
      })
    );
    const mintChutneyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b7a32,
        roughness: 0.4,
        metalness: 0.0,
      })
    );
    const naanMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9a86c,
        roughness: 0.76,
        metalness: 0.0,
      })
    );
    const flameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffb347,
      })
    );

    // Ground floor & soft contact shadow
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(14, 64)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1a100e,
          roughness: 0.85,
          metalness: 0.05,
        })
      )
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.1;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const contactShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(5.2, 5.2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.55,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.08;
    scene.add(contactShadow);

    // Master rotating showcase group (bottom-centered on floor)
    const tableSystem = new THREE.Group();
    scene.add(tableSystem);

    // 1. Composite Royal Round Rosewood Table (7 parts)
    const tableGroup = new THREE.Group();
    const tabletopY = 0.25;

    // Tabletop disc
    const tableTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.15, 2.15, 0.11, 64)),
      rosewoodMat
    );
    tableTop.position.y = tabletopY - 0.055;
    tableTop.receiveShadow = true;
    tableTop.castShadow = true;
    tableGroup.add(tableTop);

    // Brass bevelled edge ring
    const brassRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.155, 0.025, 16, 80)),
      brassMat
    );
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = tabletopY - 0.04;
    tableGroup.add(brassRim);

    // Turned central pedestal column (LatheGeometry)
    const pedestalPoints = [
      new THREE.Vector2(0.0, -1.35),
      new THREE.Vector2(0.45, -1.35),
      new THREE.Vector2(0.32, -1.18),
      new THREE.Vector2(0.24, -0.75),
      new THREE.Vector2(0.34, -0.45),
      new THREE.Vector2(0.22, -0.15),
      new THREE.Vector2(0.55, 0.0),
    ];
    const pedestalGeo = trackGeo(new THREE.LatheGeometry(pedestalPoints, 32));
    const pedestal = new THREE.Mesh(pedestalGeo, darkWoodMat);
    pedestal.position.y = tabletopY - 0.11;
    pedestal.castShadow = true;
    tableGroup.add(pedestal);

    // 4 splayed feet
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const foot = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 0.14, 0.92)),
        darkWoodMat
      );
      foot.position.set(Math.sin(angle) * 0.56, -1.03, Math.cos(angle) * 0.56);
      foot.rotation.y = angle;
      foot.castShadow = true;
      tableGroup.add(foot);
    }

    // Silk burgundy table runner strip (offset +0.02 above tabletop to prevent Z-fighting)
    const runner = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.74, 0.008, 4.18)),
      runnerMat
    );
    runner.position.y = tabletopY + 0.006;
    runner.receiveShadow = true;
    tableGroup.add(runner);

    tableSystem.add(tableGroup);

    // 2. Centerpiece Copper Chittimuthyalu Dum Handi (8 parts + InstancedMesh rice grains)
    const handiGroup = new THREE.Group();
    handiGroup.position.set(0, tabletopY + 0.01, 0);

    const handiProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.34, 0.0),
      new THREE.Vector2(0.54, 0.15),
      new THREE.Vector2(0.58, 0.34),
      new THREE.Vector2(0.46, 0.52),
      new THREE.Vector2(0.52, 0.57),
    ];
    const handiPot = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(handiProfile, 40)),
      copperMat
    );
    handiPot.castShadow = true;
    handiPot.receiveShadow = true;
    handiGroup.add(handiPot);

    // Brass rim collar
    const handiCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.5, 0.022, 12, 40)),
      brassMat
    );
    handiCollar.rotation.x = Math.PI / 2;
    handiCollar.position.y = 0.56;
    handiGroup.add(handiCollar);

    // Twin curved handles
    for (const side of [-1, 1]) {
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.52, 0.42, -0.1),
        new THREE.Vector3(side * 0.68, 0.45, 0),
        new THREE.Vector3(side * 0.52, 0.42, 0.1),
      ]);
      const handle = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(handleCurve, 14, 0.018, 8, false)),
        brassMat
      );
      handle.castShadow = true;
      handiGroup.add(handle);
    }

    // Steaming biryani mound inside handi
    const biryaniBase = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.47, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd99b26,
          roughness: 0.72,
          metalness: 0.02,
        })
      )
    );
    biryaniBase.scale.set(1, 0.42, 1);
    biryaniBase.position.y = 0.43;
    handiGroup.add(biryaniBase);

    // InstancedMesh aromatic Chittimuthyalu rice grains & saffron flecks (140 grains)
    const grainGeo = trackGeo(new THREE.CapsuleGeometry(0.014, 0.024, 4, 6));
    const grainMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5,
        metalness: 0.02,
      })
    );
    const grainCount = 140;
    const riceInstances = new THREE.InstancedMesh(grainGeo, grainMat, grainCount);
    const ricePalette = [0xf5d478, 0xfff3d1, 0xe29724, 0x8b4513, 0x3b7a32];
    for (let i = 0; i < grainCount; i++) {
      const r = Math.sqrt(Math.random()) * 0.41;
      const theta = Math.random() * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const moundH = 0.48 + (1 - (r / 0.42) ** 2) * 0.12;
      _dummyPos.set(x, moundH, z);
      _dummyEuler.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      _dummyQuat.setFromEuler(_dummyEuler);
      const s = 0.85 + Math.random() * 0.3;
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      riceInstances.setMatrixAt(i, _dummyMatrix);
      _riceColor.setHex(ricePalette[i % ricePalette.length]);
      riceInstances.setColorAt(i, _riceColor);
    }
    riceInstances.instanceMatrix.needsUpdate = true;
    if (riceInstances.instanceColor) riceInstances.instanceColor.needsUpdate = true;
    riceInstances.computeBoundingSphere();
    handiGroup.add(riceInstances);

    // Tilted copper lid resting on rim
    const lidGroup = new THREE.Group();
    const lidDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.49, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.32)),
      copperMat
    );
    lidDome.scale.set(1, 0.45, 1);
    lidGroup.add(lidDome);
    const lidKnob = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.035, 0.09, 16)),
      brassMat
    );
    lidKnob.position.y = 0.23;
    lidGroup.add(lidKnob);
    lidGroup.position.set(0.32, 0.52, -0.34);
    lidGroup.rotation.set(-0.45, 0.2, -0.58);
    handiGroup.add(lidGroup);

    tableSystem.add(handiGroup);

    // 3. Chicken Lollipop Brass Thali Platter (left front)
    const lollipopGroup = new THREE.Group();
    lollipopGroup.position.set(-1.12, tabletopY + 0.015, 0.58);

    const brassPlate = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.48, 0.43, 0.035, 36)),
      brassMat
    );
    brassPlate.position.y = 0.0175;
    brassPlate.castShadow = true;
    brassPlate.receiveShadow = true;
    lollipopGroup.add(brassPlate);

    const leafBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.41, 0.41, 0.008, 24)),
      bananaLeafMat
    );
    leafBase.position.y = 0.04;
    lollipopGroup.add(leafBase);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const lolli = new THREE.Group();
      const meat = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.095, 14, 12)),
        lollipopGlazeMat
      );
      meat.scale.set(1.15, 0.9, 1.15);
      meat.position.y = 0.085;
      lolli.add(meat);

      const bone = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.018, 0.024, 0.19, 10)),
        boneMat
      );
      bone.position.y = 0.2;
      lolli.add(bone);

      const foilTip = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.026, 0.021, 0.06, 10)),
        foilMat
      );
      foilTip.position.y = 0.28;
      lolli.add(foilTip);

      lolli.position.set(Math.cos(a) * 0.17, 0.035, Math.sin(a) * 0.17);
      lolli.rotation.set(Math.sin(a) * 0.28, a, -Math.cos(a) * 0.28);
      lolli.castShadow = true;
      lollipopGroup.add(lolli);
    }
    tableSystem.add(lollipopGroup);

    // 4. Chicken 555 Cast-Iron Skillet (right front)
    const skilletGroup = new THREE.Group();
    skilletGroup.position.set(1.12, tabletopY + 0.015, 0.56);

    const panBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.42, 0.36, 0.08, 32)),
      castIronMat
    );
    panBody.position.y = 0.04;
    panBody.castShadow = true;
    panBody.receiveShadow = true;
    skilletGroup.add(panBody);

    const panHandle = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.03, 0.065)),
      castIronMat
    );
    panHandle.position.set(0.52, 0.07, 0);
    panHandle.rotation.z = 0.12;
    skilletGroup.add(panHandle);

    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.17;
      const strip = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.045, 0.1, 6, 10)),
        lollipopGlazeMat
      );
      strip.position.set(Math.cos(a) * r, 0.095, Math.sin(a) * r);
      strip.rotation.set(Math.PI / 2 - 0.25, a, 0.3);
      strip.castShadow = true;
      skilletGroup.add(strip);
    }
    tableSystem.add(skilletGroup);

    // 5. Butter Naan Brass Basket + 3 Katori Gravy/Raita Bowls + Brass Diya Lamp
    const naanGroup = new THREE.Group();
    naanGroup.position.set(-0.98, tabletopY + 0.015, -0.82);
    const basket = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.26, 0.14, 24)),
      brassMat
    );
    basket.position.y = 0.07;
    basket.castShadow = true;
    naanGroup.add(basket);
    for (let i = 0; i < 3; i++) {
      const naan = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16)),
        naanMat
      );
      naan.scale.set(1.25, 1, 0.78);
      naan.position.set((i - 1) * 0.06, 0.15 + i * 0.02, (i - 1) * 0.03);
      naan.rotation.set(0.18, i * 0.4, 0.22);
      naan.castShadow = true;
      naanGroup.add(naan);
    }
    tableSystem.add(naanGroup);

    const bowlConfigs = [
      { pos: [0, 1.05], fill: salanMat },
      { pos: [-0.46, 1.2], fill: raitaMat },
      { pos: [0.46, 1.2], fill: mintChutneyMat },
    ];
    for (const cfg of bowlConfigs) {
      const bowl = new THREE.Group();
      bowl.position.set(cfg.pos[0], tabletopY + 0.015, cfg.pos[1]);
      const cup = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.13, 0.11, 24)),
        brassMat
      );
      cup.position.y = 0.055;
      cup.castShadow = true;
      bowl.add(cup);
      const contents = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.165, 0.165, 0.015, 24)),
        cfg.fill
      );
      contents.position.y = 0.105;
      bowl.add(contents);
      tableSystem.add(bowl);
    }

    // Two ceramic family dinner plates on left & right seats
    for (const xPos of [-1.45, 1.45]) {
      const plate = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.34, 0.27, 0.028, 32)),
        ceramicMat
      );
      plate.position.set(xPos, tabletopY + 0.028, -0.15);
      plate.castShadow = true;
      plate.receiveShadow = true;
      tableSystem.add(plate);
    }

    // Brass table diya lamp (back right)
    const diyaGroup = new THREE.Group();
    diyaGroup.position.set(0.9, tabletopY + 0.015, -0.75);
    const diyaBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.13, 0.16, 20)),
      brassMat
    );
    diyaBase.position.y = 0.08;
    diyaGroup.add(diyaBase);
    const diyaCup = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.15, 0.07, 0.06, 20)),
      brassMat
    );
    diyaCup.position.y = 0.18;
    diyaGroup.add(diyaCup);
    const flame = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.028, 0.09, 10)),
      flameMat
    );
    flame.position.y = 0.25;
    diyaGroup.add(flame);
    tableSystem.add(diyaGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Render loop & software-WebGL pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(dt: number, elapsed: number) {
      if (autoSpinRef.current && !transitionActiveRef.current) {
        tableSystem.rotation.y += dt * 0.18;
      }

      // Subtle candle flame breathe
      const flicker = 1 + Math.sin(elapsed * 7.5) * 0.08;
      flame.scale.set(1, flicker, 1);
      diyaLight.intensity = 1.7 + Math.sin(elapsed * 6.2) * 0.18;

      if (transitionActiveRef.current) {
        const preset = CAMERA_PRESETS.find((p) => p.id === presetRef.current) ?? CAMERA_PRESETS[0];
        _camGoalPos.set(preset.position[0], preset.position[1], preset.position[2]);
        _camGoalTarget.set(preset.target[0], preset.target[1], preset.target[2]);

        const alpha = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(_camGoalPos, alpha);
        controls.target.lerp(_camGoalTarget, alpha);

        if (camera.position.distanceTo(_camGoalPos) < 0.025) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          transitionActiveRef.current = false;
        }
      }

      controls.update();
    }

    const startTime = performance.now();
    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      stepScene(dt, elapsed);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    requestRenderRef.current = () => {
      if (disposed) return;
      stepScene(0.016, (performance.now() - startTime) / 1000);
      renderer.render(scene, camera);
    };

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener("webglcontextlost", handleContextLost);
      canvasEl.removeEventListener("webglcontextrestored", handleContextRestored);
      controls.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const currentPreset = CAMERA_PRESETS.find((p) => p.id === activePreset) ?? CAMERA_PRESETS[0];

  return (
    <div className="relative w-full h-[540px] md:h-[620px] rounded-xl overflow-hidden bg-[#180E0C] border border-[#D4A146]/25">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#180E0C] p-8 text-center">
          <p className="text-sm text-[#F5E9D3]">{webglError}</p>
        </div>
      )}

      {/* Minimal Top-Left Title Overlay (solid/rgba surface, zero backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
        <div className="bg-[#180E0C]/90 border border-[#D4A146]/25 rounded-lg px-4 py-2.5 max-w-md">
          <p className="text-xs font-medium text-[#D4A146]">Interactive 3D Dining Table</p>
          <p className="text-sm text-[#FAF6EE] mt-0.5">{currentPreset.description}</p>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[780px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockVisible((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg bg-[#241512]/95 border border-b-0 border-[#D4A146]/30 text-xs font-medium text-[#F5E9D3] hover:text-[#D4A146] transition-colors whitespace-nowrap shrink-0"
        >
          {dockVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{dockVisible ? "Hide Controls" : "Show Controls"}</span>
        </button>

        {dockVisible && (
          <div className="w-full bg-[#241512]/95 border border-[#D4A146]/30 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activePreset === preset.id
                      ? "bg-[#B8862D] text-[#180E0C]"
                      : "bg-[#331F1B] text-[#F5E9D3] hover:bg-[#442923]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleAutoSpin}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoSpin
                    ? "bg-[#7A1C24] text-[#FAF6EE]"
                    : "bg-[#331F1B] text-[#F5E9D3] hover:bg-[#442923]"
                }`}
              >
                {autoSpin ? "Pause Rotation" : "Auto Rotate"}
              </button>
              <button
                type="button"
                onClick={() => selectPreset("overview")}
                aria-label="Reset camera view"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#331F1B] text-xs font-medium text-[#F5E9D3] hover:bg-[#442923] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
