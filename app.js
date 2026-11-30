
"use strict";

// BIKE WIRING 3D - PREMIUM GARAGE V2

const bikes = [
  "TVS Apache RTR 160 2V",
  "TVS Apache RTR 160 4V",
  "TVS Apache RTR 200 4V",
  "TVS Raider 125",
  "TVS Jupiter",
  "TVS Ntorq 125"
];

const parts = [
  ["Battery", "Stores electrical energy", "🔋"],
  ["Main Fuse", "Protects the main electrical circuit", "⚡"],
  ["ECU", "Controls engine management functions", "🧠"],
  ["Ignition Coil", "Produces high voltage for spark", "🔥"],
  ["Fuel Injector", "Supplies fuel to the engine", "⛽"],
  ["Crankshaft Sensor", "Detects crankshaft position", "🎯"],
  ["Regulator Rectifier", "Regulates charging voltage", "🔌"],
  ["Starter Relay", "Controls starter motor power", "⚙️"],
  ["ABS Sensor", "Measures wheel rotation", "🛞"],
  ["Ignition Switch", "Controls ignition power", "🔑"],
  ["Horn", "Produces warning sound", "📢"],
  ["Headlight", "Provides front illumination", "💡"]
];

let currentBikeIndex = 2;

// 3D VARIABLES

let bikeCamera = null;
let bikeScene = null;
let bikeRenderer = null;
let bikeGroup = null;
let bikeResizeObserver = null;
let bikeWiringGroup = null;
let bikeWiringDots = [];
let wiringVisible = false;

// BASIC HELPERS

function getContent() {
  return document.getElementById("content");
}

function setActiveNav(index) {
  document.querySelectorAll(".nav-btn").forEach((button, i) => {
    button.classList.toggle("active", i === index);
  });
}

function toggleMenu() {
  document.getElementById("sidebar").classList.toggle("open");
}

function closeMenu() {
  document.getElementById("sidebar").classList.remove("open");
}

function cleanup3D() {
  if (bikeResizeObserver) {
    bikeResizeObserver.disconnect();
    bikeResizeObserver = null;
  }

  if (bikeRenderer) {
    bikeRenderer.setAnimationLoop(null);
    bikeRenderer.dispose();

    if (bikeRenderer.domElement.parentNode) {
      bikeRenderer.domElement.parentNode.removeChild(
        bikeRenderer.domElement
      );
    }
  }

  bikeCamera = null;
  bikeScene = null;
  bikeRenderer = null;
  bikeGroup = null;
  bikeWiringGroup = null;
  bikeWiringDots = [];
  wiringVisible = false;
}

// DASHBOARD

