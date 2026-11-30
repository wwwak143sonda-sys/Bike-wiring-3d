
"use strict";

// ========================================
// REFITE BIKE - SMART GARAGE
// COMPLETE 3D + INTERACTIVE WIRING
// ========================================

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
  ["Starter Relay", "Controls starter motor", "⚙️"],
  ["ABS Sensor", "Measures wheel rotation", "🛞"],
  ["Ignition Switch", "Controls ignition power", "🔑"],
  ["Horn", "Produces warning sound", "📢"],
  ["Headlight", "Provides front illumination", "💡"]
];

let currentBikeIndex = 1;
let scene, camera, renderer, bikeGroup;
let wiringGroup = null;
let animationId = null;
let resizeHandler = null;
let wiringVisible = false;
let bluetoothDevice = null;
let bluetoothServer = null;

const $ = id => document.getElementById(id);

function getContent() {
  return $("content");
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

  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }

  scene = camera = renderer = bikeGroup = null;
  wiringGroup = null;
  wiringVisible = false;
}

function showDashboard() {
  show3DBike(1);
}

function showBikes() {
  cleanup3D();

  getContent().innerHTML = `
    <div class="panel">
      <h2>🏍️ MOTORCYCLE GARAGE</h2>
      <p>Select your motorcycle.</p>
    </div>
    <div class="bike-grid">
      ${bikes.map((bike, i) => `
        <div class="bike-card">
          <div class="bike-icon">🏍️</div>
          <h3>${bike}</h3>
          <button onclick="show3DBike(${i})">3D MODEL</button>
          <button onclick="showDiagram(${i})">⚡ WIRING</button>
        </div>
      `).join("")}
    </div>
  `;
}

function showParts() {
  cleanup3D();

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚙️ ELECTRICAL PARTS LIBRARY</h2>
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

// ========================================
// 3D MODEL PAGE
// ========================================

function show3DBike(index) {
  if (index < 0 || index >= bikes.length) return;

  cleanup3D();
  currentBikeIndex = index;

  getContent().innerHTML = `
    <div class="panel">
      <h2>🏍️ ${bikes[index]}</h2>
      <p>Interactive 3D Motorcycle Explorer</p>
    </div>

    <div id="bike3d"
      style="width:100%;height:390px;min-height:350px;
      overflow:hidden;border-radius:12px;background:#0b1727;">
    </div>

    <div class="controls">
      <button onclick="resetBikeView()">↻ RESET</button>
      <button id="wiringButton" onclick="toggleWiring()">⚡ SHOW WIRING</button>
      <button onclick="zoomBike(1)">＋ ZOOM</button>
      <button onclick="zoomBike(-1)">－ ZOOM</button>
    </div>

    <div class="panel">
      <p>Drag to rotate the motorcycle. Pinch or scroll to zoom.</p>
      <button onclick="showDiagram(${index})">OPEN WIRING DIAGRAM</button>
      <button onclick="showBikes()">SELECT ANOTHER BIKE</button>
    </div>
  `;

  createApache3D();
}

// ========================================
// 3D MOTORCYCLE CREATION
// ========================================

function createApache3D() {
  const area = $("bike3d");

  if (!area || !window.THREE) {
    if (area) area.innerHTML =
      "<p style='padding:20px'>Three.js not loaded. Check internet connection.</p>";
    return;
  }

  const THREE = window.THREE;

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1727);

    camera = new THREE.PerspectiveCamera(
      40, area.clientWidth / area.clientHeight, 0.1, 100
    );

    camera.position.set(3.8, 2.8, 6.5);
    camera.lookAt(0, 1.1, 0);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "default"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(area.clientWidth, area.clientHeight);
    area.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x25364a, 2));

    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(4, 7, 5);
    scene.add(light);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({ color: 0x101e30 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.04;
    scene.add(floor);

    scene.add(new THREE.GridHelper(30, 45, 0x087ca9, 0x1c3852));

    bikeGroup = new THREE.Group();
    scene.add(bikeGroup);

    const red = new THREE.MeshStandardMaterial({ color: 0xc91629 });
    const black = new THREE.MeshStandardMaterial({ color: 0x15191f });
    const silver = new THREE.MeshStandardMaterial({
      color: 0xa9b6c2, metalness: 0.7
    });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x080a0d });
    const gold = new THREE.MeshStandardMaterial({ color: 0xb58a38 });
    const white = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0x334455
    });

    function box(x, y, z, sx, sy, sz, mat) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz), mat
      );
      mesh.position.set(x, y, z);
      bikeGroup.add(mesh);
    }

    function sphere(x, y, z, sx, sy, sz, mat) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 18), mat
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      bikeGroup.add(mesh);
    }

    function rod(a, b, radius, mat) {
      const start = new THREE.Vector3(...a);
      const end = new THREE.Vector3(...b);
      const direction = new THREE.Vector3().subVectors(end, start);

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius, radius, direction.length(), 12
        ), mat
      );

      mesh.position.copy(start).add(end).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize()
      );
      bikeGroup.add(mesh);
    }

    // WHEELS

    function wheel(x) {
      const y = 0.68;

      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.13, 12, 40), rubber
      );
      tire.position.set(x, y, 0);
      bikeGroup.add(tire);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.43, 0.035, 8, 36), silver
      );
      rim.position.set(x, y, 0);
      bikeGroup.add(rim);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.28, 20), silver
      );
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, y, 0);
      bikeGroup.add(hub);

      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        rod(
          [x, y, 0],
          [x + Math.sin(angle) * 0.4,
           y + Math.cos(angle) * 0.4, 0],
          0.012, silver
        );
      }

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, 0.025, 32), silver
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

    box(-0.05, 0.95, 0, 0.68, 0.55, 0.48, silver);
    box(-0.05, 1.08, 0.27, 0.45, 0.24, 0.08, black);

    for (let i = 0; i < 5; i++) {
      box(-0.29 + i * 0.12, 1.19, 0.32,
        0.035, 0.18, 0.025, black);
    }

    sphere(0, 0.82, 0.27, 0.23, 0.23, 0.09, silver);

    // FRONT FORK AND REAR SUSPENSION

    rod([1.45, 0.68, 0], [1, 1.88, 0], 0.065, gold);
    rod([1.45, 0.68, 0.13], [1, 1.88, 0.13], 0.045, silver);
    sphere(1.45, 1.25, 0, 0.52, 0.09, 0.3, red);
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

    // LIGHTS AND STAND

    sphere(1.02, 1.79, 0, 0.23, 0.2, 0.25, black);
    sphere(1.22, 1.79, 0, 0.09, 0.13, 0.18, white);
    sphere(-1.47, 1.54, 0, 0.1, 0.1, 0.22, red);
    rod([-0.35, 0.65, 0], [-0.52, 0.08, 0.22], 0.035, silver);

    // WIRING

    createWiringAnimation();

    // TOUCH AND MOUSE ROTATION

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;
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
      bikeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, bikeGroup.rotation.x));

      lastX = e.clientX;
      lastY = e.clientY;
    });

    canvas.addEventListener("pointerup", () => dragging = false);
    canvas.addEventListener("pointercancel", () => dragging = false);

    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      zoomBike(e.deltaY > 0 ? -1 : 1);
    }, { passive: false });

    // ANIMATION

    function animate() {
      if (!renderer || !scene || !camera) return;

      animationId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }

    animate();

    // RESIZE

    resizeHandler = () => {
      if (!camera || !renderer || !area.isConnected) return;

      const width = area.clientWidth;
      const height = area.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", resizeHandler);

  } catch (error) {
    console.error("3D Model Error:", error);
    area.innerHTML =
      "<p style='padding:20px'>3D model error: " + error.message + "</p>";
  }
}

