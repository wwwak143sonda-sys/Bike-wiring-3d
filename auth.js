
"use strict";

// ==========================================
// REFITE BIKE - COMPLETE AUTH SYSTEM
// 3D SUPERBIKE + FIREBASE + ADMIN DASHBOARD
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
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ==========================================
// FIREBASE CONFIGURATION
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

// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ==========================================
// LOGIN PAGE
// ==========================================

const loginPage = document.createElement("div");
loginPage.id = "loginPage";

loginPage.innerHTML = `
<style>
#loginPage {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  padding: 18px;
  box-sizing: border-box;
  color: #fff;
  font-family: Arial, sans-serif;
  background:
    radial-gradient(ellipse at 25% 35%, #123c68 0%, transparent 45%),
    radial-gradient(ellipse at 80% 75%, #071f49 0%, transparent 45%),
    linear-gradient(135deg, #030813, #08172b 55%, #020711);
}

#loginPage * {
  box-sizing: border-box;
}

.login-layout {
  width: 100%;
  max-width: 1100px;
  display: grid;
  grid-template-columns: 1.2fr .8fr;
  gap: 25px;
  align-items: center;
}

.bike-area {
  min-width: 0;
  text-align: center;
}

.bike-heading {
  color: #00c8ff;
  font-size: 25px;
  letter-spacing: 4px;
  text-shadow: 0 0 15px #008cff;
}

.bike-tagline {
  color: #9cbad9;
  font-size: 11px;
  letter-spacing: 3px;
}

#superbikeCanvas {
  display: block;
  width: 100%;
  height: 360px;
  border-radius: 20px;
  background: radial-gradient(
    ellipse at center,
    rgba(0, 115, 255, .20),
    transparent 70%
  );
}

.bike-caption {
  color: #8bbde8;
  font-size: 12px;
  letter-spacing: 2px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  justify-self: center;
  padding: 28px;
  border-radius: 22px;
  background: rgba(8, 22, 42, .88);
  border: 1px solid rgba(0, 183, 255, .65);
  box-shadow:
    0 0 25px rgba(0, 132, 255, .20),
    inset 0 0 25px rgba(0, 115, 255, .06);
  backdrop-filter: blur(16px);
}

.login-logo {
  text-align: center;
  font-size: 45px;
  filter: drop-shadow(0 0 12px #008cff);
}

.login-card h1 {
  text-align: center;
  color: #00c8ff;
  font-size: 27px;
  letter-spacing: 2px;
  margin: 8px 0;
  text-shadow: 0 0 14px #008cff;
}

.login-subtitle {
  text-align: center;
  color: #9bb8d7;
  font-size: 12px;
  letter-spacing: 1.5px;
  margin-bottom: 23px;
}

.login-card input {
  width: 100%;
  padding: 14px;
  margin: 8px 0;
  color: white;
  background: #061326;
  border: 1px solid #294d70;
  border-radius: 9px;
  outline: none;
  font-size: 14px;
}

.login-card input:focus {
  border-color: #00c8ff;
  box-shadow: 0 0 12px rgba(0, 200, 255, .25);
}

.password-wrap {
  position: relative;
}

.password-wrap input {
  padding-right: 75px;
}

.password-wrap button {
  position: absolute;
  right: 5px;
  top: 8px;
  width: auto;
  margin: 0;
  padding: 12px 8px;
  background: transparent;
  color: #00c8ff;
  border: 0;
}

.login-card button {
  width: 100%;
  padding: 13px;
  margin-top: 12px;
  border: 1px solid #00bfff;
  border-radius: 9px;
  background: linear-gradient(120deg, #087ed5, #0750b9);
  color: white;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: .2s;
}

.login-card button:hover {
  box-shadow: 0 0 16px rgba(0, 195, 255, .4);
  transform: translateY(-1px);
}

.login-card button:disabled {
  opacity: .55;
  cursor: wait;
}

.login-card .google-btn {
  background: #fff;
  color: #222;
  border: 0;
}

.login-card .link-btn {
  background: transparent;
  border: 0;
  color: #54baff;
  padding: 9px;
}

#authMessage {
  min-height: 18px;
  color: #ff9b9b;
  text-align: center;
  font-size: 13px;
  overflow-wrap: anywhere;
  line-height: 1.5;
}

#authMessage.success {
  color: #55e6a5;
}

.admin-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin: 15px 0;
}

.admin-stat {
  background: #14243a;
  border: 1px solid #29415d;
  padding: 18px;
  border-radius: 12px;
  text-align: center;
}

.admin-stat strong {
  display: block;
  font-size: 30px;
  color: #00c8ff;
  margin-top: 8px;
}

.admin-user {
  background: #07111f;
  border: 1px solid #183550;
  padding: 12px;
  margin: 8px 0;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

.admin-user small {
  color: #a8dfff;
}

@media(max-width: 760px) {
  #loginPage {
    align-items: flex-start;
    padding: 15px;
  }

  .login-layout {
    max-width: 440px;
    grid-template-columns: 1fr;
    gap: 5px;
    margin: auto;
  }

  .bike-heading {
    font-size: 19px;
  }

  #superbikeCanvas {
    height: 220px;
  }

  .login-card {
    padding: 22px;
    margin-bottom: 12px;
  }

  .login-card h1 {
    font-size: 23px;
  }
}
</style>

<div class="login-layout">

  <section class="bike-area">
    <h2 class="bike-heading">REFITE SUPERBIKE</h2>

    <canvas id="superbikeCanvas"></canvas>

    <p class="bike-caption">
      360° ROTATING 3D MOTORCYCLE
    </p>

    <p class="bike-tagline">
      SMART GARAGE EXPERIENCE
    </p>
  </section>

  <section class="login-card">

    <div class="login-logo">🏍️</div>

    <h1>REFITE BIKE</h1>

    <p class="login-subtitle">
      SMART GARAGE LOGIN SYSTEM
    </p>

    <form id="authForm">

      <input
        id="authEmail"
        type="email"
        placeholder="Email address"
        autocomplete="email"
        required
      >

      <div class="password-wrap">
        <input
          id="authPassword"
          type="password"
          placeholder="Password (minimum 6 characters)"
          autocomplete="current-password"
          minlength="6"
          required
        >

        <button type="button" id="togglePassword">
          SHOW
        </button>
      </div>

      <button id="authSubmit" type="submit">
        LOGIN
      </button>

    </form>

    <button class="google-btn" id="googleLogin">
      Continue with Google
    </button>

    <button class="link-btn" id="forgotPassword">
      Forgot Password?
    </button>

    <button class="link-btn" id="switchMode">
      Create New Account
    </button>

    <p id="authMessage" aria-live="polite"></p>

  </section>

</div>
`;

