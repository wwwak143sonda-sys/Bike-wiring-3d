
"use strict";

// ==========================================
// REFITE BIKE - ELM327 DIAGNOSTIC SYSTEM
// Bluetooth BLE + Wi-Fi WebSocket Bridge
// ==========================================

let diagnosticDevice = null;
let diagnosticServer = null;
let diagnosticWrite = null;
let diagnosticNotify = null;
let diagnosticSocket = null;

let diagnosticMode = null;
let diagnosticBuffer = "";
let diagnosticBusy = false;

const BLE_SERVICES = [
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "0000fff0-0000-1000-8000-00805f9b34fb",
  "6e400001-b5a3-f393-e0a9-e50e24dcca9e",
  "0000fee0-0000-1000-8000-00805f9b34fb"
];

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

function diagnosticStatus(message) {
  const el = document.getElementById("diagStatus");
  if (el) el.textContent = message;
}

function diagnosticResult(message) {
  const el = document.getElementById("diagResults");
  if (el) el.textContent = message;
}

function updateDiagnosticValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// ==========================================
// BLUETOOTH BLE CONNECTION
// ==========================================

async function connectDiagnosticBluetooth() {
  try {
    if (!navigator.bluetooth) {
      throw new Error(
        "Web Bluetooth unavailable. Use compatible BLE adapter and Chrome."
      );
    }

    disconnectDiagnostic();

    diagnosticMode = "bluetooth";
    diagnosticStatus("Searching Bluetooth adapter...");

    diagnosticDevice = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: BLE_SERVICES.concat([
        "battery_service",
        "device_information"
      ])
    });

    diagnosticDevice.addEventListener(
      "gattserverdisconnected",
      () => {
        diagnosticServer = null;
        diagnosticWrite = null;
        diagnosticNotify = null;
        diagnosticStatus("Bluetooth disconnected");
      }
    );

    diagnosticStatus("Connecting to " +
      (diagnosticDevice.name || "adapter") + "...");

    diagnosticServer = await diagnosticDevice.gatt.connect();

    const services = await diagnosticServer.getPrimaryServices();

    let found = false;

    for (const service of services) {
      const characteristics =
        await service.getCharacteristics();

      for (const characteristic of characteristics) {
        const properties = characteristic.properties;

        if (
          !diagnosticWrite &&
          (properties.write || properties.writeWithoutResponse)
        ) {
          diagnosticWrite = characteristic;
        }

        if (
          !diagnosticNotify &&
          (properties.notify || properties.indicate)
        ) {
          diagnosticNotify = characteristic;
        }
      }

      if (diagnosticWrite && diagnosticNotify) {
        found = true;
        break;
      }
    }

    if (!found) {
      throw new Error(
        "Compatible serial BLE service not found."
      );
    }

    diagnosticNotify.addEventListener(
      "characteristicvaluechanged",
      event => {
        const value = event.target.value;
        diagnosticBuffer += new TextDecoder().decode(value);
      }
    );

    await diagnosticNotify.startNotifications();

    diagnosticStatus(
      "BLE connected: " +
      (diagnosticDevice.name || "ELM327")
    );

    await initializeELM327();

  } catch (error) {
    diagnosticStatus("Bluetooth error: " + error.message);
  }
}

// ==========================================
// ELM327 COMMAND TRANSPORT
// ==========================================

async function writeDiagnostic(data) {
  if (diagnosticMode === "bluetooth") {
    if (!diagnosticWrite) {
      throw new Error("Bluetooth serial connection not ready.");
    }

    const bytes = new TextEncoder().encode(data);

    if (diagnosticWrite.properties.write) {
      await diagnosticWrite.writeValueWithResponse(bytes);
    } else {
      await diagnosticWrite.writeValueWithoutResponse(bytes);
    }

    return;
  }

  if (diagnosticMode === "wifi") {
    if (!diagnosticSocket ||
        diagnosticSocket.readyState !== WebSocket.OPEN) {
      throw new Error("Wi-Fi bridge disconnected.");
    }

    diagnosticSocket.send(data);
    return;
  }

  throw new Error("No ELM327 adapter connected.");
}

