
"use strict";

// BIKE WIRING 3D - APACHE RTR 160 4V

const bikes = [
  "TVS Apache RTR 160 2V",
  "TVS Apache RTR 160 4V",
  "TVS Apache RTR 200 4V",
  "TVS Raider 125",
  "TVS Jupiter",
  "TVS Ntorq 125"
];

const parts = [
  ["Battery", "Stores electrical energy"],
  ["Main Fuse", "Protects the main circuit"],
  ["ECU", "Controls engine functions"],
  ["Ignition Coil", "Produces high voltage spark"],
  ["Fuel Injector", "Supplies fuel to engine"],
  ["Crankshaft Sensor", "Detects crankshaft position"],
  ["Regulator Rectifier", "Controls charging voltage"],
  ["Starter Relay", "Controls starter motor"],
  ["ABS Sensor", "Measures wheel rotation"],
  ["Ignition Switch", "Controls ignition power"],
  ["Horn", "Produces warning sound"],
  ["Headlight", "Provides front illumination"]
];

function getContent() {
  return document.getElementById("content");
}

function showBikes() {
  getContent().innerHTML = `
    <h2>🏍 Select Bike Model</h2>
    ${bikes.map((bike, i) => `
      <div class="panel">
        <h3>${bike}</h3>
        <button onclick="showDiagram(${i})">⚡ Wiring Diagram</button>
        <button onclick="show3DBike(${i})">🏍 Open 3D Model</button>
      </div>
    `).join("")}
  `;
}

function showParts() {
  getContent().innerHTML = `
    <h2>🔧 Electrical Parts</h2>
    ${parts.map(p => `
      <div class="panel">
        <h3>⚡ ${p[0]}</h3>
        <p>${p[1]}</p>
      </div>
    `).join("")}
  `;
}

function searchParts() {
  const value = document.getElementById("search").value.toLowerCase();
  const results = parts.filter(p => p[0].toLowerCase().includes(value));

  getContent().innerHTML = `
    <h2>🔍 Search Results</h2>
    ${results.map(p => `
      <div class="panel">
        <h3>${p[0]}</h3>
        <p>${p[1]}</p>
      </div>
    `).join("") || "<p>No components found.</p>"}
  `;
}

function showAdmin() {
  getContent().innerHTML = `
    <h2>⚙️ Admin Panel</h2>
    <p>Admin features coming soon.</p>
  `;
}

function showDiagram(index) {
  getContent().innerHTML = `
    <h2>⚡ ${bikes[index]} Wiring</h2>
    <div class="panel">
      <p>Illustrative electrical circuit</p>
      <svg viewBox="0 0 320 350" width="100%">
        <g fill="#087da8" stroke="white" stroke-width="2">
          <rect x="90" y="15" width="140" height="45" rx="7"/>
          <rect x="90" y="105" width="140" height="45" rx="7"/>
          <rect x="90" y="195" width="140" height="45" rx="7"/>
          <rect x="90" y="285" width="140" height="45" rx="7"/>
        </g>
        <g fill="white" font-size="13" text-anchor="middle">
          <text x="160" y="43">BATTERY</text>
          <text x="160" y="133">MAIN FUSE</text>
          <text x="160" y="223">IGNITION</text>
          <text x="160" y="313">ECU</text>
        </g>
        <g stroke="#00d9ff" stroke-width="4" fill="none">
          <path d="M160 60 V105 M160 150 V195 M160 240 V285"/>
        </g>
      </svg>
      <p>Illustrative diagram only. Verify actual connections with the correct factory service manual.</p>
    </div>
    <button onclick="showBikes()">⬅ Back</button>
  `;
}

// 3D MODEL SCREEN

function show3DBike(index) {
  getContent().innerHTML = `
    <h2>🏍 ${bikes[index]} - 3D MODEL</h2>
    <div class="panel">
      <p>Drag to rotate. Pinch to zoom.</p>

      <div id="bike3d"
        style="width:100%;height:520px;background:#101827;border-radius:12px;overflow:hidden;touch-action:none;">
      </div>

      <button onclick="resetBikeView()">Reset View</button>
      <button id="wiringButton" onclick="toggleWiring()">⚡ Show Wiring Animation</button>

      <p style="color:#00d9ff">
        Red: Battery supply | Yellow: Ignition | Blue: Sensor | Green: Signal
      </p>

      <p>Conceptual RTR 160 4V-inspired model, not factory CAD data.</p>
    </div>
    <button onclick="showBikes()">⬅ Back to Bikes</button>
  `;

  createApache3D();
}

// 3D VARIABLES

let bikeCamera = null;
let bikeScene = null;
let bikeRenderer = null;
let bikeGroup = null;
let bikeResizeObserver = null;

let bikeWiringGroup = null;
let bikeWiringDots = [];
let wiringVisible = false;

// CREATE 3D BIKE

