
"use strict";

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
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// FIREBASE CONFIGURATION

const firebaseConfig = {
  apiKey: "AIzaSyCC0KwZtYwE86oVZqbgxU455exV3EWxcTo",
  authDomain: "bike-wiring-3d.firebaseapp.com",
  projectId: "bike-wiring-3d",
  storageBucket: "bike-wiring-3d.firebasestorage.app",
  messagingSenderId: "89311896721",
  appId: "1:89311896721:web:d986a6eb275ee8d7418b30",
  measurementId: "G-4MXFLYDYKX"
};

// INITIALIZE FIREBASE

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// WEBSITE ELEMENTS

const adminPanel = document.getElementById("adminPanel");

const adminLink = document.querySelector(
  'nav a[href="#adminPanel"]'
);

const websiteElements = document.querySelectorAll(
  "header, nav, main, footer"
);

// HIDE ADMIN PANEL INITIALLY

if (adminPanel) {
  adminPanel.style.display = "none";
}

if (adminLink) {
  adminLink.style.display = "none";
}

// LOGIN PAGE

const loginPage = document.createElement("div");
loginPage.id = "loginPage";

loginPage.innerHTML = `
<style>
#loginPage {
  position: fixed;
  inset: 0;
  z-index: 99999;
  min-height: 100vh;
  background: radial-gradient(circle at top, #17365b, #080d18 65%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  color: white;
  font-family: Arial, sans-serif;
  overflow-y: auto;
}

.login-card {
  width: 100%;
  max-width: 390px;
  background: rgba(15,25,43,.96);
  border: 1px solid #28466c;
  border-radius: 20px;
  padding: 28px;
  box-sizing: border-box;
  box-shadow: 0 15px 50px #0008;
}

.login-logo {
  text-align: center;
  font-size: 48px;
}

.login-card h1 {
  text-align: center;
  font-size: 23px;
}

.login-subtitle {
  text-align: center;
  color: #9db2cc;
  margin-bottom: 25px;
  font-size: 13px;
}

.login-card input {
  box-sizing: border-box;
  width: 100%;
  padding: 14px;
  margin: 8px 0;
  background: #091321;
  border: 1px solid #304967;
  border-radius: 9px;
  color: white;
  font-size: 15px;
}

.login-card button {
  width: 100%;
  padding: 13px;
  margin-top: 12px;
  border: 0;
  border-radius: 9px;
  background: #1685f8;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

.login-card button:disabled {
  opacity: .6;
}

.login-card .google-btn {
  background: white;
  color: #222;
}

.login-card .link-btn {
  background: transparent;
  color: #55aaff;
}

#authMessage {
  color: #ff8585;
  font-size: 13px;
  text-align: center;
  min-height: 18px;
  overflow-wrap: anywhere;
}
</style>

<div class="login-card">
  <div class="login-logo">🏍️</div>

  <h1>REFITE BIKE</h1>

  <p class="login-subtitle">
    Smart Garage Login System
  </p>

  <form id="authForm">

    <input
      id="authEmail"
      type="email"
      placeholder="Email address"
      autocomplete="email"
      required
    >

    <input
      id="authPassword"
      type="password"
      placeholder="Password"
      minlength="6"
      autocomplete="current-password"
      required
    >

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

  <p id="authMessage"></p>
</div>
`;

document.body.appendChild(loginPage);

// LOGIN VARIABLES

let createMode = false;

const message = document.getElementById("authMessage");
const submitButton = document.getElementById("authSubmit");
const passwordInput = document.getElementById("authPassword");

function showMessage(text) {
  message.textContent = text;
}

// SHOW / HIDE WEBSITE

function showWebsite(show) {

  websiteElements.forEach(element => {
    element.style.display = show ? "" : "none";
  });

  loginPage.style.display = show ? "none" : "flex";
}

// EMAIL LOGIN / SIGNUP

document.getElementById("authForm").addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const email = document.getElementById("authEmail")
      .value.trim();

    const password = passwordInput.value;

    try {

      submitButton.disabled = true;
      showMessage("Please wait...");

      if (createMode) {

        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      } else {

        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      }

    } catch (error) {

      showMessage(error.message);

    } finally {

      submitButton.disabled = false;

    }
  }
);