function showDashboard() {
  cleanup3D();
  closeMenu();
  setActiveNav(0);

  getContent().innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="part-icon">🏍️</div>
        <h2>06</h2>
        <p>Bike Models</p>
      </div>
      <div class="stat-card">
        <div class="part-icon">⚡</div>
        <h2>12</h2>
        <p>Electrical Components</p>
      </div>
      <div class="stat-card">
        <div class="part-icon">◈</div>
        <h2>3D</h2>
        <p>Interactive Explorer</p>
      </div>
    </div>

    <div class="section-heading">
      <h2>FEATURED MACHINE</h2>
      <span>DEFAULT MODEL</span>
    </div>

    <section class="hero-bike">
      <div class="hero-head">
        <div>
          <small>TVS APACHE SERIES</small>
          <h2>Apache RTR 200 4V</h2>
        </div>
        <small>● 3D PREVIEW</small>
      </div>

      <div id="bike3d"></div>

      <div class="controls">
        <button class="action-btn"
          onclick="show3DBike(2)">OPEN 3D EXPLORER</button>
        <button class="action-btn secondary"
          onclick="showDiagram(2)">⚡ WIRING DIAGRAM</button>
        <button class="action-btn secondary"
          onclick="showBikes()">SELECT BIKE</button>
      </div>

      <div class="legend">
        <span>Drag to rotate</span>
        <span>Scroll or pinch to zoom</span>
      </div>
    </section>

    <div class="section-heading">
      <h2>QUICK ACCESS</h2>
      <span>WORKSHOP TOOLS</span>
    </div>

    <div class="bike-grid">
      <div class="bike-card">
        <div class="bike-icon">🏍️</div>
        <h3>Bike Models</h3>
        <p>Explore available motorcycles.</p>
        <button class="action-btn" onclick="showBikes()">EXPLORE</button>
      </div>

      <div class="bike-card">
        <div class="bike-icon">⚡</div>
        <h3>Wiring System</h3>
        <p>Study electrical circuit layouts.</p>
        <button class="action-btn" onclick="showDiagram(2)">OPEN</button>
      </div>

      <div class="bike-card">
        <div class="bike-icon">⚙️</div>
        <h3>Parts Library</h3>
        <p>Learn motorcycle components.</p>
        <button class="action-btn" onclick="showParts()">EXPLORE</button>
      </div>
    </div>
  `;

  createApache3D();
}

// BIKE MODELS

function showBikes() {
  cleanup3D();
  closeMenu();
  setActiveNav(1);

  getContent().innerHTML = `
    <div class="panel">
      <h2>🏍 MOTORCYCLE GARAGE</h2>
      <p>Select a motorcycle to explore its 3D model and wiring section.</p>
    </div>

    <div class="section-heading">
      <h2>AVAILABLE MODELS</h2>
      <span>${bikes.length} MODELS</span>
    </div>

    <div class="bike-grid">
      ${bikes.map((bike, i) => `
        <div class="bike-card">
          <div class="bike-icon">🏍️</div>
          <h3>${bike}</h3>
          <p>Motorcycle electrical learning</p>
          <button class="action-btn"
            onclick="show3DBike(${i})">3D MODEL</button>
          <button class="action-btn secondary"
            onclick="showDiagram(${i})">⚡ WIRING</button>
        </div>
      `).join("")}
    </div>
  `;
}

// PARTS LIBRARY

function showParts() {
  cleanup3D();
  closeMenu();
  setActiveNav(2);

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚙ ELECTRICAL PARTS LIBRARY</h2>
      <p>Learn the purpose of important motorcycle electrical components.</p>
    </div>

    <div class="section-heading">
      <h2>COMPONENT DATABASE</h2>
      <span>${parts.length} COMPONENTS</span>
    </div>

    <div class="parts-grid">
      ${parts.map(p => `
        <div class="part-card">
          <div class="part-icon">${p[2]}</div>
          <h3>${p[0]}</h3>
          <p>${p[1]}</p>
        </div>
      `).join("")}
    </div>
  `;
}

// SEARCH