function createApache3D() {
  const area = document.getElementById("bike3d");

  if (!window.THREE) {
    area.innerHTML =
      "<p style='color:white;padding:20px'>3D library load nahi hui. Internet check karo.</p>";
    return;
  }

  const THREE = window.THREE;

  bikeScene = new THREE.Scene();
  bikeScene.background = new THREE.Color(0x101827);

  bikeCamera = new THREE.PerspectiveCamera(
    38,
    area.clientWidth / area.clientHeight,
    0.1,
    100
  );

  bikeCamera.position.set(2.8, 2.0, 4.5);
  bikeCamera.lookAt(0, 1.15, 0);

  bikeRenderer = new THREE.WebGLRenderer({ antialias: true });
  bikeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  bikeRenderer.setSize(area.clientWidth, area.clientHeight);

  area.appendChild(bikeRenderer.domElement);

  bikeScene.add(
    new THREE.HemisphereLight(0xffffff, 0x303040, 2)
  );

  const light = new THREE.DirectionalLight(0xffffff, 2.5);
  light.position.set(4, 8, 6);
  bikeScene.add(light);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x202b3a })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  bikeScene.add(floor);

  bikeGroup = new THREE.Group();
  bikeScene.add(bikeGroup);

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xc91425,
    roughness: 0.4
  });

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x17191d
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0x9ba4ad,
    metalness: 0.8
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x777f88,
    metalness: 0.8
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x111111
  });

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xb78b38,
    metalness: 0.8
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
      new THREE.SphereGeometry(1, 32, 24),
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
        radius,
        radius,
        direction.length(),
        16
      ),
      mat
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    bikeGroup.add(mesh);
  }

  function wheel(x) {
    const y = 0.68;

    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.13, 16, 48),
      rubberMat
    );

    tire.position.set(x, y, 0);
    bikeGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.035, 10, 40),
      silverMat
    );

    rim.position.set(x, y, 0);
    bikeGroup.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.28, 24),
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
      new THREE.CylinderGeometry(0.29, 0.29, 0.025, 40),
      silverMat
    );

    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, y, 0.17);
    bikeGroup.add(disc);
  }

  // WHEELS

  wheel(-1.35);
  wheel(1.45);

  // FRAME

  rod([-1.35, 0.72, 0], [-0.45, 1.45, 0], 0.075, blackMat);
  rod([-0.45, 1.45, 0], [1.0, 1.4, 0], 0.075, blackMat);
  rod([-1.35, 0.72, 0], [0, 0.75, 0], 0.06, silverMat);
  rod([0, 0.75, 0], [1.45, 0.68, 0], 0.055, blackMat);

  // FUEL TANK

  sphere(0.05, 1.72, 0, 0.78, 0.36, 0.42, redMat);
  sphere(0.12, 1.94, 0, 0.45, 0.10, 0.37, blackMat);
  sphere(-0.02, 1.66, 0.34, 0.48, 0.19, 0.08, redMat);
  sphere(-0.02, 1.66, -0.34, 0.48, 0.19, 0.08, redMat);

  // SEAT AND BODY

  sphere(-0.83, 1.57, 0, 0.68, 0.13, 0.34, blackMat);
  sphere(-1.18, 1.43, 0, 0.38, 0.17, 0.35, redMat);

  // ENGINE

  box(-0.05, 0.95, 0, 0.68, 0.55, 0.48, metalMat);
  box(-0.05, 1.08, 0.27, 0.45, 0.24, 0.08, blackMat);

  for (let i = 0; i < 5; i++) {
    box(
      -0.29 + i * 0.12,
      1.19,
      0.32,
      0.035,
      0.18,
      0.025,
      silverMat
    );
  }

  sphere(0, 0.82, 0.27, 0.23, 0.23, 0.09, silverMat);

  // FRONT SUSPENSION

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

  // HEADLIGHT AND TAILLIGHT

  sphere(1.02, 1.79, 0, 0.23, 0.20, 0.25, blackMat);
  sphere(1.22, 1.79, 0, 0.09, 0.13, 0.18, whiteMat);
  sphere(-1.47, 1.54, 0, 0.10, 0.10, 0.22, redMat);

  // FOOT PEGS

  rod([-0.48, 0.72, 0], [-0.48, 0.68, 0.38], 0.035, silverMat);
  rod([0.42, 0.72, 0], [0.42, 0.68, 0.38], 0.035, silverMat);

  // SIDE STAND

  rod([-0.35, 0.65, 0], [-0.52, 0.08, 0.22], 0.035, silverMat);

  // SHADOW

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.8, 48),
    new THREE.MeshBasicMaterial({
      color: 0x080b10,
      transparent: true,
      opacity: 0.5
    })
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  shadow.scale.set(1.3, 0.55, 1);
  bikeScene.add(shadow);

  // CREATE WIRING ON BIKE

  createWiringAnimation();

  // ROTATE BIKE

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  bikeRenderer.domElement.addEventListener("pointerdown", e => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    bikeRenderer.domElement.setPointerCapture(e.pointerId);
  });

  bikeRenderer.domElement.addEventListener("pointermove", e => {
    if (!dragging) return;

    bikeGroup.rotation.y += (e.clientX - lastX) * 0.012;
    bikeGroup.rotation.x += (e.clientY - lastY) * 0.006;

    lastX = e.clientX;
    lastY = e.clientY;
  });

  bikeRenderer.domElement.addEventListener("pointerup", () => {
    dragging = false;
  });

  bikeRenderer.domElement.addEventListener("pointercancel", () => {
    dragging = false;
  });

  // ZOOM

  bikeRenderer.domElement.addEventListener("wheel", e => {
    bikeCamera.position.z += e.deltaY * 0.006;

    bikeCamera.position.z = Math.max(
      2.8,
      Math.min(9, bikeCamera.position.z)
    );
  });

  // RESIZE

  bikeResizeObserver = new ResizeObserver(() => {
    if (!area.clientWidth) return;

    bikeCamera.aspect = area.clientWidth / area.clientHeight;
    bikeCamera.updateProjectionMatrix();

    bikeRenderer.setSize(
      area.clientWidth,
      area.clientHeight
    );
  });

  bikeResizeObserver.observe(area);

  // ANIMATION LOOP

  function animate() {
    if (!document.getElementById("bike3d")) {
      if (bikeResizeObserver) {
        bikeResizeObserver.disconnect();
        bikeResizeObserver = null;
      }

      bikeRenderer.dispose();
      bikeRenderer = null;
      return;
    }

    requestAnimationFrame(animate);

    updateWiringAnimation();

    bikeRenderer.render(bikeScene, bikeCamera);
  }

  animate();
}

