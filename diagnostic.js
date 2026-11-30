"use strict";

// REFITE BIKE - DIAGNOSTIC CENTER
// ELM327 OBD2 scanner interface

let diagnosticDevice = null;
let diagnosticServer = null;
let diagnosticCharacteristic = null;

let diagnosticMode = "bluetooth";

function diagnosticStatus(message) {
  const el = document.getElementById("diagStatus");
  if (el) el.textContent = message;
}

function addDiagnosticPanel() {
  if (document.getElementById("diagnosticPanel")) return;

  const panel = document.createElement("section");
  panel.id = "diagnosticPanel";

  panel.style.cssText = `
    background:#101827;
    color:white;
    padding:20px;
    margin:20px 0;
    border-radius:15px;
    border:1px solid #334155;
  `;

  panel.innerHTML = `
    <h2>🏍️ REFITE BIKE</h2>
    <h3>DIAGNOSTIC CENTER</h3>

    <p id="diagStatus">Scanner: Disconnected</p>

    <button id="diagBluetooth">🔵 Bluetooth Connect</button>
    <button id="diagWifi">📶 Wi-Fi Connect</button>
    <button id="diagDisconnect">Disconnect</button>

    <hr>

    <button id="diagRead">READ DTC</button>
    <button id="diagPending">PENDING DTC</button>
    <button id="diagClear">CLEAR DTC</button>

    <hr>

    <h3>LIVE DATA</h3>
    <p id="diagRPM">RPM: --</p>
    <p id="diagTemp">Temperature: --</p>
    <p id="diagVoltage">Voltage: --</p>

    <h3>FAULT CODES</h3>
    <pre id="diagResults">No codes scanned</pre>
  `;

  document.getElementById("content")?.appendChild(panel);

  document.getElementById("diagBluetooth")
    .onclick = connectDiagnosticBluetooth;

  document.getElementById("diagWifi")
    .onclick = connectDiagnosticWifi;

  document.getElementById("diagDisconnect")
    .onclick = disconnectDiagnostic;

  document.getElementById("diagRead")
    .onclick = () => sendOBDCommand("03");

  document.getElementById("diagPending")
    .onclick = () => sendOBDCommand("07");

  document.getElementById("diagClear")
    .onclick = clearDiagnosticCodes;
}

// BLE connection only.
// Classic Bluetooth ELM327 requires a native Android bridge.

async function connectDiagnosticBluetooth() {
  try {
    if (!navigator.bluetooth) {
      throw new Error(
        "BLE not supported. Classic ELM327 needs Android bridge."
      );
    }

    diagnosticMode = "bluetooth";

    diagnosticDevice = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        "battery_service",
        "device_information"
      ]
    });

    diagnosticServer =
      await diagnosticDevice.gatt.connect();

    diagnosticStatus(
      "Bluetooth connected: " +
      (diagnosticDevice.name || "ELM327")
    );

  } catch (error) {
    diagnosticStatus("Bluetooth error: " + error.message);
  }
}

// Browser Wi-Fi bridge placeholder.
// A local TCP-to-WebSocket bridge is required for ELM327 Wi-Fi.

async function connectDiagnosticWifi() {
  diagnosticMode = "wifi";

  diagnosticStatus(
    "Wi-Fi adapter selected. TCP/WebSocket bridge required."
  );
}

// Disconnect

function disconnectDiagnostic() {
  if (diagnosticDevice?.gatt?.connected) {
    diagnosticDevice.gatt.disconnect();
  }

  diagnosticServer = null;
  diagnosticCharacteristic = null;
  diagnosticStatus("Scanner disconnected");
}

// Send OBD command only through an implemented transport.

async function sendOBDCommand(command) {
  diagnosticStatus(
    "Cannot send " + command +
    ": ELM327 transport is not configured."
  );
}

// Clear codes requires confirmation and a working transport.

async function clearDiagnosticCodes() {
  if (!confirm(
    "Clear ECU trouble codes? Repair faults first. Continue?"
  )) return;

  diagnosticStatus(
    "Clear DTC requires a compatible ECU connection."
  );
}

// Initialize panel

function initializeDiagnostic() {
  addDiagnosticPanel();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeDiagnostic
  );
} else {
  initializeDiagnostic();
}