function searchParts() {
  const input = document.getElementById("search");
  const value = input.value.trim().toLowerCase();

  if (!value) {
    showDashboard();
    return;
  }

  cleanup3D();
  setActiveNav(-1);

  const results = parts.filter(p =>
    p[0].toLowerCase().includes(value) ||
    p[1].toLowerCase().includes(value)
  );

  getContent().innerHTML = `
    <div class="panel">
      <h2>⌕ SEARCH RESULTS</h2>
      <p>Searching electrical components for: ${escapeHTML(value)}</p>
    </div>

    ${results.length ? `
      <div class="parts-grid">
        ${results.map(p => `
          <div class="part-card">
            <div class="part-icon">${p[2]}</div>
            <h3>${p[0]}</h3>
            <p>${p[1]}</p>
          </div>
        `).join("")}
      </div>
    ` : `
      <div class="panel empty-state">
        <h2>NO COMPONENT FOUND</h2>
        <p>Try Battery, ECU, Fuse, Sensor or Headlight.</p>
      </div>
    `}
  `;
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ADMIN PANEL

function showAdmin() {
  cleanup3D();
  closeMenu();
  setActiveNav(3);

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚙ ADMIN CONTROL CENTER</h2>
      <p>Workshop administration dashboard.</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <h2>${bikes.length}</h2>
        <p>Bike Models</p>
      </div>
      <div class="stat-card">
        <h2>${parts.length}</h2>
        <p>Components</p>
      </div>
      <div class="stat-card">
        <h2>ONLINE</h2>
        <p>Application Status</p>
      </div>
    </div>

    <div class="panel">
      <h2>ADMIN FEATURES</h2>
      <p>Future development area for adding bike models,
      component information and wiring diagrams.</p>
      <p>Currently this is a display-only admin screen.
      No login or database editing is enabled.</p>
      <button class="action-btn" onclick="showDashboard()">
        BACK TO DASHBOARD
      </button>
    </div>
  `;
}

// WIRING DIAGRAM

function showDiagram(index) {
  cleanup3D();
  closeMenu();

  currentBikeIndex = index;
  setActiveNav(1);

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚡ ELECTRICAL WIRING</h2>
      <p>${bikes[index]}</p>
      <div class="diagram-box">
        <svg viewBox="0 0 340 430" width="100%">
          <g fill="#153957" stroke="#00cfff" stroke-width="2">
            <rect x="90" y="15" width="160" height="48" rx="8"/>
            <rect x="90" y="115" width="160" height="48" rx="8"/>
            <rect x="90" y="215" width="160" height="48" rx="8"/>
            <rect x="90" y="315" width="160" height="48" rx="8"/>
          </g>

          <g fill="white" font-size="14" text-anchor="middle"
             font-family="Arial">
            <text x="170" y="44">BATTERY</text>
            <text x="170" y="144">MAIN FUSE</text>
            <text x="170" y="244">IGNITION</text>
            <text x="170" y="344">ECU</text>
          </g>

          <g stroke="#ff4545" stroke-width="4" fill="none">
            <path d="M170 63 V115"/>
          </g>
          <g stroke="#ffd43b" stroke-width="4" fill="none">
            <path d="M170 163 V215"/>
          </g>
          <g stroke="#00d9ff" stroke-width="4" fill="none">
            <path d="M170 263 V315"/>
          </g>
          <g fill="#8ca5bb" font-size="11" text-anchor="middle">
            <text x="195" y="90">POWER</text>
            <text x="195" y="190">FUSED SUPPLY</text>
            <text x="195" y="290">CONTROL</text>
          </g>
        </svg>
      </div>
      <p style="color:#ffcc66">
        Important: This is an illustrative learning diagram,
        not the factory wiring diagram.
      </p>
      <p>Always verify pin numbers, wire colours and
      connections using the correct model-year service manual.</p>
      <button class="action-btn secondary"
        onclick="showBikes()">← BACK TO BIKES</button>
    </div>
  `;
}

// 3D MODEL SCREEN

function show3DBike(index) {
  cleanup3D();
  closeMenu();
  currentBikeIndex = index;
  setActiveNav(1);

  getContent().innerHTML = `
    <div class="section-heading">
      <h2>3D MODEL EXPLORER</h2>
      <span>INTERACTIVE VIEW</span>
    </div>

    <section class="hero-bike">
      <div class="hero-head">
        <div>
          <small>SELECTED MOTORCYCLE</small>
          <h2>${bikes[index]}</h2>
        </div>
        <small>● 3D ACTIVE</small>
      </div>

      <div id="bike3d"></div>

      <div class="controls">
        <button class="action-btn secondary"
          onclick="resetBikeView()">↻ RESET VIEW</button>

        <button class="action-btn"
          id="wiringButton"
          onclick="toggleWiring()">⚡ SHOW WIRING</button>

        <button class="action-btn secondary"
          onclick="zoomBike(1)">＋ ZOOM IN</button>

        <button class="action-btn secondary"
          onclick="zoomBike(-1)">－ ZOOM OUT</button>
      </div>

      <div class="legend">
        <span><i style="background:#ff3333"></i>Battery supply</span>
        <span><i style="background:#ffcc00"></i>Ignition</span>
        <span><i style="background:#00ccff"></i>Sensor</span>
        <span><i style="background:#00ff66"></i>Signal</span>
      </div>
    </section>

    <div class="panel">
      <h3>3D CONTROLS</h3>
      <p>Touch and drag to rotate. Pinch to zoom on supported touch screens.
      Mouse wheel also controls zoom.</p>
      <p>Conceptual RTR-inspired 3D model. It is not factory CAD data.</p>
    </div>

    <button class="action-btn secondary"
      onclick="showBikes()">← BACK TO MODELS</button>
  `;

  createApache3D();
}

// 3D MODEL CREATION

function createApache3D() {
  const area = document.getElementById("bike3d");

  if (!area) return;

  if (!window.THREE) {
    area.innerHTML = `
      <div class="empty-state">
        <h3>3D LIBRARY NOT LOADED</h3>
        <p>Check your internet connection and reload the website.</p>
      </div>
    `;
    return;
  }

  const THREE = window.THREE;

  bikeScene = new THREE.Scene();
  bikeScene.background = new THREE.Color(0x0b1727);

  bikeCamera = new THREE.PerspectiveCamera(
    38,
    area.clientWidth / Math.max(area.clientHeight, 1),
    0.1,
    100
  );

  bikeCamera.position.set(3.5, 2.6, 5.5);
  bikeCamera.lookAt(0, 1.1, 0);

  try {
    bikeRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (error) {
    area.innerHTML = "<p class='empty-state'>WebGL is not available on this device.</p>";
    return;
  }

  bikeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  bikeRenderer.setSize(area.clientWidth, area.clientHeight);
  area.appendChild(bikeRenderer.domElement);

  // LIGHTING

  bikeScene.add(
    new THREE.HemisphereLight(0xffffff, 0x182b42, 2.1)
  );

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(4, 7, 5);
  bikeScene.add(keyLight);

  const blueLight = new THREE.PointLight(0x008cff, 2.5, 12);
  blueLight.position.set(-3, 2, 2);
  bikeScene.add(blueLight);

  const cyanLight = new THREE.PointLight(0x00d9ff, 1.8, 12);
  cyanLight.position.set(2, 3, -3);
  bikeScene.add(cyanLight);

  // GARAGE FLOOR

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({
      color: 0x101e30,
      roughness: 0.8
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.03;
  bikeScene.add(floor);

  const grid = new THREE.GridHelper(30, 45, 0x087ca9, 0x1c3852);
  grid.position.y = 0;
  bikeScene.add(grid);

  bikeGroup = new THREE.Group();
  bikeScene.add(bikeGroup);

  // MATERIALS

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xc91629,
    roughness: 0.32,
    metalness: 0.2
  });

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x15191f,
    roughness: 0.55
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xa9b6c2,
    metalness: 0.8,
    roughness: 0.25
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x6c7885,
    metalness: 0.8
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x080a0d,
    roughness: 0.95
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xb58a38,
    metalness: 0.8
  });

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x334455
  });

  function box(x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      material
    );

    mesh.position.set(x, y, z);
    bikeGroup.add(mesh);
    return mesh;
  }

  function sphere(x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 18),
      material
    );

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    bikeGroup.add(mesh);
    return mesh;
  }

  function rod(a, b, radius, material) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius, radius, direction.length(), 12
      ),
      material
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );

    bikeGroup.add(mesh);
    return mesh;
  }

  // WHEELS

  function wheel(x) {
    const y = 0.68;

    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.13, 12, 40),
      rubberMat
    );
    tire.position.set(x, y, 0);
    bikeGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.035, 8, 36),
      silverMat
    );
    rim.position.set(x, y, 0);
    bikeGroup.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.28, 20),
      metalMat
    );
    hub.rotation.x = Math.PI / 2;
    hub.position.set(x, y, 0);
    bikeGroup.add(hub);

    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;

      rod(
        [x, y, 0],
        [
          x + Math.sin(angle) * 0.40,
          y + Math.cos(angle) * 0.40,
          0
        ],
        0.012,
        silverMat
      );
    }

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.025, 32),
      silverMat
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, y, 0.17);
    bikeGroup.add(disc);
  }

  wheel(-1.35);
  wheel(1.45);

  // FRAME

  rod([-1.35, 0.72, 0], [-0.45, 1.45, 0], 0.075, blackMat);
  rod([-0.45, 1.45, 0], [1.0, 1.4, 0], 0.075, blackMat);
  rod([-1.35, 0.72, 0], [0, 0.75, 0], 0.06, silverMat);
  rod([0, 0.75, 0], [1.45, 0.68, 0], 0.055, blackMat);
  rod([-0.45, 1.45, 0], [-0.05, 0.95, 0], 0.055, silverMat);

  // TANK

  sphere(0.05, 1.72, 0, 0.78, 0.36, 0.42, redMat);
  sphere(0.12, 1.94, 0, 0.45, 0.10, 0.37, blackMat);
  sphere(-0.02, 1.66, 0.34, 0.48, 0.19, 0.08, redMat);
  sphere(-0.02, 1.66, -0.34, 0.48, 0.19, 0.08, redMat);

  // SEAT

  sphere(-0.83, 1.57, 0, 0.68, 0.13, 0.34, blackMat);
  sphere(-1.18, 1.43, 0, 0.38, 0.17, 0.35, redMat);

  // ENGINE

  box(-0.05, 0.95, 0, 0.68, 0.55, 0.48, metalMat);
  box(-0.05, 1.08, 0.27, 0.45, 0.24, 0.08, blackMat);

  for (let i = 0; i < 5; i++) {
    box(-0.29 + i * 0.12, 1.19, 0.32,
      0.035, 0.18, 0.025, silverMat);
  }

  sphere(0, 0.82, 0.27, 0.23, 0.23, 0.09, silverMat);

  // FRONT FORK

  rod([1.45, 0.68, 0], [1.0, 1.88, 0], 0.065, goldMat);
  rod([1.45, 0.68, 0.13], [1.0, 1.88, 0.13], 0.045, silverMat);
  sphere(1.45, 1.25, 0, 0.52, 0.09, 0.30, redMat);

  // REAR SUSPENSION

  rod([-1.13, 0.82, 0.18], [-0.55, 1.40, 0.18], 0.055, goldMat);
  sphere(-1.42, 1.12, 0, 0.43, 0.09, 0.31, blackMat);

  // EXHAUST

  rod([-0.25, 0.80, 0.32], [-0.75, 0.58, 0.36], 0.075, silverMat);
  rod([-0.75, 0.58, 0.36], [-1.22, 0.78, 0.36], 0.08, silverMat);
  sphere(-0.83, 0.60, 0.36, 0.48, 0.12, 0.13, blackMat);

  // HANDLEBAR

  rod([0.90, 1.95, -0.45], [0.90, 1.95, 0.45], 0.035, blackMat);
  rod([0.95, 1.85, 0], [0.90, 1.98, 0], 0.045, silverMat);

  // MIRRORS

  rod([0.90, 1.96, 0.35], [0.86, 2.27, 0.38], 0.018, silverMat);
  rod([0.90, 1.96, -0.35], [0.86, 2.27, -0.38], 0.018, silverMat);

  sphere(0.86, 2.30, 0.38, 0.15, 0.09, 0.07, blackMat);
  sphere(0.86, 2.30, -0.38, 0.15, 0.09, 0.07, blackMat);

  // LIGHTS

  sphere(1.02, 1.79, 0, 0.23, 0.20, 0.25, blackMat);
  sphere(1.22, 1.79, 0, 0.09, 0.13, 0.18, whiteMat);
  sphere(-1.47, 1.54, 0, 0.10, 0.10, 0.22, redMat);

  // FOOT PEGS

  rod([-0.48, 0.72, 0], [-0.48, 0.68, 0.38], 0.035, silverMat);
  rod([0.42, 0.72, 0], [0.42, 0.68, 0.38], 0.035, silverMat);

  // SIDE STAND

  rod([-0.35, 0.65, 0], [-0.52, 0.08, 0.22], 0.035, silverMat);

  // FLOOR SHADOW

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.8, 40),
    new THREE.MeshBasicMaterial({
      color: 0x03080e,
      transparent: true,
      opacity: 0.5
    })
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.008;
  shadow.scale.set(1.3, 0.55, 1);
  bikeScene.add(shadow);

  // WIRING

  createWiringAnimation();

  // DRAG TO ROTATE

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const canvas = bikeRenderer.domElement;

  canvas.addEventListener("pointerdown", e => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", e => {
    if (!dragging || !bikeGroup) return;

    bikeGroup.rotation.y += (e.clientX - lastX) * 0.009;
    bikeGroup.rotation.x += (e.clientY - lastY) * 0.005;

    bikeGroup.rotation.x = Math.max(
      -0.6,
      Math.min(0.6, bikeGroup.rotation.x)
    );

    lastX = e.clientX;
    lastY = e.clientY;
  });

  canvas.addEventListener("pointerup", () => {
    dragging = false;
  });

  canvas.addEventListener("pointercancel", () => {
    dragging