// ========================================
// 3D WIRING ANIMATION
// ========================================

function createWiringAnimation() {
  const THREE = window.THREE;

  wiringGroup = new THREE.Group();
  bikeGroup.add(wiringGroup);

  const wires = [
    { color: 0xff3333, points: [[-0.7,1.3,0.4],[-0.1,1.05,0.4],[0.2,1.3,0.4]] },
    { color: 0xffcc00, points: [[0.2,1.3,0.4],[0.8,1.7,0.2],[1,1.8,0]] },
    { color: 0x00ccff, points: [[-0.2,1,0.4],[0.6,0.9,0.4],[1.3,0.8,0]] },
    { color: 0x00ff66, points: [[-0.7,1.4,0],[-0.4,1.6,0],[0.1,1.7,0]] }
  ];

  wires.forEach(wire => {
    const curve = new THREE.CatmullRomCurve3(
      wire.points.map(p => new THREE.Vector3(...p))
    );

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 30, 0.018, 8, false),
      new THREE.MeshBasicMaterial({ color: wire.color })
    );

    wiringGroup.add(tube);
  });

  wiringGroup.visible = false;
}

function toggleWiring() {
  if (!wiringGroup) return;

  wiringVisible = !wiringVisible;
  wiringGroup.visible = wiringVisible;

  const button = $("wiringButton");
  if (button) {
    button.textContent = wiringVisible
      ? "⚡ HIDE WIRING"
      : "⚡ SHOW WIRING";
  }
}

function resetBikeView() {
  if (!bikeGroup || !camera) return;

  bikeGroup.rotation.set(0, 0, 0);
  camera.position.set(3.8, 2.8, 6.5);
  camera.lookAt(0, 1.1, 0);
}

function zoomBike(direction) {
  if (!camera) return;

  camera.position.z = Math.max(
    3, Math.min(10, camera.position.z - direction * 0.5)
  );
}

// ========================================
// INTERACTIVE WIRING DIAGRAM
// ========================================

