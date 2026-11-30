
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

function 
function showDiagram(index) {
  const area = document.getElementById("content");

  area.innerHTML = `
    <h2>⚡ ${bikes[index]} Wiring</h2>

    <div class="panel">
      <h3>Electrical Circuit</h3>

      <svg viewBox="0 0 340 310"
           width="100%" style="max-width:500px">

        <g fill="none" stroke="#00c8ff"
           stroke-width="4">
          <path d="M100 55 V105 H240 V155"/>
          <path d="M240 195 V245 H100 V275"/>
        </g>

        <g stroke="#ffffff" stroke-width="2">
          <rect x="55" y="15" width="90" height="40"
                rx="6" fill="#087da8"/>
          <rect x="195" y="105" width="90" height="50"
                rx="6" fill="#087da8"/>
          <rect x="195" y="195" width="90" height="50"
                rx="6" fill="#087da8"/>
          <rect x="55" y="245" width="90" height="40"
                rx="6" fill="#087da8"/>
        </g>

        <g fill="white" font-size="12"
           text-anchor="middle">
          <text x="100" y="40">BATTERY</text>
          <text x="240" y="135">MAIN FUSE</text>
          <text x="240" y="225">IGNITION</text>
          <text x="100" y="270">ECU</text>
        </g>

        <path d="M100 55 V105 H240 V155"
          stroke="#ffff00" stroke-width="4"
          stroke-dasharray="8 8" fill="none">
          <animate attributeName="stroke-dashoffset"
            from="32" to="0" dur="1s"
            repeatCount="indefinite"/>
        </path>
      </svg>

      <p>Yellow moving line = illustrative current flow</p>
      <p>Educational schematic only. Not a verified
      model-specific wiring diagram.</p>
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