// 3D WIRING ANIMATION

function createWiringAnimation() {
  const THREE = window.THREE;

  bikeWiringGroup = new THREE.Group();
  bikeGroup.add(bikeWiringGroup);

  bikeWiringDots = [];
  wiringVisible = false;

  const paths = [
    {
      name: "Battery to Main Fuse",
      color: 0xff3333,
      points: [
        [-0.65, 1.15, 0.30],
        [-0.45, 1.30, 0.30],
        [-0.20, 1.30, 0.30]
      ]
    },
    {
      name: "Main Fuse to Ignition",
      color: 0xffcc00,
      points: [
        [-0.20, 1.30, 0.30],
        [0.10, 1.25, 0.30],
        [0.25, 1.05, 0.30]
      ]
    },
    {
      name: "ECU to Sensor",
      color: 0x00ccff,
      points: [
        [0.25, 1.05, 0.30],
        [0.65, 1.35, 0.30],
        [0.95, 1.60, 0.20]
      ]
    },
    {
      name: "ECU to Engine",
      color: 0x00ff66,
      points: [
        [0.25, 1.05, 0.30],
        [0.55, 0.90, 0.30],
        [0.95, 0.85, 0.20]
      ]
    }
  ];

  paths.forEach(path => {
    const points = path.points.map(
      p => new THREE.Vector3(p[0], p[1], p[2])
    );

    const curve = new THREE.CatmullRomCurve3(points);

    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, 0.025, 8, false),
      new THREE.MeshBasicMaterial({
        color: path.color
      })
    );

    bikeWiringGroup.add(wire);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 16),
      new THREE.MeshBasicMaterial({
        color: path.color
      })
    );

    bikeWiringGroup.add(dot);

    bikeWiringDots.push({
      dot: dot,
      curve: curve,
      progress: Math.random()
    });
  });

  bikeWiringGroup.visible = false;
}

// SHOW / HIDE WIRING

function toggleWiring() {
  if (!bikeWiringGroup) return;

  wiringVisible = !wiringVisible;
  bikeWiringGroup.visible = wiringVisible;

  const button = document.getElementById("wiringButton");

  if (button) {
    button.textContent = wiringVisible
      ? "⚡ Hide Wiring Animation"
      : "⚡ Show Wiring Animation";
  }
}

// MOVING CURRENT DOTS

function updateWiringAnimation() {
  if (!wiringVisible || !bikeWiringDots.length) return;

  bikeWiringDots.forEach(item => {
    item.progress += 0.008;

    if (item.progress > 1) {
      item.progress = 0;
    }

    const position = item.curve.getPoint(item.progress);
    item.dot.position.copy(position);
  });
}

// RESET VIEW

function resetBikeView() {
  if (!bikeGroup || !bikeCamera) return;

  bikeGroup.rotation.set(0, 0, 0);

  bikeCamera.position.set(2.8, 2.0, 4.5);
  bikeCamera.lookAt(0, 1.15, 0);
    }
