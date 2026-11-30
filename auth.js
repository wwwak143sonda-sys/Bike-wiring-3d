"use strict";

// ==========================================
// REFITE BIKE - COMPLETE FIREBASE AUTH SYSTEM
// 3D SUPERBIKE + USER LOGIN + ADMIN ACCESS
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ==========================================
// FIREBASE CONFIG
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyCC0KwZtYwE86oVZqbgxU455exV3EWxcTo",
  authDomain: "bike-wiring-3d.firebaseapp.com",
  projectId: "bike-wiring-3d",
  storageBucket: "bike-wiring-3d.firebasestorage.app",
  messagingSenderId: "89311896721",
  appId: "1:89311896721:web:d986a6eb275ee8d7418b30",
  measurementId: "G-4MXFLYDYKX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

let currentUser = null;
let currentRole = "USER";
let loginMode = "login";
let bikeRenderer = null;
let bikeAnimationId = null;

const $ = (id) => document.getElementById(id);

// ==========================================
// LOGIN PAGE
// ==========================================

const loginPage = document.createElement("div");
loginPage.id = "refiteLoginPage";

loginPage.innerHTML = `
<style>
#refiteLoginPage {
  position:fixed;
  inset:0;
  z-index:999999;
  overflow:auto;
  background:
    radial-gradient(circle at 50% 20%,#123c67,#071321 48%,#02050b);
  color:#fff;
  font-family:Arial,sans-serif;
}

#refiteLoginPage * {
  box-sizing:border-box;
}

#refiteLoginPage .login-layout {
  min-height:100%;
  display:grid;
  grid-template-columns:1.2fr .8fr;
  align-items:center;
  max-width:1400px;
  margin:auto;
  padding:30px;
  gap:30px;
}

#refiteLoginPage .bike-area {
  min-width:0;
  text-align:center;
}

#refiteLoginPage .brand {
  color:#48c7ff;
  font-size:36px;
  font-weight:900;
  letter-spacing:5px;
  text-shadow:0 0 20px #008cff;
}

#refiteLoginPage .tagline {
  color:#a8cce8;
  letter-spacing:3px;
  font-size:12px;
}

#refiteBikeCanvas {
  width:100%;
  height:450px;
  display:block;
}

#refiteLoginPage .bike-caption {
  color:#70cfff;
  font-size:12px;
  letter-spacing:3px;
}

#refiteLoginPage .login-card {
  width:100%;
  max-width:430px;
  margin:auto;
  padding:35px;
  border:1px solid #238acb;
  border-radius:22px;
  background:rgba(5,17,32,.9);
  box-shadow:0 0 35px rgba(0,145,255,.24);
  backdrop-filter:blur(18px);
}

#refiteLoginPage h2 {
  margin:0 0 8px;
  font-size:28px;
}

#refiteLoginPage .subheading {
  color:#91aabe;
  margin-bottom:25px;
  font-size:13px;
}

#refiteLoginPage .field-label {
  display:block;
  color:#a9c9e0;
  font-size:12px;
  margin:16px 0 7px;
}

#refiteLoginPage input {
  width:100%;
  padding:14px;
  border-radius:9px;
  border:1px solid #244c6b;
  outline:none;
  background:#081a2b;
  color:#fff;
  font-size:14px;
}

#refiteLoginPage input:focus {
  border-color:#25aaff;
  box-shadow:0 0 12px #087ec866;
}

#refiteLoginPage button {
  cursor:pointer;
  border:0;
  border-radius:9px;
  padding:14px;
  font-weight:bold;
  font-size:14px;
}

#refiteLoginPage button:disabled {
  opacity:.6;
  cursor:wait;
}

#refiteLoginPage .primary-btn {
  width:100%;
  margin-top:22px;
  color:white;
  background:linear-gradient(100deg,#087bd2,#00baff);
  box-shadow:0 0 20px #008cff55;
}

#refiteLoginPage .google-btn {
  width:100%;
  margin-top:12px;
  color:white;
  background:#182c40;
  border:1px solid #35536c;
}

#refiteLoginPage .link-row {
  display:flex;
  justify-content:space-between;
  gap:10px;
  margin-top:17px;
  flex-wrap:wrap;
}

#refiteLoginPage .text-link {
  color:#58c5ff;
  cursor:pointer;
  font-size:12px;
}

#refiteLoginPage .message {
  min-height:20px;
  margin-top:14px;
  color:#ffaaaa;
  font-size:12px;
  line-height:1.5;
  overflow-wrap:anywhere;
}

#refiteLoginPage .security {
  text-align:center;
  color:#68849a;
  font-size:10px;
  margin-top:24px;
}

#refiteLoginPage .hidden {
  display:none !important;
}

@media(max-width:850px) {
  #refiteLoginPage .login-layout {
    grid-template-columns:1fr;
    padding:18px;
    gap:8px;
  }

  #refiteBikeCanvas {
    height:260px;
  }

  #refiteLoginPage .brand {
    font-size:27px;
  }

  #refiteLoginPage .login-card {
    padding:25px;
    margin-bottom:20px;
  }
}
</style>

<div class="login-layout">

  <section class="bike-area">
    <div class="brand">REFITE BIKE</div>
    <p class="tagline">SMART GARAGE TECHNOLOGY</p>

    <canvas id="refiteBikeCanvas"></canvas>

    <div class="bike-caption">
      NEXT GENERATION MOTORCYCLE DIAGNOSTICS
    </div>
  </section>

  <section class="login-card">

    <div id="authHeading">
      <h2>Welcome Back</h2>
      <div class="subheading">Login to your Smart Garage</div>
    </div>

    <form id="authForm">

      <div id="nameGroup" class="hidden">
        <label class="field-label">Full Name</label>
        <input id="authName" type="text"
          placeholder="Enter your name" autocomplete="name">
      </div>

      <label class="field-label">Email Address</label>
      <input id="authEmail" type="email"
        placeholder="Enter email" required autocomplete="email">

      <label class="field-label">Password</label>
      <input id="authPassword" type="password"
        placeholder="Enter password" required
        minlength="6" autocomplete="current-password">

      <button class="primary-btn" id="authSubmit" type="submit">
        LOGIN
      </button>
    </form>

    <button class="google-btn" id="googleLogin" type="button">
      Continue with Google
    </button>

    <div class="link-row">
      <span class="text-link" id="forgotPassword">
        Forgot Password?
      </span>

      <span class="text-link" id="switchMode">
        Create Account
      </span>
    </div>

    <div id="authMessage" class="message" role="status"></div>

    <div class="security">
      SECURED BY FIREBASE AUTHENTICATION
    </div>

  </section>
</div>
`;

