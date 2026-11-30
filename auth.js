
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

// HIDE WEBSITE UNTIL LOGIN

const appShell = document.querySelector(".app-shell");

if (appShell) {
  appShell.style.display = "none";
}

// LOGIN PAGE

const loginPage = document.createElement("div");
loginPage.id = "loginPage";

loginPage.innerHTML = `
<style>
#loginPage {
  min-height: 100vh;
  background: radial-gradient(circle at top, #17365b, #080d18 65%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  color: white;
  font-family: Arial, sans-serif;
}

.login-card {
  width: 100%;
  max-width: 390px;
  box-sizing: border-box;
  background: rgba(15,25,43,.96);
  border: 1px solid #28466c;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 15px 50px #0008;
}

.login-logo {
  text-align: center;
  font-size: 48px;
}

.login-card h1 {
  text-align: center;
  font-size: 23px;
  margin-bottom: 5px;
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
  font-size: 14px;
  cursor: pointer;
}

.login-card button:disabled {
  opacity: .6;
  cursor: wait;
}

.login-card .google-btn {
  background: white;
  color: #222;
}

.login-card .link-btn {
  background: transparent;
  color: #55aaff;
  margin-top: 5px;
}

#authMessage {
  color: #ff8585;
  font-size: 13px;
  text-align: center;
  min-height: 18px;
  margin-top: 12px;
}

#logoutButton {
  background: #d83b49;
  color: white;
  border: 0;
  padding: 9px 13px;
  border-radius: 8px;
  cursor: pointer;
  margin-left: 10px;
}
</style>

<div class="login-card">
  <div class="login-logo">🏍️</div>

  <h1>BIKE WIRING 3D</h1>

  <p class="login-subtitle">
    Welcome to your 3D Garage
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
      placeholder="Password (minimum 6 characters)"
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

// EMAIL LOGIN / ACCOUNT CREATION

document.getElementById("authForm").addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    const email = document
      .getElementById("authEmail")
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

      await signInWithPopup(
        auth,
        googleProvider
      );

    } catch (error) {
      showMessage(error.message);
    }
  }
);

// FORGOT PASSWORD

document.getElementById("forgotPassword").addEventListener(
  "click",
  async () => {
    const email = document
      .getElementById("authEmail")
      .value.trim();

    if (!email) {
      showMessage("Enter your email address first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);

      showMessage(
        "Password reset email sent. Check your inbox."
      );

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

// ADMIN / MEMBER NAVIGATION

function updateRoleAccess(role) {
  const adminButton = document.querySelector(
    'button[onclick="showAdmin()"]'
  );

  if (adminButton) {
    adminButton.style.display =
      role === "admin" ? "" : "none";
  }
}

// AUTHENTICATION STATE + FIRESTORE ROLE CHECK

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.currentUserRole = null;

    if (appShell) {
      appShell.style.display = "none";
    }

    loginPage.style.display = "flex";

    const oldLogout = document.getElementById(
      "logoutButton"
    );

    if (oldLogout) {
      oldLogout.remove();
    }

    return;
  }

  // Keep website hidden while checking role

  if (appShell) {
    appShell.style.display = "none";
  }

  loginPage.style.display = "flex";
  showMessage("Checking account permissions...");

  try {

    const userRef = doc(
      db,
      "users",
      user.uid
    );

    const userSnapshot = await getDoc(userRef);

    // Existing Admin document = admin.
    // Other accounts without an Admin document = member.

    const role = userSnapshot.exists() &&
      userSnapshot.data().role === "admin"
        ? "admin"
        : "member";

    window.currentUserRole = role;

    // Show website after role check

    loginPage.style.display = "none";

    if (appShell) {
      appShell.style.display = "";
    }

    // Show Admin Panel only to Admin

    updateRoleAccess(role);

    // Add logout button

    const topRight = document.querySelector(".top-right");

    if (
      topRight &&
      !document.getElementById("logoutButton")
    ) {
      const logoutButton = document.createElement("button");

      logoutButton.id = "logoutButton";
      logoutButton.textContent = "LOGOUT";
      logoutButton.onclick = window.logoutUser;

      topRight.appendChild(logoutButton);
    }

    console.log(
      "Logged in:",
      user.email,
      "Role:",
      role
    );

  } catch (error) {

    console.error("Role check failed:", error);

    showMessage(
      "Account permission check failed. Please try again."
    );

    await signOut(auth);
  }
});
