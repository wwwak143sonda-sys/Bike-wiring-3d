
"use strict";

// BIKE WIRING 3D - COMPLETE GARAGE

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
  ["Main Fuse", "Protects electrical circuits", "⚡"],
  ["ECU", "Controls engine management", "🧠"],
  ["Ignition Coil", "Produces high voltage spark", "🔥"],
  ["Fuel Injector", "Supplies fuel to engine", "⛽"],
  ["Crankshaft Sensor", "Detects crankshaft position", "🎯"],
  ["Regulator Rectifier", "Regulates charging voltage", "🔌"],
  ["Starter Relay", "Controls starter motor power", "⚙️"],
  ["ABS Sensor", "Measures wheel rotation", "🛞"],
  ["Ignition Switch", "Controls ignition power", "🔑"],
  ["Horn", "Produces warning sound", "📢"],
  ["Headlight", "Provides front illumination", "💡"]
];

let currentBikeIndex = 2;
let bikeScene = null;
let bikeCamera = null;
let bikeRenderer = null;
let bikeGroup = null;
let bikeWiringGroup = null;
let bikeWiringDots = [];
let animationId = null;
let resizeHandler = null;
let wiringVisible = false;

function getContent() {
  return document.getElementById("content");
}

function setActiveNav(index) {
  document.querySelectorAll(".nav-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });
}

function closeMenu() {
  document.getElementById("sidebar")?.classList.remove("open");
}

function toggleMenu() {
  document.getElementById("sidebar")?.classList.toggle("open");
}

function cleanup3D() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (resizeHandler) {
    window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
  }

  if (bikeRenderer) {
    bikeRenderer.dispose();
    bikeRenderer.domElement.remove();
  }

  bikeScene = null;
  bikeCamera = null;
  bikeRenderer = null;
  bikeGroup = null;
  bikeWiringGroup = null;
  bikeWiringDots = [];
  wiringVisible = false;
}

