
"use strict";

// BIKE WIRING 3D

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

// BIKE LIST
function showBikes() {
  getContent().innerHTML = `
    <h2>🏍 Select Bike Model</h2>
    ${bikes.map((bike, index) => `
      <div class="panel">
        <h3>${bike}</h3>
        <button onclick="showDiagram(${index})">
          ⚡ Open Wiring Diagram
        </button>
        <button onclick="show3DBike(${index})">
          🏍 Open 3D Bike Model
        </button>
      </div>
    `).join("")}
  `;
}

// WIRING DIAGRAM
function showDiagram(index) {
  getContent().innerHTML = `
    <h2>⚡ ${bikes[index]} Wiring Diagram</h2>
    <div class="panel">
      <svg viewBox="0 0 340 360" width="100%">
        <g fill="#087da8" stroke="white" stroke-width="2">
          <rect x="100" y="20" width="140" height="45" rx="8"/>
          <rect x="100" y="105" width="140" height="45" rx="8"/>
          <rect x="100" y="190" width="140" height="45" rx="8"/>
          <rect x="100" y="275" width="140" height="45" rx="8"/>
        </g>
        <g fill="white" font-size="14" text-anchor="middle">
          <text x="170" y="48">BATTERY</text>
          <text x="170" y="133">MAIN FUSE</text>
          <text x="170" y="218">IGNITION</text>
          <text x="170" y="303">ECU</text>
        </g>
        <g stroke="#00d9ff" stroke-width="4" fill="none">
          <path d="M170 65 V105 M170 150 V190 M170 235 V275"/>
        </g>
      </svg>
      <p>Illustrative electrical circuit.</p>
      <p>Actual wiring may differ by model and variant.
      Verify using the correct factory service manual.</p>
    </div>
    <button onclick="showBikes()">⬅ Back to Bikes</button>
  `;
}

// 3D BIKE MODEL
function show3DBike(index) {
  getContent().innerHTML = `
    <h2>🏍 ${bikes[index]} - 3D Model</h2>
    <div class="panel">
      <p>Drag the model to rotate. Pinch to zoom.</p>
      <div id="bike3d"
        style="width:100%;height:350px;background:#101827;border-radius:12px;overflow:hidden;">
      </div>
      <p>3D demonstration model, not an exact factory bike model.</p>
    </div>
    <button onclick="showBikes()">⬅ Back to Bikes</button>
  `;

  load3D();
}

function load3D() {
  const area = document.getElementById("bike3d");

  if (!window.THREE) {
    area.innerHTML = `
      <p style="color:white;padding:20px">
        3D library load nahi hui. Internet connection check karo.
      </p>`;
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101827);

  const camera = new THREE.PerspectiveCamera(
    45, area.clientWidth / area.clientHeight, 0.1, 1000
  );
  camera.position.set(4, 3, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(area.clientWidth, area.clientHeight);
  area.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(5, 8, 5);
  scene.add(light);

  const bike = new THREE.Group();

  function wheel(x) {
    const geometry = new THREE.TorusGeometry(0.65, 0.09, 12, 40);
    const material = new THREE.MeshStandardMaterial({
      color: 0x222222
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, 0.75, 0);
    bike.add(mesh);
  }

  wheel(-1.5);
  wheel(1.5);

  function part(x, y, z, sx, sy, sz, color) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshStandardMaterial({ color })
    );
    mesh.position.set(x, y, z);
    bike.add(mesh);
  }

  part(0, 1.2, 0, 2.4, 0.15, 0.15, 0xff3333);
  part(0, 1.6, 0, 0.9, 0.5, 0.5, 0x087da8);
  part(-0.5, 0.9, 0, 0.8, 0.4, 0.5, 0x777777);
  part(1.5, 1.5, 0, 0.12, 1.5, 0.12, 0xcccccc);
  part(-1.5, 1.5, 0, 0.12, 1.5, 0.12, 0xcccccc);

  scene.add(bike);

  let dragging = false;
  let previousX = 0;
  let previousY = 0;

  renderer.domElement.addEventListener("pointerdown", e => {
    dragging = true;
    previousX = e.clientX;
    previousY = e.clientY;
  });

  renderer.domElement.addEventListener("pointerup", () => {
    dragging = false;
  });

  renderer.domElement.addEventListener("pointermove", e => {
    if (!dragging) return;
    bike.rotation.y += (e.clientX - previousX) * 0.01;
    bike.rotation.x += (e.clientY - previousY) * 0.01;
    previousX = e.clientX;
    previousY = e.clientY;
  });

  renderer.domElement.addEventListener("wheel", e => {
    camera.position.z += e.deltaY * 0.005;
    camera.position.z = Math.max(3, Math.min(12, camera.position.z));
  });

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }

  animate();
}

// PARTS DETAILS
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

// SEARCH
function searchParts() {
  const value = document.getElementById("search").value.toLowerCase();

  const results = parts.filter(p =>
    p[0].toLowerCase().includes(value)
  );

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

// ADMIN
function showAdmin() {
  getContent().innerHTML = `
    <h2>⚙️ Admin Panel</h2>
    <p>Admin features coming soon.</p>
  `;
}