function showDiagram(index) {
  cleanup3D();
  currentBikeIndex = index;

  getContent().innerHTML = `
    <div class="panel">
      <h2>⚡ ${bikes[index]} WIRING EXPLORER</h2>
      <p>Learning diagram - not a factory wiring schematic.</p>
    </div>

    <div style="overflow-x:auto;background:#07111f;padding:8px;border-radius:12px">
      <svg viewBox="0 0 420 660" width="100%"
        style="min-width:320px;display:block">

        <g fill="none" stroke-width="5" stroke-linecap="round">
          <path d="M210 65 V110" stroke="#ff4545"/>
          <path d="M210 155 V195" stroke="#ffd43b"/>
          <path d="M210 240 V280" stroke="#00d9ff"/>
          <path d="M210 325 V365" stroke="#00ff77"/>
          <path d="M210 410 V450" stroke="#ff8c42"/>
          <path d="M210 495 V535" stroke="#c084fc"/>
          <path d="M210 325 H350 V575" stroke="#00d9ff"/>
          <path d="M210 65 H65 V575" stroke="#00ff77"/>
        </g>

        <g fill="white" font-size="13" text-anchor="middle"
          font-weight="bold">

          ${[
            ["Battery",115,20,190,45,"#ff4545"],
            ["Main Fuse",115,110,190,45,"#ffd43b"],
            ["Ignition Switch",115,195,190,45,"#00d9ff"],
            ["ECU",115,280,190,45,"#00ff77"],
            ["Ignition Coil",115,365,190,45,"#ff8c42"],
            ["Fuel Pump",115,450,190,45,"#c084fc"],
            ["Sensors",270,575,120,45,"#00d9ff"],
            ["Ground",15,575,100,45,"#00ff77"]
          ].map(p => `
            <g onclick="showWiringInfo('${p[0]}')" style="cursor:pointer">
              <rect x="${p[1]}" y="${p[2]}" width="${p[3]}"
                height="${p[4]}" rx="8" fill="#153957"
                stroke="${p[5]}" stroke-width="2"/>
              <text x="${p[1]+p[3]/2}" y="${p[2]+28}">${p[0].toUpperCase()}</text>
            </g>
          `).join("")}
        </g>
      </svg>
    </div>

    <div id="wiringInfo" class="panel">
      <h3>⚙️ COMPONENT DETAILS</h3>
      <p>Tap any component to see information.</p>
    </div>

    <button onclick="show3DBike(${index})">🏍️ OPEN 3D MODEL</button>
    <button onclick="showBikes()">← BACK TO BIKES</button>
  `;
}

function showWiringInfo(component) {
  const info = {
    "Battery": "Stores electrical energy and supplies DC power.",
    "Main Fuse": "Protects electrical circuits from excessive current.",
    "Ignition Switch": "Controls the ignition power supply.",
    "ECU": "Controls engine management using sensor information.",
    "Ignition Coil": "Produces high voltage for the spark plug.",
    "Fuel Pump": "Supplies pressurised fuel to the injection system.",
    "Sensors": "Send engine operating information to the ECU.",
    "Ground": "Provides the electrical return path."
  };

  const box = $("wiringInfo");
  if (!box) return;

  box.innerHTML = `
    <h3>⚙️ ${component}</h3>
    <p>${info[component] || "Information unavailable."}</p>
  `;
}

// ========================================
// BLUETOOTH
// ========================================

async function connectBluetooth() {
  const status = $("btStatus");
  const deviceName = $("btDevice");

  if (!navigator.bluetooth) {
    if (status) status.textContent =
      "Web Bluetooth unavailable. Compatible BLE adapter/browser required.";
    return;
  }

  if (!window.isSecureContext) {
    if (status) status.textContent = "Open website using HTTPS.";
    return;
  }

  try {
    if (status) status.textContent = "Searching Bluetooth devices...";

    bluetoothDevice = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: []
    });

    if (deviceName) {
      deviceName.textContent = "Device: " + (bluetoothDevice.name || "Unknown");
    }

    bluetoothDevice.addEventListener("gattserverdisconnected", () => {
      if (status) status.textContent = "Status: Disconnected";
      bluetoothServer = null;
    });

    if (!bluetoothDevice.gatt) {
      throw new Error("This device does not provide a GATT connection.");
    }

    bluetoothServer = await bluetoothDevice.gatt.connect();

    if (status) status.textContent = "Status: Connected";
  } catch (error) {
    if (status) status.textContent = "Connection failed: " + error.message;
  }
}

function disconnectBluetooth() {
  if (bluetoothDevice?.gatt?.connected) {
    bluetoothDevice.gatt.disconnect();
  }

  bluetoothServer = null;

  if ($("btStatus")) $("btStatus").textContent = "Status: Disconnected";
  if ($("btDevice")) $("btDevice").textContent = "Device: Not Connected";
}

// ========================================
// START APPLICATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  if (getContent()) {
    showDashboard();
  }
});
 
// ========================================
// WEBSITE MANAGEMENT
// ========================================

window.openWebsiteManagement = function () {
  const panel = document.getElementById("websiteManagementContent");

  if (!panel) {
    alert("Website Management section not found. Check index.html");
    return;
  }

  panel.style.display = "block";
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.closeWebsiteManagement = function () {
  const panel = document.getElementById("websiteManagementContent");

  if (panel) {
    panel.style.display = "none";
  }
};