// SWITCH LOGIN / SIGNUP

document.getElementById("switchMode").addEventListener(
  "click",
  () => {

    createMode = !createMode;

    submitButton.textContent = createMode
      ? "CREATE ACCOUNT"
      : "LOGIN";

    document.getElementById("switchMode").textContent =
      createMode
        ? "Already have an account? Login"
        : "Create New Account";

    passwordInput.autocomplete = createMode
      ? "new-password"
      : "current-password";

    showMessage("");
  }
);

// GOOGLE LOGIN

document.getElementById("googleLogin").addEventListener(
  "click",
  async () => {

    try {

      showMessage("Opening Google login...");

      await signInWithPopup(auth, googleProvider);

    } catch (error) {

      showMessage(error.message);

    }
  }
);

// FORGOT PASSWORD

document.getElementById("forgotPassword").addEventListener(
  "click",
  async () => {

    const email = document.getElementById("authEmail")
      .value.trim();

    if (!email) {
      showMessage("Enter your email address first.");
      return;
    }

    try {

      await sendPasswordResetEmail(auth, email);

      showMessage("Password reset email sent.");

    } catch (error) {

      showMessage(error.message);

    }
  }
);

// LOGOUT

window.logoutUser = async function () {

  try {

    await signOut(auth);

  } catch (error) {

    alert(error.message);

  }
};

// ADMIN ACCESS CONTROL

function updateRoleAccess(role, user) {

  const isAdmin = role === "admin";

  // Admin navigation

  if (adminLink) {
    adminLink.style.display = isAdmin ? "" : "none";
  }

  // Admin panel

  if (adminPanel) {

    adminPanel.style.display = isAdmin ? "" : "none";

    const adminContent = document.getElementById(
      "adminContent"
    );

    if (adminContent && isAdmin) {

      adminContent.innerHTML = `
        <h3>Welcome, Administrator</h3>

        <p class="status">
          Admin Login Successful
        </p>

        <div class="data">
          <strong>Account:</strong>
          ${escapeHTML(user.email || "Admin")}
        </div>

        <div class="data">
          <strong>Role:</strong> ADMIN
        </div>

        <div class="data">
          <strong>Status:</strong> Active
        </div>

        <button onclick="logoutUser()" class="danger">
          ADMIN LOGOUT
        </button>
      `;

    } else if (adminContent) {

      adminContent.textContent =
        "Admin access is restricted.";

    }
  }
}

// SAFE HTML TEXT

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// AUTHENTICATION STATE

onAuthStateChanged(auth, async (user) => {

  if (!user) {

    window.currentUserRole = null;

    updateRoleAccess("member", null);

    showWebsite(false);

    return;
  }

  // Hide website until role check completes

  showWebsite(false);

  showMessage("Checking account permissions...");

  try {

    const userRef = doc(db, "users", user.uid);

    const userSnapshot = await getDoc(userRef);

    const role =
      userSnapshot.exists() &&
      userSnapshot.data().role === "admin"
        ? "admin"
        : "member";

    window.currentUserRole = role;

    // Apply role permissions

    updateRoleAccess(role, user);

    // Show website

    showWebsite(true);

    // Account information

    const authContainer = document.getElementById("auth");

    if (authContainer) {

      authContainer.innerHTML = `
        <div class="panel">
          <p class="status">Login Successful</p>

          <p>
            <strong>Email:</strong>
            ${escapeHTML(user.email || "Google User")}
          </p>

          <p>
            <strong>Role:</strong>
            ${role.toUpperCase()}
          </p>

          <button onclick="logoutUser()" class="danger">
            LOGOUT
          </button>
        </div>
      `;

    }

    console.log(
      "Logged in:",
      user.email,
      "Role:",
      role
    );

  } catch (error) {

    console.error("Role check failed:", error);

    window.currentUserRole = null;

    showWebsite(false);

    showMessage(
      "Permission check failed: " + error.message
    );

  }

});
