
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
  ["ECU", "Controls engine electronic functions"],
  ["Main Fuse", "Protects the main electrical circuit"],
  ["Ignition Coil", "Produces high voltage for spark"],
  ["Fuel Injector", "Supplies fuel to engine"],
  ["Crankshaft Sensor", "Detects crankshaft position"],
  ["Regulator Rectifier", "Regulates charging voltage"],
  ["Starter Relay", "Controls starter motor current"],
  ["ABS Sensor", "Measures wheel rotation"]
];

function showBikes() {
  const area = document.getElementById("content");
  area.innerHTML = "<h2>🏍 Select Bike Model</h2>";

  bikes.forEach((bike, i) => {
    area.innerHTML += `
      <div class="panel">
        <h3>${bike}</h3>
        <button onclick="showDiagram(${i})">
          Open Wiring Diagram
        </button>
      </div>`;
  });
}

function showDiagram(index) {
  const area = document.getElementById("content");
  area.innerHTML = `
    <h2>${bikes[index]}</h2>
    <div class="panel">
      <h3>Electrical System</h3>
      <p>🔋 Battery → Main Fuse → Ignition Switch</p>
      <p>⚡ ECU → Sensors → Engine Control</p>
      <p>🔌 Regulator → Battery Charging</p>
      <p>Note: Illustrative connections only. Verify model-specific wiring before repair.</p>
    </div>
    <button onclick="showBikes()">Back to Bikes</button>
  `;
}

function showParts() {
  const area = document.getElementById("content");
  area.innerHTML = "<h2>🔧 Electrical Parts Details</h2>";

  parts.forEach(part => {
    area.innerHTML += `
      <div class="panel">
        <h3>${part[0]}</h3>
        <p>${part[1]}</p>
      </div>`;
  });
}

function searchParts() {
  const value = document.getElementById("search").value.toLowerCase();
  const result = parts.filter(p =>
    p[0].toLowerCase().includes(value)
  );

  document.getElementById("content").innerHTML =
    "<h2>Search Results</h2>" +
    result.map(p => `
      <div class="panel">
        <h3>${p[0]}</h3>
        <p>${p[1]}</p>
      </div>
    `).join("");
}

function showAdmin() {
  document.getElementById("content").innerHTML = `
    <h2>Admin Panel</h2>
    <p>Admin panel setup is pending.</p>
    <p>Secure login will be added in a later step.</p>
  `;
}