document.body.appendChild(loginPage);

// ==========================================
// LOGIN PAGE VISIBILITY - FIXED
// ==========================================

function showWebsite(isLoggedIn) {
 function updateAccountUI(user) {
  const status = document.getElementById("accountStatus");
  const logoutButton = document.getElementById("accountLogout");

  if (!status || !logoutButton) return;

  if (user) {
    status.textContent = "Login Successful: " + (user.email || "");
    logoutButton.style.display = "inline-block";
  } else {
    status.textContent = "You are logged out.";
    logoutButton.style.display = "none";
  }
 } const page = document.getElementById("refiteLoginPage");

  if (!page) return;

  if (isLoggedIn) {
    page.style.display = "none";
    page.hidden = true;
  } else {
    page.hidden = false;
    page.style.display = "block";
  }

  document.body.classList.toggle("logged-in", !!isLoggedIn);
}

// ==========================================
// MESSAGE AND ERROR HANDLING
// ==========================================

function showMessage(message, success = false) {
  const box = $("authMessage");
  if (!box) return;

  box.textContent = message;
  box.style.color = success ? "#5dffa5" : "#ffaaaa";
}

function friendlyError(error) {
  const errors = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "Account not found.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "This email is already registered.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/network-request-failed": "Network connection failed.",
    "auth/popup-closed-by-user": "Google login was cancelled.",
    "auth/popup-blocked": "Popup blocked. Please allow popups.",
    "auth/unauthorized-domain": "Website domain is not authorized in Firebase."
  };

  return errors[error.code] || error.message || "Something went wrong.";
}

// ==========================================
// LOGIN / REGISTER MODE
// ==========================================

function setMode(mode) {
  loginMode = mode;

  const register = mode === "register";

  $("nameGroup").classList.toggle("hidden", !register);

  $("authHeading").innerHTML = register
    ? `<h2>Create Account</h2>
       <div class="subheading">Join REFITE BIKE Smart Garage</div>`
    : `<h2>Welcome Back</h2>
       <div class="subheading">Login to your Smart Garage</div>`;

  $("authSubmit").textContent =
    register ? "CREATE ACCOUNT" : "LOGIN";

  $("switchMode").textContent = register
    ? "Already have an account? Login"
    : "Create Account";

  $("authPassword").autocomplete =
    register ? "new-password" : "current-password";

  showMessage("");
}

$("switchMode").addEventListener("click", () => {
  setMode(loginMode === "login" ? "register" : "login");
});

// ==========================================
// FIRESTORE USER PROFILE
// ==========================================

async function createUserProfile(user) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email || "",
      name: user.displayName || "",
      role: "USER",
      createdAt: serverTimestamp()
    });

    return "USER";
  }

  const data = snapshot.data();

  return String(data.role || "USER").toUpperCase();
}

// ==========================================
// EMAIL LOGIN AND REGISTRATION
// ==========================================