async function readDiagnosticResponse(timeout = 2500) {
  const start = Date.now();
  let lastDataTime = Date.now();

  while (Date.now() - start < timeout) {
    if (diagnosticBuffer.includes(">")) break;

    await sleep(100);

    if (diagnosticBuffer.length > 0) {
      lastDataTime = Date.now();

      if (Date.now() - lastDataTime > 700) break;
    }
  }

  const response = diagnosticBuffer;
  diagnosticBuffer = "";

  return response.trim();
}

async function sendELMCommand(command, timeout = 2500) {
  if (diagnosticBusy) {
    throw new Error("Another command is running.");
  }

  diagnosticBusy = true;

  try {
    diagnosticBuffer = "";

    await writeDiagnostic(command + "\r");

    await sleep(150);

    return await readDiagnosticResponse(timeout);

  } finally {
    diagnosticBusy = false;
  }
}

// ==========================================
// ELM327 INITIALIZATION
// ==========================================

async function initializeELM327() {
  try {
    diagnosticStatus("Initializing ELM327...");

    const commands = [
      ["ATZ", 1800],
      ["ATE0", 1000],
      ["ATL0", 1000],
      ["ATS0", 1000],
      ["ATH0", 1000],
      ["ATSP0", 1500]
    ];

    for (const [command, timeout] of commands) {
      await sendELMCommand(command, timeout);
    }

    diagnosticStatus("ELM327 initialized. Testing ECU...");

    const test = await sendELMCommand("0100");

    if (/41\s*00/i.test(test)) {
      diagnosticStatus("ECU communication detected.");
    } else {
      diagnosticStatus(
        "Adapter connected. ECU response not confirmed: " +
        (test || "No response")
      );
    }

  } catch (error) {
    diagnosticStatus("Initialization error: " + error.message);
  }
}

// ==========================================
// WI-FI CONNECTION
// Requires compatible WebSocket bridge
// ==========================================

async function connectDiagnosticWifi() {
  const url = prompt(
    "Enter your compatible WebSocket bridge URL (WSS recommended):",
    "wss://"
  );

  if (!url) return;

  try {
    disconnectDiagnostic();

    diagnosticMode = "wifi";
    diagnosticStatus("Connecting to Wi-Fi bridge...");

    diagnosticSocket = new WebSocket(url);

    diagnosticSocket.onopen = async () => {
      diagnosticStatus("Wi-Fi bridge connected.");
      await initializeELM327();
    };

    diagnosticSocket.onmessage = event => {
      diagnosticBuffer += String(event.data);
    };

    diagnosticSocket.onerror = () => {
      diagnosticStatus("Wi-Fi bridge connection error.");
    };

    diagnosticSocket.onclose = () => {
      diagnosticStatus("Wi-Fi bridge disconnected.");
    };

  } catch (error) {
    diagnosticStatus("Wi-Fi error: " + error.message);
  }
}

// ==========================================
// DTC DECODER
// ==========================================