document.body.appendChild(loginPage);

// ==========================================
// LOGIN PAGE HELPERS
// ==========================================

const message = document.getElementById("authMessage");
const submitButton = document.getElementById("authSubmit");

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
}

function friendlyAuthError(error) {
  const errors = {
    "auth/invalid-credential":
      "Incorrect email or password. Check your login details.",
    "auth/user-not-found":
      "No account found with this email.",
    "auth/wrong-password":
      "Incorrect password.",
    "auth/email-already-in-use":
      "This email is already registered. Please login.",
    "auth/weak-password":
      "Password must contain at least 6 characters.",
    "auth/invalid-email":
      "Please enter a valid email address.",
    "auth/popup-closed-by-user":
      "Google login window was closed.",
    "auth/network-request-failed":
      "Network error. Check your internet connection.",
    "auth/too-many-requests":
      "Too many attempts. Please try again later."
  };

  return errors[error.code] || error.message ||
    "Something went wrong. Please try again.";
}

// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

document.getElementById("togglePassword").onclick = () => {
  const password = document.getElementById("authPassword");
  const toggle = document.getElementById("togglePassword");

  const visible = password.type === "password";

  password.type = visible ? "text" : "password";
  toggle.textContent = visible ? "HIDE" : "SHOW";
};

// ==========================================
// 3D SUPERBIKE
// ==========================================

