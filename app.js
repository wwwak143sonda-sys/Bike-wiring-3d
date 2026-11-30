
"use strict";

// BIKE WIRING 3D - MAIN APPLICATION

const bikes = [
  "TVS Apache RTR 160 2V",
  "TVS Apache RTR 160 4V",
  "TVS Apache RTR 200 4V",
  "TVS Raider 125",
  "TVS Jupiter",
  "TVS Ntorq 125"
];

const parts = [
  {name:"Battery", detail:"Stores electrical energy"},
  {name:"Main Fuse", detail:"Protects the main circuit"},
  {name:"ECU", detail:"Controls electronic engine functions"},
  {name:"Ignition Coil", detail:"Produces high voltage for spark"},
  {name:"Fuel Injector", detail:"Supplies fuel to engine"},
  {name:"Crankshaft Sensor", detail:"Detects crankshaft position"},
  {name:"Regulator Rectifier", detail:"Regulates charging voltage"},
  {name:"Starter Relay", detail:"Controls starter motor current"},
  {name:"ABS Sensor", detail:"Measures wheel rotation"},
  {name:"Ignition Switch", detail:"Controls ignition power"},
  {name:"Horn", detail:"Produces warning sound"},
  {name:"Headlight", detail:"Provides front illumination"}
];

function getContent() {
  return document.getElementById("content");
}

function showBikes() {
  const area = getContent();

  area.innerHTML = `
    <h2>🏍 Select Bike Model</h2>
    <div class="bike-list">
      ${bikes.map((bike, index) => `
        <div class="panel">
          <h3>${bike}</h3>
          <button onclick="showDiagram(${index})">
            Open Wiring Diagram
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

function showParts() {
  const area = getContent();

  area.innerHTML = `
    <h2>🔧 Electrical Parts Details</h2>
    ${parts.map(part => `
      <div class="panel">
        <h3>⚡ ${part.name}</h3>
        <p>${part.detail}</p>
      </div>
    `).join("")}
  `;
}

function showDiagram(index) {
  const area = getContent();

  area.innerHTML = `
    <h2>⚡ ${bikes[index]}</h2>

    <div class="panel">
      <h3>Illustrative Electrical Circuit</h3>

      <svg viewBox="0 0 340 340"
           width="100%"
           style="max-width:500px">

        <g fill="none" stroke="#00c8ff" stroke-width="4">
          <path d="M100 55 V100 H240 V140"/>
          <path d="M240 180 V220 H100 V270"/>
          <path d="M100 270 V305 H240"/>
        </g>

        <g fill="#087da8" stroke="white" stroke-width="2">
          <rect x="50" y="15" width="100" height="40" rx="6"/>
          <rect x="190" y="140" width="100" height="40" rx="6"/>
          <rect x="190" y="220" width="100" height="40" rx="6"/>
          <rect x="50" y="270" width="100" height="40" rx="6"/>
        </g>

        <g fill="white" font-size="12" text-anchor="middle">
          <text x="100" y="40">BATTERY</text>
          <text x="240" y="165">MAIN FUSE</text>
          <text x="240" y="245">SWITCH</text>
          <text x="100" y="295">ECU</text>
        </g>

        <path d="M100 55 V100 H240 V140"
          fill="none"
          stroke="yellow"
          stroke-width="4"
          stroke-dasharray="8 8">
          <animate attributeName="stroke-dashoffset"
            from="32" to="0" dur="1s"
            repeatCount="indefinite"/>
        </path>
      </svg>

      <p>Yellow line: illustrative electrical flow.</p>
      <p>Not a verified factory wiring diagram.
      Confirm actual connections using the correct model service manual.</p>
    </div>

    <button onclick="showBikes()">Back to Bike Models</button>
  `;
}

function searchParts() {
  const search = document.getElementById("search");
  const value = search.value.toLowerCase().trim();

  if (!value) {
    getContent().innerHTML = `
      <h2>Welcome to Bike Wiring 3D</h2>
      <button onclick="showBikes()">Explore Bike Models</button>
    `;
    return;
  }

  const results = parts.filter(part =>
    part.name.toLowerCase().includes(value)
  );

  getContent().innerHTML = `
    <h2>🔍 Search Results</h2>
    ${results.length ? results.map(part => `
      <div class="panel">
        <h3>${part.name}</h3>
        <p>${part.detail}</p>
      </div>
    `).join("") : "<p>No components found.</p>"}
  `;
}

function showAdmin() {
  getContent().innerHTML = `
    <h2>⚙️ Admin Panel</h2>
    <p>Admin features are under development.</p>
    <p>Secure login and data management will be added later.</p>
  `;
}

// Confirm that JavaScript has loaded
document.addEventListener("DOMContentLoaded", function() {
  console.log("Bike Wiring 3D loaded successfully");

  const area = getContent();

  if (area) {
    area.innerHTML = `
      <h2>Welcome to Bike Wiring 3D</h2>
      <p>Your application is ready.</p>
      <button onclick="showBikes()">Explore Bike Models</button>
    `;
  }
});