function decodeDTC(response, service) {
  const clean = response
    .replace(/SEARCHING\.\.\./gi, "")
    .replace(/NO DATA/gi, "")
    .replace(/STOPPED/gi, "")
    .replace(/>/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();

  const match = clean.match(
    new RegExp(service + "([0-9A-F]+)")
  );

  if (!match) {
    return ["No DTC data received. Check ECU compatibility."];
  }

  const hex = match[1];
  const codes = [];

  for (let i = 0; i + 3 < hex.length; i += 4) {
    const first = parseInt(hex.substring(i, i + 2), 16);
    const second = parseInt(hex.substring(i + 2, i + 4), 16);

    if (first === 0 && second === 0) continue;

    const prefixes = ["P", "C", "B", "U"];
    const prefix = prefixes[first >> 6];

    const digit1 = (first >> 4) & 3;
    const digit2 = (first & 15).toString(16).toUpperCase();
    const last = second.toString(16).padStart(2, "0").toUpperCase();

    codes.push(prefix + digit1 + digit2 + last);
  }

  return codes.length ? codes : ["No fault codes found."];
}

// ==========================================
// READ STORED / PENDING / PERMANENT DTC
// ==========================================

async function scanDTC(service, title) {
  try {
    diagnosticStatus("Reading " + title + "...");

    const response = await sendELMCommand(service, 5000);

    const codes = decodeDTC(response, service === "03" ? "43" :
      service === "07" ? "47" : "4A");

    diagnosticResult(
      title + "\n\n" +
      codes.join("\n") +
      "\n\nRaw response:\n" + response
    );

    diagnosticStatus(title + " scan complete.");

  } catch (error) {
    diagnosticStatus("DTC error: " + error.message);
  }
}

async function sendOBDCommand(command) {
  if (command === "03") {
    return scanDTC("03", "STORED DTC");
  }

  if (command === "07") {
    return scanDTC("07", "PENDING DTC");
  }

  if (command === "0A") {
    return scanDTC("0A", "PERMANENT DTC");
  }

  diagnosticStatus("Unsupported OBD command.");
}

// ==========================================
// LIVE DATA
// ==========================================

async function readLiveData() {
  try {
    diagnosticStatus("Reading live ECU data...");

    const rpmResponse = await sendELMCommand("010C");
    const rpmMatch = rpmResponse.match(
      /41\s*0C\s*([0-9A-F]{2})\s*([0-9A-F]{2})/i
    );

    if (rpmMatch) {
      const rpm = (
        (parseInt(rpmMatch[1], 16) * 256 +
        parseInt(rpmMatch[2], 16)) / 4
      );

      updateDiagnosticValue("diagRPM", "RPM: " + rpm);
    }

    const tempResponse = await sendELMCommand("0105");
    const tempMatch = tempResponse.match(
      /41\s*05\s*([0-9A-F]{2})/i
    );

    if (tempMatch) {
      const temp = parseInt(tempMatch[1], 16) - 40;
      updateDiagnosticValue(
        "diagTemp",
        "Temperature: " + temp + " °C"
      );
    }

    const voltageResponse = await sendELMCommand("0142");
    const voltageMatch = voltageResponse.match(
      /41\s*42\s*([0-9A-F]{2})\s*([0-9A-F]{2})/i
    );

    if (voltageMatch) {
      const voltage = (
        (parseInt(voltageMatch[1], 16) * 256 +
        parseInt(voltageMatch[2], 16)) / 1000
      ).toFixed(2);

      updateDiagnosticValue(
        "diagVoltage",
        "ECU Voltage: " + voltage + " V"
      );
    }

    diagnosticStatus("Live data reading finished.");

  } catch (error) {
    diagnosticStatus("Live data error: " + error.message);
  }
}

// ==========================================
// CLEAR DTC
// ==========================================

async function clearDiagnosticCodes() {
  const confirmed = confirm(
    "WARNING: This sends OBD Mode 04 to the ECU. " +
    "Repair the fault first. Continue?"
  );

  if (!confirmed) return;

  try {
    diagnosticStatus("Sending Clear DTC command...");

    const response = await sendELMCommand("04", 5000);

    diagnosticResult("CLEAR DTC RESPONSE:\n" + response);

    diagnosticStatus(
      "Clear command sent. ECU confirmation: " +
      (response || "No response")
    );

  } catch (error) {
    diagnosticStatus("Clear DTC error: " + error.message);
  }
}

// ==========================================
// DISCONNECT
// ==========================================

function disconnectDiagnostic() {
  if (diagnosticDevice?.gatt?.connected) {
    diagnosticDevice.gatt.disconnect();
  }

  if (diagnosticSocket) {
    diagnosticSocket.close();
  }

  diagnosticDevice = null;
  diagnosticServer = null;
  diagnosticWrite = null;
  diagnosticNotify = null;
  diagnosticSocket = null;
  diagnosticMode = null;
  diagnosticBuffer = "";

  diagnosticStatus("Scanner disconnected.");
}

// ==========================================
// CONNECT LIVE DATA BUTTONS
// ==========================================

function initializeDiagnostic() {
  const panel = document.getElementById("diagnosticPanel");

  if (!panel) return;

  const liveButton = document.createElement("button");
  liveButton.textContent = "START LIVE DATA";
  liveButton.onclick = readLiveData;

  panel.appendChild(liveButton);
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeDiagnostic
  );
} else {
  initializeDiagnostic();
}
