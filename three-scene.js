// ============================================================================
//  4K THREE.JS 3D ENGINE — Infinity ∞, 143, Names, Blooming Bouquet & 3D Gallery
// ============================================================================

(function () {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x11030c, 0.018);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);
  camera.position.set(0, 0, 10.5);

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 720 ? 68 : 50;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", handleResize);
  handleResize();

  // ---- Rich Romantic Lighting ----
  const ambientLight = new THREE.AmbientLight(0xffd6e7, 0.75);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0xff5c97, 2.2, 45);
  keyLight.position.set(4, 6, 8);
  scene.add(keyLight);

  const goldRimLight = new THREE.PointLight(0xffcf7d, 1.7, 40);
  goldRimLight.position.set(-6, 4, 5);
  scene.add(goldRimLight);

  const violetFillLight = new THREE.PointLight(0xc27bff, 1.1, 40);
  violetFillLight.position.set(0, -5, 6);
  scene.add(violetFillLight);

  // ---- Crisp Procedural Textures ----
  function createGlowSprite() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0.0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,240,248,0.88)");
    g.addColorStop(0.45, "rgba(255,130,180,0.35)");
    g.addColorStop(1.0, "rgba(255,77,141,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }
  const glowSprite = createGlowSprite();

  // ---- Deep Starfield Backdrop ----
  const STAR_COUNT = 900;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 18 + Math.random() * 45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPos[i * 3 + 2] = r * Math.cos(phi) - 10;

    const c = new THREE.Color().setHSL(0.9 + Math.random() * 0.16, 0.75, 0.65 + Math.random() * 0.3);
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.18,
      map: glowSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(starField);

  // ---- Morphing Particle System (11,000 luminous particles) ----
  const P_COUNT = 11000;
  const rand = Math.random;

  function sampleTextToPoints(text, fontSpec, scaleX, scaleY, yOffset, zDepth) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 360;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = fontSpec;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, c.width / 2, c.height / 2);

    const img = ctx.getImageData(0, 0, c.width, c.height).data;
    const pts = [];
    for (let y = 0; y < c.height; y += 3) {
      for (let x = 0; x < c.width; x += 3) {
        if (img[(y * c.width + x) * 4 + 3] > 110) {
          pts.push([
            ((x - c.width / 2) / 92) * scaleX,
            (-(y - c.height / 2) / 92) * scaleY + yOffset
          ]);
        }
      }
    }
    const arr = new Float32Array(P_COUNT * 3);
    if (!pts.length) return arr;
    for (let i = 0; i < P_COUNT; i++) {
      const p = pts[Math.floor((i / P_COUNT) * pts.length)];
      arr[i * 3] = p[0] + (rand() - 0.5) * 0.06;
      arr[i * 3 + 1] = p[1] + (rand() - 0.5) * 0.06;
      arr[i * 3 + 2] = (rand() - 0.5) * zDepth;
    }
    return arr;
  }

  function buildInfinityTarget() {
    const arr = new Float32Array(P_COUNT * 3);
    for (let i = 0; i < P_COUNT; i++) {
      if (i < P_COUNT * 0.72) {
        // 3D Twisted Infinity Ribbon (Lemniscate of Bernoulli)
        const t = rand() * Math.PI * 2;
        const denom = 1 + Math.sin(t) * Math.sin(t);
        const tubeAngle = rand() * Math.PI * 2;
        const tubeR = 0.24 * Math.sqrt(rand());
        const x = (4.6 * Math.cos(t)) / denom + Math.cos(tubeAngle) * tubeR;
        const y = (4.6 * Math.sin(t) * Math.cos(t)) / denom + Math.sin(tubeAngle) * tubeR;
        const z = Math.sin(t * 2) * 0.55 + Math.sin(tubeAngle) * tubeR * 0.8;
        arr[i * 3] = x;
        arr[i * 3 + 1] = y + 0.2;
        arr[i * 3 + 2] = z;
      } else {
        // Inner floating heart + halo sparks
        const h = rand() * Math.PI * 2;
        const k = 0.75 + Math.sqrt(rand()) * 0.25;
        const hx = 0.08 * 16 * Math.pow(Math.sin(h), 3) * k;
        const hy =
          0.08 *
            (13 * Math.cos(h) - 5 * Math.cos(2 * h) - 2 * Math.cos(3 * h) - Math.cos(4 * h)) *
            k +
          0.25;
        arr[i * 3] = hx;
        arr[i * 3 + 1] = hy;
        arr[i * 3 + 2] = (rand() - 0.5) * 0.45;
      }
    }
    return arr;
  }

  function buildHeartTarget() {
    const arr = new Float32Array(P_COUNT * 3);
    for (let i = 0; i < P_COUNT; i++) {
      if (i < P_COUNT * 0.75) {
        const h = rand() * Math.PI * 2;
        const k = 0.72 + Math.sqrt(rand()) * 0.3;
        arr[i * 3] = 0.21 * 16 * Math.pow(Math.sin(h), 3) * k;
        arr[i * 3 + 1] =
          0.21 *
            (13 * Math.cos(h) - 5 * Math.cos(2 * h) - 2 * Math.cos(3 * h) - Math.cos(4 * h)) *
            k +
          0.45;
        arr[i * 3 + 2] = (rand() - 0.5) * 1.1;
      } else {
        // Surrounding Infinity aura
        const t = rand() * Math.PI * 2;
        const d = 1 + Math.sin(t) * Math.sin(t);
        arr[i * 3] = (5.4 * Math.cos(t)) / d + (rand() - 0.5) * 0.2;
        arr[i * 3 + 1] = (5.4 * Math.sin(t) * Math.cos(t)) / d + (rand() - 0.5) * 0.2 + 0.1;
        arr[i * 3 + 2] = (rand() - 0.5) * 0.9 - 0.6;
      }
    }
    return arr;
  }

  function buildRingTarget() {
    const arr = new Float32Array(P_COUNT * 3);
    for (let i = 0; i < P_COUNT; i++) {
      const a = rand() * Math.PI * 2;
      const r = 4.6 + rand() * 5.2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (rand() - 0.5) * 7.5;
      arr[i * 3 + 2] = Math.sin(a) * r - 4.5;
    }
    return arr;
  }

  function buildCrownTarget() {
    const arr = new Float32Array(P_COUNT * 3);
    // 5-peak royal crown + "N" in center
    const nPts = sampleTextToPoints("N", "bold 200px Georgia, serif", 0.9, 0.9, -1.2, 0.35);
    for (let i = 0; i < P_COUNT; i++) {
      if (i < P_COUNT * 0.62) {
        const u = (i / (P_COUNT * 0.62)) * 2 - 1; // -1 to 1
        const x = u * 3.1;
        const baseBand = -0.25 + Math.sin(u * 3) * 0.08 + (rand() - 0.5) * 0.22;
        const peak = Math.pow(Math.abs(Math.cos(u * Math.PI * 2)), 2.2) * 1.9;
        const y = rand() > 0.35 ? baseBand + rand() * peak : baseBand;
        arr[i * 3] = x;
        arr[i * 3 + 1] = y + 1.05;
        arr[i * 3 + 2] = Math.cos(u * 1.3) * 0.55 + (rand() - 0.5) * 0.25;
      } else {
        arr[i * 3] = nPts[i * 3];
        arr[i * 3 + 1] = nPts[i * 3 + 1];
        arr[i * 3 + 2] = nPts[i * 3 + 2];
      }
    }
    return arr;
  }

  const TARGETS = {
    infinity: buildInfinityTarget(),
    heart: buildHeartTarget(),
    ring: buildRingTarget(),
    "143": sampleTextToPoints("1 4 3", "bold 240px Georgia, serif", 1.15, 1.15, 0.25, 0.65),
    "I LOVE U": sampleTextToPoints("I ♥ YOU", "bold 190px Georgia, serif", 1.15, 1.15, 0.25, 0.6),
    NAVYA: sampleTextToPoints("NAVYA", "bold 210px Georgia, serif", 1.15, 1.15, 0.25, 0.65),
    CHINNU: sampleTextToPoints("CHINNU", "bold 190px Georgia, serif", 1.12, 1.12, 0.25, 0.65),
    BANGARU: sampleTextToPoints("BANGARU", "bold 168px Georgia, serif", 1.12, 1.12, 0.25, 0.65),
    "MY QUEEN": sampleTextToPoints("MY QUEEN", "bold 155px Georgia, serif", 1.12, 1.12, 0.25, 0.65),
    CROWN: buildCrownTarget()
  };

  const pPos = new Float32Array(P_COUNT * 3);
  const pCol = new Float32Array(P_COUNT * 3);
  const palette = [
    new THREE.Color(0xff4d8d), // Vivid rose
    new THREE.Color(0xff94bd), // Soft blush
    new THREE.Color(0xffd08a), // Champagne gold
    new THREE.Color(0xff6b81), // Coral pink
    new THREE.Color(0xf6c5ff)  // Pearl lavender
  ];
  for (let i = 0; i < P_COUNT; i++) {
    pPos[i * 3] = (rand() - 0.5) * 32;
    pPos[i * 3 + 1] = (rand() - 0.5) * 26;
    pPos[i * 3 + 2] = (rand() - 0.5) * 26;
    const base = palette[i % palette.length].clone();
    base.offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.12);
    pCol[i * 3] = base.r;
    pCol[i * 3 + 1] = base.g;
    pCol[i * 3 + 2] = base.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.105,
    map: glowSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const particleSystem = new THREE.Points(pGeo, pMat);
  scene.add(particleSystem);

  // ---- 3D Tumbling Rose Petals (Actual Curved 3D Mesh Petals) ----
  const PETAL_COUNT = 95;
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.18, 0.12, 0.22, 0.34, 0, 0.42);
  petalShape.bezierCurveTo(-0.22, 0.34, -0.18, 0.12, 0, 0);
  const fallingPetalGeo = new THREE.ShapeGeometry(petalShape, 8);
  // Gently cup the falling petal vertices
  const fpAttr = fallingPetalGeo.attributes.position;
  for (let i = 0; i < fpAttr.count; i++) {
    const px = fpAttr.getX(i);
    const py = fpAttr.getY(i);
    fpAttr.setZ(i, (px * px + (py - 0.2) * (py - 0.2)) * 0.65);
  }
  fallingPetalGeo.computeVertexNormals();

  const fallingPetals = [];
  const petalColors = [0xff4d8d, 0xff85b3, 0xffb8d2, 0xd81b60, 0xffd08a];
  const petalGroup = new THREE.Group();
  for (let i = 0; i < PETAL_COUNT; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: petalColors[i % petalColors.length],
      emissive: petalColors[i % petalColors.length],
      emissiveIntensity: 0.22,
      roughness: 0.45,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(fallingPetalGeo, mat);
    m.position.set((rand() - 0.5) * 22, rand() * 18 - 9, (rand() - 0.5) * 12);
    m.scale.setScalar(0.55 + rand() * 0.65);
    m.rotation.set(rand() * 6, rand() * 6, rand() * 6);
    petalGroup.add(m);
    fallingPetals.push({
      mesh: m,
      vy: 0.012 + rand() * 0.018,
      vx: (rand() - 0.5) * 0.006,
      rx: (rand() - 0.5) * 0.028,
      ry: (rand() - 0.5) * 0.028,
      phase: rand() * Math.PI * 2
    });
  }
  scene.add(petalGroup);

  // ---- Sculpted 3D Blooming Flower Bouquet ----
  const bouquetGroup = new THREE.Group();
  const flowerEntries = [];

  // Sculpted cupped rose petal geometry
  const rosePetalGeo = new THREE.SphereGeometry(0.48, 16, 12, 0, Math.PI * 1.1, 0, Math.PI * 0.65);
  const stemGeo = new THREE.CylinderGeometry(0.028, 0.042, 1, 10);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.22, 0.25, 0.2, 0.65, 0, 0.92);
  leafShape.bezierCurveTo(-0.2, 0.65, -0.22, 0.25, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);

  const rosePalettes = [
    { petal: 0xe91e63, emissive: 0x880e4f, core: 0xffd54f }, // Deep royal rose
    { petal: 0xff5c97, emissive: 0x9c164b, core: 0xffe082 }, // Blush pink
    { petal: 0xff94bd, emissive: 0x8f2958, core: 0xffd08a }, // Soft peony
    { petal: 0xff3b5c, emissive: 0x7d0924, core: 0xffca28 }, // Velvet crimson
    { petal: 0xffd08a, emissive: 0x8c5a14, core: 0xffffff }, // Champagne gold rose
    { petal: 0xfff0f5, emissive: 0x6b3a4f, core: 0xffd54f }  // Pearl white rose
  ];

  function createSculptedFlower(palIndex, scaleFactor) {
    const flower = new THREE.Group();
    const pal = rosePalettes[palIndex % rosePalettes.length];

    const petalMat = new THREE.MeshStandardMaterial({
      color: pal.petal,
      emissive: pal.emissive,
      emissiveIntensity: 0.25,
      roughness: 0.38,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    // 3 concentric whorls of cupped rose petals
    const whorls = [
      { count: 9, radius: 0.42, tilt: 1.05, scale: 0.95, y: 0.0 },
      { count: 7, radius: 0.27, tilt: 0.72, scale: 0.75, y: 0.08 },
      { count: 5, radius: 0.14, tilt: 0.38, scale: 0.55, y: 0.15 }
    ];

    const whorlGroups = [];
    whorls.forEach((w, wi) => {
      const wg = new THREE.Group();
      for (let j = 0; j < w.count; j++) {
        const a = (j / w.count) * Math.PI * 2 + wi * 0.45;
        const p = new THREE.Mesh(rosePetalGeo, petalMat);
        p.scale.set(w.scale * 0.9, w.scale * 1.15, w.scale * 0.75);
        p.position.set(Math.cos(a) * w.radius, w.y, Math.sin(a) * w.radius);
        p.rotation.y = -a + Math.PI / 2;
        p.rotation.x = w.tilt;
        wg.add(p);
      }
      flower.add(wg);
      whorlGroups.push({ group: wg, baseTilt: w.tilt });
    });

    // Glowing golden stamen heart
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 14, 12),
      new THREE.MeshStandardMaterial({
        color: pal.core,
        emissive: 0xffb300,
        emissiveIntensity: 0.75,
        roughness: 0.25
      })
    );
    core.position.y = 0.18;
    flower.add(core);

    flower.userData = { whorlGroups, targetScale: scaleFactor };
    return flower;
  }

  // Build 21 flowers in phyllotaxis golden-angle dome
  const TOTAL_FLOWERS = 21;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < TOTAL_FLOWERS; i++) {
    const t = i / (TOTAL_FLOWERS - 1);
    const rad = i === 0 ? 0 : 0.38 + Math.sqrt(t) * 1.55;
    const ang = i * goldenAngle;
    const height = 2.05 + (1 - rad / 2.1) * 1.1;

    const fl = createSculptedFlower(i, 0.75 + (1 - t) * 0.32);
    fl.position.set(Math.cos(ang) * rad, height, Math.sin(ang) * rad);
    fl.rotation.set(Math.sin(ang) * rad * 0.28, ang, -Math.cos(ang) * rad * 0.28);
    fl.scale.setScalar(0.001);

    // Stem down to bouquet collar
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x26734d, roughness: 0.65 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.scale.y = height * 1.15;
    stem.position.set(fl.position.x * 0.45, height * 0.55 - 0.15, fl.position.z * 0.45);
    stem.rotation.z = -Math.atan2(fl.position.x, height) * 0.68;
    stem.rotation.x = Math.atan2(fl.position.z, height) * 0.68;

    bouquetGroup.add(fl, stem);
    flowerEntries.push({ flower: fl, delay: i * 0.045, targetScale: fl.userData.targetScale });
  }

  // Lush Eucalyptus & Rose Leaves Ring
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2e8b57,
    emissive: 0x0d3b22,
    emissiveIntensity: 0.25,
    roughness: 0.55,
    side: THREE.DoubleSide
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.position.set(Math.cos(a) * 1.35, 1.55, Math.sin(a) * 1.35);
    lf.rotation.y = -a + Math.PI / 2;
    lf.rotation.x = 1.05;
    lf.scale.setScalar(1.25);
    bouquetGroup.add(lf);
  }

  // Baby's Breath (tiny luminous pearl buds around bouquet)
  const breathMat = new THREE.MeshStandardMaterial({
    color: 0xfff8fc,
    emissive: 0xffd08a,
    emissiveIntensity: 0.7
  });
  const breathGeo = new THREE.SphereGeometry(0.055, 8, 8);
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.7 + rand() * 1.45;
    const b = new THREE.Mesh(breathGeo, breathMat);
    b.position.set(Math.cos(a) * r, 2.0 + rand() * 1.15, Math.sin(a) * r);
    bouquetGroup.add(b);
  }

  // Luxury Two-Tone Silk Wrap Cone
  const outerWrap = new THREE.Mesh(
    new THREE.ConeGeometry(1.95, 2.95, 36, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xffeef4,
      emissive: 0x3b0b24,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.7
    })
  );
  outerWrap.position.y = 0.25;
  outerWrap.rotation.x = Math.PI;
  bouquetGroup.add(outerWrap);

  const goldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.95, 0.035, 10, 48),
    new THREE.MeshStandardMaterial({
      color: 0xffd08a,
      emissive: 0xb37722,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.25
    })
  );
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = 1.72;
  bouquetGroup.add(goldTrim);

  // Satin Ribbon Collar + 3D Bow
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xff2d6f,
    emissive: 0x800931,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.2
  });
  const ribbonCollar = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.09, 12, 36), ribbonMat);
  ribbonCollar.rotation.x = Math.PI / 2;
  ribbonCollar.position.y = 0.88;
  bouquetGroup.add(ribbonCollar);

  // Bow loops
  [-1, 1].forEach((dir) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 10, 24), ribbonMat);
    loop.position.set(dir * 0.28, 0.88, 0.88);
    loop.rotation.z = dir * 0.35;
    loop.scale.set(1.25, 0.75, 0.7);
    bouquetGroup.add(loop);
  });

  bouquetGroup.position.set(0, -2.15, 0);
  bouquetGroup.scale.setScalar(0.001);
  scene.add(bouquetGroup);

  // ---- 3D Golden Crown + "N" Jewel Emblem (Inspired by his Crown & N Tattoo) ----
  const crownGroup = new THREE.Group();
  const crownGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xaa6c11,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.2
  });
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.02, 0.38, 32, 1, true), crownGoldMat);
  crownGroup.add(crownBase);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.65, 8), crownGoldMat);
    spike.position.set(Math.cos(a) * 1.12, 0.45, Math.sin(a) * 1.12);
    crownGroup.add(spike);

    const jewel = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xff2d6f : 0xffffff,
        emissive: i % 2 === 0 ? 0xff2d6f : 0xffe0b2,
        emissiveIntensity: 0.85,
        roughness: 0.1,
        metalness: 0.3
      })
    );
    jewel.position.set(Math.cos(a) * 1.14, 0.82, Math.sin(a) * 1.14);
    crownGroup.add(jewel);
  }
  crownGroup.position.set(0, 2.35, 0);
  crownGroup.scale.setScalar(0.001);
  scene.add(crownGroup);

  // ---- 3D Orbiting Photo Ring (All 15 Photos in WebGL Space!) ----
  const photoRingGroup = new THREE.Group();
  const photoFrames = [];
  const mediaList = window.STORY_MEDIA || [];
  const loader = new THREE.TextureLoader();

  if (mediaList.length > 0) {
    const radius = 5.4;
    const frameGeo = new THREE.PlaneGeometry(1.65, 2.15);
    const borderGeo = new THREE.PlaneGeometry(1.82, 2.36);
    const borderMat = new THREE.MeshStandardMaterial({
      color: 0xffd08a,
      emissive: 0x703d12,
      emissiveIntensity: 0.3,
      metalness: 0.7,
      roughness: 0.3,
      side: THREE.DoubleSide
    });

    mediaList.forEach((item, idx) => {
      const holder = new THREE.Group();
      const angle = (idx / mediaList.length) * Math.PI * 2;

      const border = new THREE.Mesh(borderGeo, borderMat);
      border.position.z = -0.02;

      // Use dataUrl for guaranteed zero-CORS WebGL texture loading on file:// too
      const texSource = item.dataUrl || item.src;
      const tex = loader.load(texSource);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const picMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      const pic = new THREE.Mesh(frameGeo, picMat);
      pic.userData = { mediaIndex: idx };

      holder.add(border, pic);
      holder.position.set(Math.sin(angle) * radius, Math.sin(angle * 2) * 0.45, Math.cos(angle) * radius);
      holder.lookAt(0, 0, 0);
      holder.rotateY(Math.PI);

      photoRingGroup.add(holder);
      photoFrames.push(pic);
    });
  }
  photoRingGroup.position.set(0, 0.55, 0);
  photoRingGroup.scale.setScalar(0.001);
  scene.add(photoRingGroup);

  // ---- Firework Burst Pool for Finale & Interactive Clicks ----
  const FW_COUNT = 260;
  const fwPos = new Float32Array(FW_COUNT * 3);
  const fwVel = [];
  const fwCol = new Float32Array(FW_COUNT * 3);
  let fwLife = 0;
  for (let i = 0; i < FW_COUNT; i++) {
    fwVel.push(new THREE.Vector3());
  }
  const fwGeo = new THREE.BufferGeometry();
  fwGeo.setAttribute("position", new THREE.BufferAttribute(fwPos, 3));
  fwGeo.setAttribute("color", new THREE.BufferAttribute(fwCol, 3));
  const fwMat = new THREE.PointsMaterial({
    size: 0.16,
    map: glowSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const fireworkPoints = new THREE.Points(fwGeo, fwMat);
  scene.add(fireworkPoints);

  function triggerBurst(cx = 0, cy = 0.5, cz = 1) {
    fwLife = 1.0;
    const burstColor = palette[Math.floor(rand() * palette.length)];
    for (let i = 0; i < FW_COUNT; i++) {
      fwPos[i * 3] = cx;
      fwPos[i * 3 + 1] = cy;
      fwPos[i * 3 + 2] = cz;

      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const speed = 0.06 + rand() * 0.18;
      fwVel[i].set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 0.03,
        Math.cos(phi) * speed
      );

      const c = burstColor.clone().offsetHSL((rand() - 0.5) * 0.12, 0, (rand() - 0.5) * 0.2);
      fwCol[i * 3] = c.r;
      fwCol[i * 3 + 1] = c.g;
      fwCol[i * 3 + 2] = c.b;
    }
    fwGeo.attributes.position.needsUpdate = true;
    fwGeo.attributes.color.needsUpdate = true;
  }

  // ---- Interactive State & Controls ----
  let activeScene = "infinity";
  let activeSubTarget = "NAVYA";
  let currentTarget = TARGETS.ring;
  let started = false;
  let bloomProgress = 0;
  let manualBloomOverride = null;
  let pointerX = 0;
  let pointerY = 0;
  let dragYaw = 0;
  let isDragging = false;
  let lastDragX = 0;
  let lastFireworkTime = 0;

  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();

  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX / window.innerWidth - 0.5;
    pointerY = e.clientY / window.innerHeight - 0.5;
    if (isDragging) {
      const dx = e.clientX - lastDragX;
      dragYaw += dx * 0.006;
      lastDragX = e.clientX;
    }
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, video, .card, .lightbox, .hud-bar, .nav-dots")) return;
    isDragging = true;
    lastDragX = e.clientX;

    // Raycast click on 3D photo ring
    if (activeScene === "carousel" && photoFrames.length) {
      pointerVec.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerVec.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointerVec, camera);
      const hits = raycaster.intersectObjects(photoFrames, false);
      if (hits.length > 0 && typeof window.openMemoryLightbox === "function") {
        window.openMemoryLightbox(hits[0].object.userData.mediaIndex);
      }
    }
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  function resolveTargetForScene(sc) {
    if (sc === "infinity") return TARGETS.infinity;
    if (sc === "names") return TARGETS[activeSubTarget] || TARGETS.NAVYA;
    if (sc === "bouquet") return TARGETS.ring;
    if (sc === "143") return TARGETS["143"];
    if (sc === "carousel") return TARGETS.ring;
    if (sc === "gallery") return TARGETS.heart;
    if (sc === "cinema") return TARGETS.ring;
    if (sc === "finale") return TARGETS.heart;
    return TARGETS.infinity;
  }

  // Expose Clean API to app.js
  window.Love3D = {
    start() {
      started = true;
      currentTarget = resolveTargetForScene(activeScene);
      triggerBurst(0, 0.2, 1.5);
    },
    setScene(sc) {
      activeScene = sc;
      if (started) {
        currentTarget = resolveTargetForScene(sc);
      }
    },
    setNameTarget(nameKey) {
      activeSubTarget = nameKey;
      if (activeScene === "names" && started) {
        currentTarget = TARGETS[nameKey] || TARGETS.NAVYA;
      }
    },
    rebloom() {
      manualBloomOverride = null;
      bloomProgress = 0;
      triggerBurst(0, 1.1, 1.5);
    },
    setBloomAmount(val01) {
      manualBloomOverride = THREE.MathUtils.clamp(val01, 0.05, 1);
      bloomProgress = manualBloomOverride * 2.2;
    },
    burst(x = 0, y = 0.5, z = 1.2) {
      triggerBurst(x, y, z);
    },
    spinCarousel(delta) {
      dragYaw += delta;
    }
  };

  // ---- Main 60fps Animation Loop ----
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // 1. Morph particles smoothly toward currentTarget
    const posArr = pGeo.attributes.position.array;
    const lerpSpeed = started ? 0.052 : 0.014;
    for (let i = 0; i < P_COUNT * 3; i += 3) {
      posArr[i] += (currentTarget[i] - posArr[i]) * lerpSpeed;
      posArr[i + 1] += (currentTarget[i + 1] - posArr[i + 1]) * lerpSpeed;
      posArr[i + 2] += (currentTarget[i + 2] - posArr[i + 2]) * lerpSpeed;
    }
    pGeo.attributes.position.needsUpdate = true;

    // Gentle sway on text/symbol formations vs continuous orbit on rings
    if (activeScene === "names" || activeScene === "143" || activeScene === "infinity") {
      particleSystem.rotation.y += (Math.sin(t * 0.45) * 0.16 - particleSystem.rotation.y) * 0.06;
      particleSystem.rotation.x = Math.sin(t * 0.32) * 0.05;
    } else {
      particleSystem.rotation.y += 0.0022;
      particleSystem.rotation.x = Math.sin(t * 0.25) * 0.04;
    }

    // 2. Blooming 3D Bouquet visibility & petal unfurl
    const isBouquet = started && activeScene === "bouquet";
    if (isBouquet) {
      if (manualBloomOverride === null) {
        bloomProgress = Math.min(2.2, bloomProgress + 0.016);
      }
    } else {
      manualBloomOverride = null;
      bloomProgress = Math.max(0, bloomProgress - 0.04);
    }

    const bTargetScale = isBouquet ? 1.04 : 0.001;
    const nextBScale = bouquetGroup.scale.x + (bTargetScale - bouquetGroup.scale.x) * 0.08;
    bouquetGroup.scale.setScalar(nextBScale);
    bouquetGroup.visible = nextBScale > 0.01;
    bouquetGroup.rotation.y = t * 0.32 + dragYaw;

    if (bouquetGroup.visible) {
      flowerEntries.forEach((item) => {
        const s = THREE.MathUtils.clamp((bloomProgress - item.delay) / 0.95, 0, 1);
        const eased = 1 - Math.pow(1 - s, 3);
        item.flower.scale.setScalar(Math.max(0.001, eased * item.targetScale));
        // Unfurl outer petals slightly as bloom increases
        item.flower.userData.whorlGroups.forEach((wg, wi) => {
          wg.group.scale.setScalar(0.55 + eased * 0.55);
          wg.group.rotation.y = (1 - eased) * (wi + 1) * 0.4;
        });
      });
    }

    // 3. Crown + N emblem visibility (Names "MY QUEEN" / "CROWN" cleanly in center)
    const showCrown =
      started &&
      activeScene === "names" &&
      (activeSubTarget === "MY QUEEN" || activeSubTarget === "CROWN");
    const cTarget = showCrown ? 0.58 : 0.001;
    const nextCScale = crownGroup.scale.x + (cTarget - crownGroup.scale.x) * 0.08;
    crownGroup.scale.setScalar(nextCScale);
    crownGroup.visible = nextCScale > 0.01;
    crownGroup.rotation.y = t * 0.65;
    crownGroup.position.y = 1.45 + Math.sin(t * 1.8) * 0.08;

    // 4. 3D Orbiting Photo Carousel
    const isCarousel = started && activeScene === "carousel";
    const rTarget = isCarousel ? 1.0 : 0.001;
    const nextRScale = photoRingGroup.scale.x + (rTarget - photoRingGroup.scale.x) * 0.08;
    photoRingGroup.scale.setScalar(nextRScale);
    photoRingGroup.visible = nextRScale > 0.01;
    if (photoRingGroup.visible) {
      if (!isDragging) dragYaw += 0.0024;
      photoRingGroup.rotation.y = dragYaw;
    }

    // 5. Tumbling 3D Rose Petals
    for (let i = 0; i < PETAL_COUNT; i++) {
      const fp = fallingPetals[i];
      fp.mesh.position.y -= fp.vy;
      fp.mesh.position.x += fp.vx + Math.sin(t * 1.2 + fp.phase) * 0.007;
      fp.mesh.rotation.x += fp.rx;
      fp.mesh.rotation.y += fp.ry;
      if (fp.mesh.position.y < -9) {
        fp.mesh.position.y = 9;
        fp.mesh.position.x = (rand() - 0.5) * 22;
      }
    }

    // 6. Firework Bursts (auto periodic in Finale)
    if (started && activeScene === "finale" && t - lastFireworkTime > 2.6) {
      lastFireworkTime = t;
      triggerBurst((rand() - 0.5) * 6, 1.0 + rand() * 2.2, (rand() - 0.5) * 2);
    }
    if (fwLife > 0) {
      fwLife = Math.max(0, fwLife - 0.016);
      fwMat.opacity = fwLife;
      for (let i = 0; i < FW_COUNT; i++) {
        fwPos[i * 3] += fwVel[i].x;
        fwPos[i * 3 + 1] += fwVel[i].y;
        fwPos[i * 3 + 2] += fwVel[i].z;
        fwVel[i].y -= 0.0022; // gentle gravity
        fwVel[i].multiplyScalar(0.985);
      }
      fwGeo.attributes.position.needsUpdate = true;
    } else {
      fwMat.opacity = 0;
    }

    // 7. Camera parallax & dynamic framing
    starField.rotation.y = t * 0.012;
    const camZTarget = isCarousel ? 11.4 : isBouquet ? 9.4 : 10.5;
    camera.position.z += (camZTarget - camera.position.z) * 0.05;
    camera.position.x += (pointerX * 2.1 - camera.position.x) * 0.045;
    camera.position.y += (-pointerY * 1.35 - camera.position.y) * 0.045;
    camera.lookAt(0, isBouquet ? 0.15 : 0, 0);

    // Orbiting key light shimmer
    keyLight.position.x = Math.sin(t * 0.7) * 6;
    goldRimLight.position.y = 3 + Math.cos(t * 0.5) * 2.5;

    renderer.render(scene, camera);
  }

  animate();
})();