function showDashboard() {
  cleanup3D();
  closeMenu();
  setActiveNav(0);

  document.getElementById("search").value = "";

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
        <button class="action-btn" onclick="show3DBike(2)">
          OPEN 3D EXPLORER
        </button>
        <button class="action-btn secondary" onclick="showDiagram(2)">
          ⚡ WIRING DIAGRAM
        </button>
        <button class="action-btn secondary" onclick="showBikes()">
          SELECT BIKE
        </button>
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
        <p>Explore motorcycles.</p>
        <button class="action-btn" onclick="showBikes()">EXPLORE</button>
      </div>
      <div class="bike-card">
        <div class="bike-icon">⚡</div>
        <h3>Wiring System</h3>
        <p>Study electrical circuits.</p>
        <button class="action-btn" onclick="showDiagram(2)">OPEN</button>
      </div>
      <div class="bike-card">
        <div class="bike-icon">⚙️</div>
        <h3>Parts Library</h3>
        <p>Learn components.</p>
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
      <p>Select a motorcycle to explore.</p>
    </div>

    <div class="section-heading">
      <h2>AVAILABLE MODELS</h2>
      <span>06 MODELS</span>
    </div>

    <div class="bike-grid">
      ${bikes.map((bike, i) => `
        <div class="bike-card">
          <div class="bike-icon">🏍️</div>
          <h3>${bike}</h3>
          <p>Motorcycle electrical learning</p>
          <button class="action-btn" onclick="show3DBike(${i})">
            3D MODEL
          </button>
          <button class="action-btn secondary" onclick="showDiagram(${i})">
            ⚡ WIRING
          </button>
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
  document.getElementById("search").value = "";

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚙ ELECTRICAL PARTS LIBRARY</h2>
      <p>Learn motorcycle electrical components.</p>
    </div>

    <div class="section-heading">
      <h2>COMPONENT DATABASE</h2>
      <span>12 COMPONENTS</span>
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
  const value = document.getElementById("search").value.trim().toLowerCase();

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
      <p>Searching: ${escapeHTML(value)}</p>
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
      <div class="panel">
        <h2>NO COMPONENT FOUND</h2>
        <p>Try Battery, ECU, Fuse or Sensor.</p>
      </div>
    `}
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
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
      <p>Display-only admin screen. Database editing is not enabled.</p>
      <button class="action-btn" onclick="showDashboard()">
        BACK TO DASHBOARD
      </button>
    </div>
  `;
}

// WIRING DIAGRAM

// INTERACTIVE WIRING DIAGRAM


// FULL INTERACTIVE RTR 160 4V WIRING SYSTEM

function showDiagram(index) {
  cleanup3D();
  closeMenu();
  currentBikeIndex = index;
  setActiveNav(1);

  if (index !== 1) {
    getContent().innerHTML = `
      <div class="panel">
        <h2>⚡ ${bikes[index]}</h2>
        <p>Interactive wiring is currently available for Apache RTR 160 4V.</p>
        <button class="action-btn secondary" onclick="showBikes()">BACK</button>
      </div>`;
    return;
  }

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚡ APACHE RTR 160 4V</h2>
      <p>FULL INTERACTIVE WIRING EXPLORER</p>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:15px 0">
        <span style="color:#ff4545">━ Red: Supply</span>
        <span style="color:#ffd43b">━ Yellow: Ignition</span>
        <span style="color:#00d9ff">━ Blue: Signal</span>
        <span style="color:#00ff77">━ Green: Ground / Signal</span>
      </div>

      <div class="diagram-box" style="overflow:auto">
        <svg viewBox="0 0 420 690" width="100%"
          style="min-width:320px;display:block">

          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <!-- CONNECTING WIRES -->
          <g fill="none" stroke-width="5" stroke-linecap="round">

            <path d="M210 65 V110" stroke="#ff4545"
              onclick="showWireInfo('Battery supply')"
              style="cursor:pointer" />

            <path d="M210 155 V195" stroke="#ffd43b"
              onclick="showWireInfo('Main power circuit')"
              style="cursor:pointer"/>

            <path d="M210 240 V280" stroke="#00d9ff"
              onclick="showWireInfo('Ignition circuit')"
              style="cursor:pointer"/>

            <path d="M210 325 V365" stroke="#00ff77"
              onclick="showWireInfo('ECU control circuit')"
              style="cursor:pointer"/>

            <path d="M210 410 V450" stroke="#ff8c42"
              onclick="showWireInfo('Ignition coil circuit')"
              style="cursor:pointer"/>

            <path d="M210 495 V535" stroke="#c084fc"
              onclick="showWireInfo('Fuel pump circuit')"
              style="cursor:pointer"/>

            <path d="M210 325 H350 V575"
              stroke="#00d9ff"
              onclick="showWireInfo('Sensor signal circuit')"
              style="cursor:pointer"/>

            <path d="M210 65 H65 V575"
              stroke="#00ff77"
              onclick="showWireInfo('Ground connection')"
              style="cursor:pointer"/>
          </g>

          <!-- COMPONENTS -->
          <g font-size="13" text-anchor="middle"
            fill="white" font-weight="bold">

            <g onclick="showWiringInfo('Battery')" style="cursor:pointer">
              <rect x="115" y="20" width="190" height="45" rx="8"
                fill="#153957" stroke="#ff4545" stroke-width="2"/>
              <text x="210" y="48">🔋 BATTERY</text>
            </g>

            <g onclick="showWiringInfo('Main Fuse')" style="cursor:pointer">
              <rect x="115" y="110" width="190" height="45" rx="8"
                fill="#153957" stroke="#ffd43b" stroke-width="2"/>
              <text x="210" y="138">MAIN FUSE</text>
            </g>

            <g onclick="showWiringInfo('Ignition Switch')" style="cursor:pointer">
              <rect x="115" y="195" width="190" height="45" rx="8"
                fill="#153957" stroke="#00d9ff" stroke-width="2"/>
              <text x="210" y="223">IGNITION SWITCH</text>
            </g>

            <g onclick="showWiringInfo('ECU')" style="cursor:pointer">
              <rect x="115" y="280" width="190" height="45" rx="8"
                fill="#153957" stroke="#00ff77" stroke-width="2"/>
              <text x="210" y="308">ECU</text>
            </g>

            <g onclick="showWiringInfo('Ignition Coil')" style="cursor:pointer">
              <rect x="115" y="365" width="190" height="45" rx="8"
                fill="#153957" stroke="#ff8c42" stroke-width="2"/>
              <text x="210" y="393">IGNITION COIL</text>
            </g>

            <g onclick="showWiringInfo('Fuel Pump')" style="cursor:pointer">
              <rect x="115" y="450" width="190" height="45" rx="8"
                fill="#153957" stroke="#c084fc" stroke-width="2"/>
              <text x="210" y="478">FUEL PUMP</text>
            </g>

            <g onclick="showWiringInfo('Sensors')" style="cursor:pointer">
              <rect x="270" y="575" width="120" height="45" rx="8"
                fill="#153957" stroke="#00d9ff" stroke-width="2"/>
              <text x="330" y="603">SENSORS</text>
            </g>

            <g onclick="showWiringInfo('Ground')" style="cursor:pointer">
              <rect x="15" y="575" width="100" height="45" rx="8"
                fill="#153957" stroke="#00ff77" stroke-width="2"/>
              <text x="65" y="603">GROUND</text>
            </g>

          </g>
        </svg>
      </div>

      <div id="wiringInfo" class="panel">
        <h3>⚙ COMPONENT DETAILS</h3>
        <p>Tap any component or wire to see its information.</p>
      </div>

      <button class="action-btn secondary"
        onclick="showBikes()">← BACK TO BIKES</button>
    </div>
  `;
}

// COMPONENT DETAILS

function showWiringInfo(component) {
  const information = {
    "Battery": "Stores electrical energy and supplies DC power to the motorcycle.",
    "Main Fuse": "Protects the electrical system against excessive current.",
    "Ignition Switch": "Controls the ignition power supply.",
    "ECU": "Controls engine management using information received from sensors.",
    "Ignition Coil": "Produces high voltage for the spark plug.",
    "Fuel Pump": "Supplies pressurised fuel to the injection system.",
    "Sensors": "Send engine operating information to the ECU.",
    "Ground": "Provides the electrical return path."
  };

  const box = document.getElementById("wiringInfo");
  if (!box) return;

  box.innerHTML = `
    <h3>⚙ ${escapeHTML(component)}</h3>
    <p>${escapeHTML(information[component] || "Information unavailable.")}</p>
  `;
}

// WIRE DETAILS

function showWireInfo(wire) {
  const box = document.getElementById("wiringInfo");
  if (!box) return;

  box.innerHTML = `
    <h3>⚡ ${escapeHTML(wire)}</h3>
    <p>Tap connected components to understand this learning circuit.</p>
  `;
}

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
        <button class="action-btn secondary" onclick="resetBikeView()">
          ↻ RESET VIEW
        </button>

        <button class="action-btn" id="wiringButton" onclick="toggleWiring()">
          ⚡ SHOW WIRING
        </button>

        <button class="action-btn secondary" onclick="zoomBike(1)">
          ＋ ZOOM IN
        </button>

        <button class="action-btn secondary" onclick="zoomBike(-1)">
          － ZOOM OUT
        </button>
      </div>

      <div class="legend">
        <span>🔴 Battery supply</span>
        <span>🟡 Ignition</span>
        <span>🔵 Sensor</span>
        <span>🟢 Signal</span>
      </div>
    </section>

    <div class="panel">
      <h3>3D CONTROLS</h3>
      <p>Drag to rotate. Pinch or mouse wheel to zoom.</p>
      <p>Conceptual 3D model, not factory CAD data.</p>
    </div>

    <button class="action-btn secondary" onclick="showBikes()">
      ← BACK TO MODELS
    </button>
  `;

  createApache3D();
}
// 3D BIKE CREATION

function createApache3D() {
  const area = document.getElementById("bike3d");
  if (!area || !window.THREE) {
    if (area) {
      area.innerHTML = "<p>3D library not loaded. Check internet connection.</p>";
    }
    return;
  }

  const THREE = window.THREE;

  try {
    bikeScene = new THREE.Scene();
    bikeScene.background = new THREE.Color(0x0b1727);

    bikeCamera = new THREE.PerspectiveCamera(
      40,
      area.clientWidth / Math.max(area.clientHeight, 1),
      0.1,
      100
    );

    bikeCamera.position.set(3.8, 2.8, 6.5);
    bikeCamera.lookAt(0, 1.1, 0);

    bikeRenderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "default"
    });

    bikeRenderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    bikeRenderer.setSize(
      Math.max(area.clientWidth, 300),
      Math.max(area.clientHeight, 350)
    );

    area.appendChild(bikeRenderer.domElement);

    bikeScene.add(
      new THREE.HemisphereLight(0xffffff, 0x25364a, 2)
    );

    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(4, 7, 5);
    bikeScene.add(light);

    const blueLight = new THREE.PointLight(0x008cff, 2, 12);
    blueLight.position.set(-3, 2, 2);
    bikeScene.add(blueLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color: 0x101e30,
        roughness: 0.8
      })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.04;
    bikeScene.add(floor);

    bikeScene.add(
      new THREE.GridHelper(30, 45, 0x087ca9, 0x1c3852)
    );

    bikeGroup = new THREE.Group();
    bikeScene.add(bikeGroup);

    const red = new THREE.MeshStandardMaterial({
      color: 0xc91629,
      metalness: 0.2,
      roughness: 0.3
    });

    const black = new THREE.MeshStandardMaterial({
      color: 0x15191f,
      roughness: 0.6
    });

    const silver = new THREE.MeshStandardMaterial({
      color: 0xa9b6c2,
      metalness: 0.8,
      roughness: 0.25
    });

    const metal = new THREE.MeshStandardMaterial({
      color: 0x6c7885,
      metalness: 0.8
    });

    const rubber = new THREE.MeshStandardMaterial({
      color: 0x080a0d,
      roughness: 0.95
    });

    const gold = new THREE.MeshStandardMaterial({
      color: 0xb58a38,
      metalness: 0.8
    });

    const white = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x334455
    });

    function box(x, y, z, sx, sy, sz, mat) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        mat
      );
      mesh.position.set(x, y, z);
      bikeGroup.add(mesh);
      return mesh;
    }

    function sphere(x, y, z, sx, sy, sz, mat) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 18),
        mat
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      bikeGroup.add(mesh);
      return mesh;
    }

    function rod(a, b, radius, mat) {
      const start = new THREE.Vector3(...a);
      const end = new THREE.Vector3(...b);
      const direction = new THREE.Vector3().subVectors(end, start);

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius, radius, direction.length(), 12
        ),
        mat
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
        rubber
      );
      tire.position.set(x, y, 0);
      bikeGroup.add(tire);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.43, 0.035, 8, 36),
        silver
      );
      rim.position.set(x, y, 0);
      bikeGroup.add(rim);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.28, 20),
        metal
      );
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, y, 0);
      bikeGroup.add(hub);

      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;

        rod(
          [x, y, 0],
          [
            x + Math.sin(angle) * 0.4,
            y + Math.cos(angle) * 0.4,
            0
          ],
          0.012,
          silver
        );
      }

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, 0.025, 32),
        silver
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.set(x, y, 0.17);
      bikeGroup.add(disc);
    }

    wheel(-1.35);
    wheel(1.45);

    // FRAME

    rod([-1.35, 0.72, 0], [-0.45, 1.45, 0], 0.075, black);
    rod([-0.45, 1.45, 0], [1, 1.4, 0], 0.075, black);
    rod([-1.35, 0.72, 0], [0, 0.75, 0], 0.06, silver);
    rod([0, 0.75, 0], [1.45, 0.68, 0], 0.055, black);
    rod([-0.45, 1.45, 0], [-0.05, 0.95, 0], 0.055, silver);

    // TANK AND SEAT

    sphere(0.05, 1.72, 0, 0.78, 0.36, 0.42, red);
    sphere(0.12, 1.94, 0, 0.45, 0.1, 0.37, black);
    sphere(-0.02, 1.66, 0.34, 0.48, 0.19, 0.08, red);
    sphere(-0.02, 1.66, -0.34, 0.48, 0.19, 0.08, red);

    sphere(-0.83, 1.57, 0, 0.68, 0.13, 0.34, black);
    sphere(-1.18, 1.43, 0, 0.38, 0.17, 0.35, red);

    // ENGINE

    box(-0.05, 0.95, 0, 0.68, 0.55, 0.48, metal);
    box(-0.05, 1.08, 0.27, 0.45, 0.24, 0.08, black);

    for (let i = 0; i < 5; i++) {
      box(-0.29 + i * 0.12, 1.19, 0.32,
        0.035, 0.18, 0.025, silver);
    }

    sphere(0, 0.82, 0.27, 0.23, 0.23, 0.09, silver);

    // FRONT FORK

    rod([1.45, 0.68, 0], [1, 1.88, 0], 0.065, gold);
    rod([1.45, 0.68, 0.13], [1, 1.88, 0.13], 0.045, silver);
    sphere(1.45, 1.25, 0, 0.52, 0.09, 0.3, red);

    // REAR SUSPENSION

    rod([-1.13, 0.82, 0.18], [-0.55, 1.4, 0.18], 0.055, gold);

    // EXHAUST

    rod([-0.25, 0.8, 0.32], [-0.75, 0.58, 0.36], 0.075, silver);
    rod([-0.75, 0.58, 0.36], [-1.22, 0.78, 0.36], 0.08, silver);
    sphere(-0.83, 0.6, 0.36, 0.48, 0.12, 0.13, black);

    // HANDLEBAR AND MIRRORS

    rod([0.9, 1.95, -0.45], [0.9, 1.95, 0.45], 0.035, black);
    rod([0.95, 1.85, 0], [0.9, 1.98, 0], 0.045, silver);

    rod([0.9, 1.96, 0.35], [0.86, 2.27, 0.38], 0.018, silver);
    rod([0.9, 1.96, -0.35], [0.86, 2.27, -0.38], 0.018, silver);

    sphere(0.86, 2.3, 0.38, 0.15, 0.09, 0.07, black);
    sphere(0.86, 2.3, -0.38, 0.15, 0.09, 0.07, black);

    // LIGHTS

    sphere(1.02, 1.79, 0, 0.23, 0.2, 0.25, black);
    sphere(1.22, 1.79, 0, 0.09, 0.13, 0.18, white);
    sphere(-1.47, 1.54, 0, 0.1, 0.1, 0.22, red);

    // FOOT PEGS AND STAND

    rod([-0.48, 0.72, 0], [-0.48, 0.68, 0.38], 0.035, silver);
    rod([0.42, 0.72, 0], [0.42, 0.68, 0.38], 0.035, silver);
    rod([-0.35, 0.65, 0], [-0.52, 0.08, 0.22], 0.035, silver);

    createWiringAnimation();

    // ROTATION CONTROLS

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = bikeRenderer.domElement;

    canvas.style.touchAction = "none";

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

    function stopDrag() {
      dragging = false;
    }

    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    // MOUSE WHEEL ZOOM

    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      bikeCamera.position.z += e.deltaY * 0.003;
      bikeCamera.position.z = Math.max(
        3,
        Math.min(10, bikeCamera.position.z)
      );
    }, { passive: false });

    // RENDER LOOP

    function animate() {
      if (!bikeRenderer || !bikeScene || !bikeCamera) return;

      animationId = requestAnimationFrame(animate);

      if (wiringVisible) {
        bikeWiringDots.forEach(dot => {
          dot.position.x = dot.userData.baseX +
            Math.sin(Date.now() * 0.003 + dot.userData.offset) * 0.03;
        });
      }

      bikeRenderer.render(bikeScene, bikeCamera);
    }

    animate();

    // RESPONSIVE RESIZE

    resizeHandler = () => {
      if (!bikeCamera || !bikeRenderer || !area.isConnected) return;

      const width = Math.max(area.clientWidth, 300);
      const height = Math.max(area.clientHeight, 350);

      bikeCamera.aspect = width / height;
      bikeCamera.updateProjectionMatrix();
      bikeRenderer.setSize(width, height);
    };

    window.addEventListener("resize", resizeHandler);

  } catch (error) {
    console.error("3D error:", error);
    area.innerHTML = "<p>Unable to create 3D model. Please reload.</p>";
  }
}

// WIRING ANIMATION

function createWiringAnimation() {
  const THREE = window.THREE;

  bikeWiringGroup = new THREE.Group();
  bikeScene.add(bikeWiringGroup);

  const wires = [
    { color: 0xff3333, points: [[-0.7, 1.3, 0.4], [-0.1, 1.05, 0.4], [0.2, 1.3, 0.4]] },
    { color: 0xffcc00, points: [[0.2, 1.3, 0.4], [0.8, 1.7, 0.2], [1, 1.8, 0]] },
    { color: 0x00ccff, points: [[-0.2, 1.0, 0.4], [0.6, 0.9, 0.4], [1.3, 0.8, 0]] },
    { color: 0x00ff66, points: [[-0.7, 1.4, 0], [-0.4, 1.6, 0], [0.1, 1.7, 0]] }
  ];

  wires.forEach(wire => {
    const points = wire.points.map(p =>
      new THREE.Vector3(p[0], p[1], p[2])
    );

    const curve = new THREE.CatmullRomCurve3(points);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 30, 0.018, 8, false),
      new THREE.MeshBasicMaterial({ color: wire.color })
    );

    bikeWiringGroup.add(tube);

    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshBasicMaterial({ color: wire.color })
      );

      const pos = curve.getPoint(i / 2);
      dot.position.copy(pos);
      dot.userData.baseX = pos.x;
      dot.userData.offset = i;
      bikeWiringGroup.add(dot);
      bikeWiringDots.push(dot);
    }
  });

  bikeWiringGroup.visible = false;
}

// WIRING BUTTON

function toggleWiring() {
  if (!bikeWiringGroup) return;

  wiringVisible = !wiringVisible;
  bikeWiringGroup.visible = wiringVisible;

  const button = document.getElementById("wiringButton");

  if (button) {
    button.textContent = wiringVisible
      ? "⚡ HIDE WIRING"
      : "⚡ SHOW WIRING";
  }
}

// RESET VIEW

function resetBikeView() {
  if (!bikeGroup || !bikeCamera) return;

  bikeGroup.rotation.set(0, 0, 0);
  bikeCamera.position.set(3.8, 2.8, 6.5);
  bikeCamera.lookAt(0, 1.1, 0);
}

// =====================================
// REFITE BIKE - BLUETOOTH CONNECTION
// =====================================

let bluetoothDevice = null;
let bluetoothServer = null;

function addBluetoothPanel() {
  if (document.getElementById("bluetoothPanel")) return;

  const panel = document.createElement("div");
  panel.id = "bluetoothPanel";

  panel.style.cssText = `
    background:#111827;
    color:white;
    padding:20px;
    margin:20px 0;
    border-radius:15px;
    border:1px solid #374151;
    text-align:center;
  `;

  panel.innerHTML = `
    <h2>🔵 REFITE BIKE BLUETOOTH</h2>
    <p id="btStatus">Status: Disconnected</p>
    <p id="btDevice">Device: Not Connected</p>

    <button id="btConnect"
      style="padding:12px 20px;background:#16a34a;color:white;border:0;border-radius:8px;">
      SCAN & CONNECT
    </button>

    <button id="btDisconnect"
      style="padding:12px 20px;background:#dc2626;color:white;border:0;border-radius:8px;margin-left:8px;">
      DISCONNECT
    </button>
  `;

  document.body.appendChild(panel);

  document.getElementById("btConnect")
    .addEventListener("click", connectBluetooth);

  document.getElementById("btDisconnect")
    .addEventListener("click", disconnectBluetooth);
}

async function connectBluetooth() {
  const status = document.getElementById("btStatus");
  const deviceName = document.getElementById("btDevice");

  if (!navigator.bluetooth) {
    status.textContent = "Bluetooth not supported. Use Android Chrome.";
    return;
  }

  if (!window.isSecureContext) {
    status.textContent = "Open website using HTTPS.";
    return;
  }

  try {
    status.textContent = "Searching Bluetooth devices...";

    bluetoothDevice = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true
    });

    bluetoothDevice.addEventListener(
      "gattserverdisconnected",
      () => {
        status.textContent = "Status: Disconnected";
        deviceName.textContent = "Device: Not Connected";
        bluetoothServer = null;
      }
    );

    status.textContent = "Connecting...";

    bluetoothServer = await bluetoothDevice.gatt.connect();

    status.textContent = "Status: Connected ✅";
    deviceName.textContent =
      "Device: " + (bluetoothDevice.name || "Unknown Device");

    console.log("Bluetooth connected:", bluetoothDevice.name);

  } catch (error) {
    status.textContent = "Connection failed: " + error.message;
  }
}

function disconnectBluetooth() {
  if (bluetoothDevice && bluetoothDevice.gatt.connected) {
    bluetoothDevice.gatt.disconnect();
  }

  bluetoothServer = null;

  document.getElementById("btStatus").textContent =
    "Status: Disconnected";

  document.getElementById("btDevice").textContent =
    "Device: Not Connected";
}

// Add Bluetooth panel when page loads
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", addBluetoothPanel);
} else {
  addBluetoothPanel();
}