function createSuperbike() {
  const THREE = window.THREE;
  const canvas = document.getElementById("superbikeCanvas");

  if (!THREE || !canvas) {
    console.warn("Three.js or bike canvas not available.");
    return;
  }

  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      40, 1, 0.1, 100
    );

    camera.position.set(0, 2.25, 6.5);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setClearColor(0x000000, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.3));

    const blueLight = new THREE.PointLight(0x008cff, 3, 12);
    blueLight.position.set(2, 3, 3);
    scene.add(blueLight);

    const whiteLight = new THREE.PointLight(0xffffff, 2, 10);
    whiteLight.position.set(-3, 2, 2);
    scene.add(whiteLight);

    const bike = new THREE.Group();
    scene.add(bike);

    const blue = new THREE.MeshStandardMaterial({
      color: 0x006dff,
      metalness: .7,
      roughness: .25
    });

    const dark = new THREE.MeshStandardMaterial({
      color: 0x10151d,
      metalness: .4,
      roughness: .6
    });

    const silver = new THREE.MeshStandardMaterial({
      color: 0xbacde0,
      metalness: .85,
      roughness: .2
    });

    const rubber = new THREE.MeshStandardMaterial({
      color: 0x080a0d,
      roughness: .95
    });

    const neon = new THREE.MeshStandardMaterial({
      color: 0x00c8ff,
      emissive: 0x008cff,
      emissiveIntensity: 2
    });

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x66ccff,
      emissiveIntensity: 3
    });

    function addBar(a, b, radius, material) {
      const start = new THREE.Vector3(...a);
      const end = new THREE.Vector3(...b);
      const direction = new THREE.Vector3().subVectors(end, start);

      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius, radius, direction.length(), 12
        ),
        material
      );

      bar.position.copy(
        start.clone().add(end).multiplyScalar(.5)
      );

      bar.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
      );

      bike.add(bar);
      return bar;
    }

    // WHEELS

    function makeWheel(x) {
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(.57, .13, 14, 48),
        rubber
      );

      tire.rotation.y = Math.PI / 2;
      tire.position.set(x, .65, 0);
      bike.add(tire);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(.40, .035, 10, 36),
        neon
      );

      rim.rotation.y = Math.PI / 2;
      rim.position.set(x, .65, 0);
      bike.add(rim);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(.09, .09, .23, 20),
        silver
      );

      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, .65, 0);
      bike.add(hub);

      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;

        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(.025, .76, .025),
          silver
        );

        spoke.position.set(
          x,
          .65 + Math.sin(angle) * .19,
          Math.cos(angle) * .19
        );

        spoke.rotation.x = angle;
        bike.add(spoke);
      }
    }

    makeWheel(-1.15);
    makeWheel(1.15);

    // FRAME

    addBar([-1.15,.65,0], [0,.95,0], .065, silver);
    addBar([0,.95,0], [1.15,.65,0], .065, silver);
    addBar([-.5,.65,0], [.2,1.05,0], .055, silver);
    addBar([-.5,.65,0], [.5,.65,0], .045, blue);

    // ENGINE

    const engine = new THREE.Mesh(
      new THREE.BoxGeometry(.62,.52,.48),
      dark
    );

    engine.position.set(-.05,.78,0);
    bike.add(engine);

    const engineCover = new THREE.Mesh(
      new THREE.CylinderGeometry(.20,.20,.52,24),
      silver
    );

    engineCover.rotation.x = Math.PI / 2;
    engineCover.position.set(-.05,.78,.25);
    bike.add(engineCover);

    // FUEL TANK

    const tank = new THREE.Mesh(
      new THREE.SphereGeometry(1,32,24),
      blue
    );

    tank.scale.set(.72,.32,.42);
    tank.position.set(.15,1.32,0);
    bike.add(tank);

    // SEAT

    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(.85,.16,.48),
      dark
    );

    seat.position.set(-.65,1.25,0);
    bike.add(seat);

    // REAR TAIL

    const tail = new THREE.Mesh(
      new THREE.SphereGeometry(1,24,16),
      blue
    );

    tail.scale.set(.40,.17,.29);
    tail.position.set(-.95,1.31,0);
    bike.add(tail);

    // FRONT FAIRING

    const fairing = new THREE.Mesh(
      new THREE.SphereGeometry(1,32,24),
      blue
    );

    fairing.scale.set(.45,.40,.43);
    fairing.position.set(.98,1.35,0);
    bike.add(fairing);

    // FRONT FORKS

    addBar([1.15,.65,.12], [1.35,1.35,.12], .045, silver);
    addBar([1.15,.65,-.12], [1.35,1.35,-.12], .045, silver);

    // HANDLEBAR

    addBar([1.08,1.49,-.36], [1.08,1.49,.36], .035, dark);

    // MIRRORS

    addBar([.95,1.48,.28], [.82,1.76,.35], .018, silver);
    addBar([.95,1.48,-.28], [.82,1.76,-.35], .018, silver);

    // HEADLIGHT

    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(.12,.17,.38),
      headlightMaterial
    );

    headlight.position.set(1.34,1.28,0);
    bike.add(headlight);

    // EXHAUST

    addBar([-.75,.72,.25], [.15,.62,.25], .065, silver);

    // FLOOR GLOW

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(1.8,48),
      new THREE.MeshBasicMaterial({
        color: 0x007dff,
        transparent: true,
        opacity: .13,
        depthWrite: false
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = .03;
    ground.scale.set(1.5,.7,1);
    scene.add(ground);

    // RESIZE

    function resizeBike() {
      const width = Math.max(canvas.clientWidth, 1);
      const height = Math.max(canvas.clientHeight, 1);

      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    resizeBike();
    window.addEventListener("resize", resizeBike);

    // 360 DEGREE ANIMATION

    function animate() {
      requestAnimationFrame(animate);

      bike.rotation.y += .007;

      renderer.render(scene, camera);
    }

    animate();

  } catch (error) {
    console.error("3D Superbike error:", error);
  }
}

createSuperbike();

// ==========================================
// WEBSITE ELEMENTS
// ==========================================

const websiteElements = document.querySelectorAll(
  "header, nav, main, footer"
);

const adminPanel = document.getElementById("adminPanel");

const adminLink = document.querySelector(
  'nav a[href="#adminPanel"]'
);

function showWebsite(show) {
  websiteElements.forEach(element => {
    element.style.display = show ? "" : "none";
  });

  loginPage.style.display = show ? "none" : "flex";
}

// ==========================================
// EMAIL LOGIN / REGISTRATION
// ==========================================

let createMode = false;

document.getElementById("authForm").addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const email = document.getElementById("authEmail")
      .value.trim();

    const password = document.getElementById("authPassword")
      .value;

    try {
      submitButton.disabled = true;
      showMessage("Please wait...", true);

      if (createMode) {
        await createUserWithEmailAndPassword(
          auth, email, password
        );
      } else {
        await signInWithEmailAndPassword(
          auth, email, password
        );
      }

    } catch (error) {
      console.error("Login error:", error);
      showMessage(friendlyAuthError(error));
    } finally {
      submitButton.disabled = false;
    }
  }
);