$("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;
  const name = $("authName").value.trim();

  const button = $("authSubmit");
  button.disabled = true;

  showMessage("Please wait...");

  try {
    if (loginMode === "register") {
      if (name.length < 2) {
        throw new Error("Please enter your full name.");
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      await createUserProfile(result.user);

      showMessage("Account created successfully!", true);

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage("Login successful!", true);
    }

  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    button.disabled = false;
  }
});

// ==========================================
// GOOGLE LOGIN
// ==========================================

$("googleLogin").addEventListener("click", async () => {
  try {
    showMessage("Opening Google login...");

    await signInWithPopup(auth, googleProvider);

  } catch (error) {
    showMessage(friendlyError(error));
  }
});

// ==========================================
// FORGOT PASSWORD
// ==========================================

$("forgotPassword").addEventListener("click", async () => {
  const email = $("authEmail").value.trim();

  if (!email) {
    showMessage("Please enter your email address first.");
    $("authEmail").focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset email sent. Check your inbox.",
      true
    );

  } catch (error) {
    showMessage(friendlyError(error));
  }
});

// ==========================================
// ADMIN VISIBILITY
// ==========================================

function updateAdminVisibility(role) {
  const isAdmin = role === "ADMIN";

  const adminPanel = $("adminPanel");
  const adminContent = $("adminContent");

  if (adminPanel) {
    adminPanel.hidden = !isAdmin;
    adminPanel.style.display = isAdmin ? "" : "none";
  }

  if (adminContent) {
    adminContent.hidden = !isAdmin;
    adminContent.style.display = isAdmin ? "" : "none";
  }

  document.querySelectorAll(
    '[data-role="admin"], .admin-only, #adminNav'
  ).forEach(element => {
    element.style.display = isAdmin ? "" : "none";
  });
}

// ==========================================
// AUTH STATE LISTENER
// ==========================================

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    currentUser = null;
    currentRole = "USER";

    updateAdminVisibility("USER");
    showWebsite(false);

    console.log("REFITE BIKE: User logged out");
    return;
  }

  currentUser = user;

  try {
    currentRole = await createUserProfile(user);
  } catch (error) {
    console.error("User profile error:", error);

    // No admin access if role cannot be verified.
    currentRole = "USER";
  }

  updateAdminVisibility(currentRole);

  // FIX: Hide the correct login page after authentication.
  showWebsite(true);

  console.log("REFITE BIKE logged in:", user.email);
  console.log("User role:", currentRole);
});

// ==========================================
// LOGOUT
// ==========================================

window.logoutUser = async function () {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
    alert(friendlyError(error));
  }
};

// ==========================================
// 3D SUPERBIKE
// Three.js must load before auth.js
// ==========================================

