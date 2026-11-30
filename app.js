
const bikes = [
  "TVS Apache RTR 160 2V",
  "TVS Apache RTR 160 4V",
  "TVS Apache RTR 200 4V",
  "TVS Raider 125",
  "TVS Jupiter",
  "TVS Ntorq 125"
];

const parts = [
  "Battery",
  "ECU",
  "Main Fuse",
  "Ignition Coil",
  "Fuel Injector",
  "Crankshaft Sensor",
  "Regulator Rectifier",
  "Starter Relay",
  "ABS Sensor"
];

function showBikes() {
  const area = document.getElementById("content");
  area.innerHTML = "<h2>Bike Models</h2>";

  bikes.forEach(bike => {
    area.innerHTML += `
      <div class="panel">
        <h3>${bike}</h3>
        <button onclick="showDiagram('${bike}')">
          Open Wiring
        </button>
      </div>`;
  });
}

function showDiagram(bike) {
  document.getElementById("content").innerHTML = `
    <h2>${bike}</h2>
    <div class="panel">
      <h3>Electrical Components</h3>
      ${parts.map(part => `
        <p>⚡ ${part}</p>
      `).join("")}
    </div>
  `;
}

function searchParts() {
  const value = document.getElementById("search").value.toLowerCase();
  const result = parts.filter(p => p.toLowerCase().includes(value));

  document.getElementById("content").innerHTML =
    "<h2>Search Results</h2>" +
    result.map(p => `<div class="panel">${p}</div>`).join("");
}

function showParts() {
  document.getElementById("content").innerHTML =
    "<h2>Parts Details</h2>" +
    parts.map(p => `<div class="panel">⚡ ${p}</div>`).join("");
}