// ==========================================
// SWITCH LOGIN / CREATE ACCOUNT
// ==========================================

document.getElementById("switchMode").onclick = () => {
  createMode = !createMode;

  submitButton.textContent = createMode
    ? "CREATE ACCOUNT"
    : "LOGIN";

  document.getElementById("switchMode").textContent =
    createMode
      ? "Already have an account? Login"
      : "Create New Account";

  document.getElementById("authPassword").value = "";

  document.getElementById("authPassword").autocomplete =
    createMode ? "new-password" : "current-password";

  showMessage("");
};

// ==========================================
// GOOGLE LOGIN
// ==========================================

document.getElementById("googleLogin").onclick =
  async () => {
    try {
      showMessage("Opening Google login...", true);

      await signInWithPopup(auth, googleProvider);

    } catch (error) {
      console.error("Google login error:", error);
      showMessage(friendlyAuthError(error));
    }
  };

// ==========================================
// FORGOT PASSWORD
// ==========================================

document.getElementById("forgotPassword").onclick =
  async () => {
    const email = document.getElementById("authEmail")
      .value.trim();

    if (!email) {
      showMessage("Enter your email address first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);

      showMessage(
        "Password reset email sent. Check your inbox.",
        true
      );

    } catch (error) {
      console.error("Password reset error:", error);
      showMessage(friendlyAuthError(error));
    }
  };

// ==========================================
// LOGOUT
// ==========================================

window.logoutUser = async function () {
  try {
    await signOut(auth);
  } catch (error) {
    alert(friendlyAuthError(error));
  }
};

// ==========================================
// TRACKING CLEANUP
// ==========================================

let stopUsersListener = null;
let stopPresenceListener = null;
let heartbeat = null;
let dashboardRefresh = null;

function stopTracking() {
  if (heartbeat) clearInterval(heartbeat);
  if (dashboardRefresh) clearInterval(dashboardRefresh);

  if (stopUsersListener) stopUsersListener();
  if (stopPresenceListener) stopPresenceListener();

  heartbeat = null;
  dashboardRefresh = null;
  stopUsersListener = null;
  stopPresenceListener = null;
}

// ==========================================
// SAFE HTML
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ==========================================
// ADMIN DASHBOARD
// =====================