function start3DBike() {
  const canvas = $("refiteBikeCanvas");

  if (!canvas || !window.THREE) {
    console.warn("Three.js not found. Check index.html.");
    return;
  }

  if (bikeRenderer) return;

  const THREE = window.THREE;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    38, 1, 0.1, 100
  );

  camera.position.set(4.5, 2.8, 7);
  camera.lookAt(0, 1.1, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  bikeRenderer = renderer;
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 2)
  );

  scene.add(new THREE.AmbientLight(0xffffff, 1.3));

  const blueLight = new THREE.PointLight(
    0x168cff, 2.5, 20
  );
  blueLight.position.set(2, 4, 4);
  scene.add(blueLight);

  const whiteLight = new THREE.DirectionalLight(
    0xffffff, 2
  );
  whiteLight.position.set(-4, 6, 5);
  scene.add(whiteLight);

  const bike = new THREE.Group();
  scene.add(bike);

  const blue = new THREE.MeshStandardMaterial({
    color: 0x087eea,
    metalness: 0.65,
    roughness: 0.28
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x10151d,
    metalness: 0.55,
    roughness: 0.45
  });

  const black = new THREE.MeshStandardMaterial({
    color: 0x05080c,
    metalness: 0.25,
    roughness: 0.8
  });

  const silver = new THREE.MeshStandardMaterial({
    color: 0xaab8c5,
    metalness: 0.85,
    roughness: 0.25
  });

  const white = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    metalness: 0.45,
    roughness: 0.3
  });

  const red = new THREE.MeshStandardMaterial({
    color: 0xff202d,
    emissive: 0x550000
  });

  const headlight = new THREE.MeshStandardMaterial({
    color: 0xd9f6ff,
    emissive: 0x70dfff,
    emissiveIntensity: 2
  });

  function addMesh(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    bike.add(mesh);
    return mesh;
  }

  function sphere(x, y, z, sx, sy, sz, material) {
    const mesh = addMesh(
      new THREE.SphereGeometry(1, 32, 24),
      material,
      x, y, z
    );

    mesh.scale.set(sx, sy, sz);
    return mesh;
  }

  function cylinderBetween(a, b, radius, material, parent = bike) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);

    const direction = new THREE.Vector3()
      .subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius, radius, direction.length(), 12
      ),
      material
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    parent.add(mesh);
    return mesh;
  }

  // Wheels
  function makeWheel(x) {
    const wheel = new THREE.Group();
    wheel.position.set(x, 0.67, 0);
    bike.add(wheel);

    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.12, 16, 64),
      black
    );

    tire.rotation.y = Math.PI / 2;
    wheel.add(tire);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.035, 10, 48),
      silver
    );

    rim.rotation.y = Math.PI / 2;
    wheel.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.18, 24),
      silver
    );

    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;

      cylinderBetween(
        [0, Math.cos(angle) * 0.1, Math.sin(angle) * 0.1],
        [0, Math.cos(angle) * 0.41, Math.sin(angle) * 0.41],
        0.012,
        silver,
        wheel
      );
    }

    const brake = new THREE.Mesh(
      new THREE.TorusGeometry(0.29, 0.025, 8, 48),
      red
    );

    brake.rotation.y = Math.PI / 2;
    brake.position.z = 0.11;
    wheel.add(brake);

    return wheel;
  }

  makeWheel(-1.65);
  makeWheel(1.55);

  // Frame
  cylinderBetween(
    [-1.45, 1.05, 0],
    [0.8, 1.12, 0],
    0.075,
    silver
  );

  cylinderBetween(
    [-1.35, 0.95, 0],
    [-0.15, 1.65, 0],
    0.065,
    dark
  );

  // Engine
  sphere(-0.15, 0.96, 0, 0.52, 0.4, 0.4, silver);
  sphere(-0.15, 1.03, 0, 0.43, 0.31, 0.43, dark);

  // Fuel tank
  sphere(-0.05, 1.76, 0, 0.72, 0.42, 0.43, blue);
  sphere(-0.02, 2.04, 0, 0.35, 0.09, 0.35, white);

  // Fairings
  sphere(0.7, 1.55, 0, 0.72, 0.45, 0.49, white);
  sphere(0.95, 1.53, 0.32, 0.58, 0.27, 0.2, blue);
  sphere(0.95, 1.53, -0.32, 0.58, 0.27, 0.2, blue);

  // Tail and seat
  sphere(-1.05, 1.72, 0, 0.62, 0.23, 0.34, blue);
  sphere(-0.85, 1.87, 0, 0.32, 0.11, 0.3, dark);
  sphere(-1.28, 1.95, 0, 0.23, 0.15, 0.27, red);

  // Front cowl and headlight
  sphere(1.48, 1.95, 0, 0.43, 0.5, 0.43, blue);
  sphere(1.72, 1.84, 0, 0.12, 0.22, 0.27, headlight);

  // Windscreen
  const screen = sphere(
    1.35, 2.32, 0,
    0.18, 0.35, 0.25,
    new THREE.MeshPhysicalMaterial({
      color: 0x9adfff,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08
    })
  );

  // Front forks
  cylinderBetween(
    [1.48, 1.55, 0.18],
    [1.55, 0.75, 0.18],
    0.055,
    silver
  );

  cylinderBetween(
    [1.48, 1.55, -0.18],
    [1.55, 0.75, -0.18],
    0.055,
    silver
  );

  // Rear swingarm and suspension
  cylinderBetween(
    [-1.4, 0.85, 0],
    [-0.35, 1.12, 0],
    0.08,
    silver
  );

  cylinderBetween(
    [-0.95, 0.9, 0],
    [-0.35, 1.5, 0],
    0.06,
    red
  );

  // Exhaust
  cylinderBetween(
    [-0.45, 0.85, 0.3],
    [-1.45, 0.95, 0.3],
    0.09,
    silver
  );

  sphere(-1.5, 0.96, 0.3, 0.28, 0.11, 0.11, dark);

  // Handlebar
  cylinderBetween(
    [1.18, 2.05, -0.48],
    [1.18, 2.05, 0.48],
    0.035,
    silver
  );

  // Mirrors
  cylinderBetween(
    [1.25, 2.1, 0.38],
    [1.38, 2.43, 0.52],
    0.025,
    silver
  );

  cylinderBetween(
    [1.25, 2.1, -0.38],
    [1.38, 2.43, -0.52],
    0.025,
    silver
  );

  // Racing stripes
  sphere(0.45, 1.85, 0.43, 0.38, 0.035, 0.025, red);
  sphere(0.45, 1.85, -0.43, 0.38, 0.035, 0.025, red);

  // Ground glow
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshBasicMaterial({
      color: 0x087fff,
      transparent: true,
      opacity: 0.18
    })
  );

  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.04;
  scene.add(glow);

  // Resize canvas
  function resizeBike() {
    const width = canvas.clientWidth || 500;
    const height = canvas.clientHeight || 400;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  resizeBike();

         
