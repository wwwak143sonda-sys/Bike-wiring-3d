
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
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp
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

// INITIALIZE

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ELEMENTS

const loginPage = document.createElement("div");
loginPage.id = "loginPage";

// LOGIN DESIGN

loginPage.innerHTML = `
<style>
#loginPage {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: radial-gradient(circle at top,#17365b,#080d18 65%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: white;
  font-family: Arial;
  overflow-y: auto;
}
.login-card {
  width: 100%;
  max-width: 390px;
  background: #0f192b;
  border: 1px solid #28466c;
  border-radius: 20px;
  padding: 28px;
  box-sizing: border-box;
}
.login-logo {
  text-align: center;
  font-size: 48px;
}
.login-card h1,.login-subtitle {
  text-align: center;
}
.login-subtitle {
  color: #9db2cc;
}
.login-card input {
  width: 100%;
  padding: 14px;
  margin: 8px 0;
  box-sizing: border-box;
  background: #091321;
  border: 1px solid #304967;
  border-radius: 9px;
  color: white;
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
  text-align: center;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.admin-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(130px,1fr));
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
  padding: 12px;
  margin: 8px 0;
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.admin-user small {
  color: #a8dfff;
}
</style>

<div class="login-card">
  <div class="login-logo">🏍️</div>
  <h1>REFITE BIKE</h1>
  <p class="login-subtitle">Smart Garage Login System</p>

  <form id="authForm">
    <input id="authEmail" type="email"
      placeholder="Email address" required>

    <input id="authPassword" type="password"
      placeholder="Password (minimum 6 characters)"
      minlength="6" required>

    <button id="authSubmit" type="submit">LOGIN</button>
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

// WEBSITE ELEMENTS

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

// LOGIN VARIABLES

let createMode = false;

const message = document.getElementById("authMessage");
const submitButton = document.getElementById("authSubmit");

function showMessage(text) {
  message.textContent = text;
}

// EMAIL LOGIN / SIGNUP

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
      showMessage("Please wait...");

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
      showMessage(error.message);
    } finally {
      submitButton.disabled = false;
    }
  }
);

// SWITCH MODE

document.getElementById("switchMode").onclick = () => {
  createMode = !createMode;

  submitButton.textContent = createMode
    ? "CREATE ACCOUNT"
    : "LOGIN";

  document.getElementById("switchMode").textContent =
    createMode
      ? "Already have an account? Login"
      : "Create New Account";

  showMessage("");
};

// GOOGLE LOGIN

document.getElementById("googleLogin").onclick =
  async () => {
    try {
      showMessage("Opening Google login...");
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      showMessage(error.message);
    }
  };

// FORGOT PASSWORD

document.getElementById("forgotPassword").onclick =
  async () => {
    const email = document.getElementById("authEmail")
      .value.trim();

    if (!email) {
      showMessage("Enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      showMessage("Password reset email sent.");
    } catch (error) {
      showMessage(error.message);
    }
  };

// LOGOUT

window.logoutUser = async function () {
  try {
    await signOut(auth);
  } catch (error) {
    alert(error.message);
  }
};

// CLEANUP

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

// SAFE HTML

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ADMIN DASHBOARD

function startAdminDashboard() {
  const container = document.getElementById("adminContent");

  if (!container) return;

  let users = [];
  let presence = [];

  container.innerHTML = `
    <h3>REFITE BIKE LIVE ADMIN DASHBOARD</h3>

    <div class="admin-stats">
      <div class="admin-stat">
        Total Users
        <strong id="totalUsers">0</strong>
      </div>

      <div class="admin-stat">
        Online Users
        <strong id="onlineUsers">0</strong>
      </div>

      <div class="admin-stat">
        Admin Accounts
        <strong id="adminUsers">0</strong>
      </div>

      <div class="admin-stat">
        Members
        <strong id="memberUsers">0</strong>
      </div>
    </div>

    <h3>👥 REGISTERED USERS</h3>
    <div id="adminUserList">Loading users...</div>

    <h3>🟢 ONLINE USERS</h3>
    <div id="onlineUserList">Loading online users...</div>

    <p id="adminUpdateStatus" class="status">
      Connecting to Firebase...
    </p>
  `;

  function renderDashboard() {
    const now = Date.now();

    const online = presence.filter(item => {
      if (!item.lastSeen) return false;

      return now - item.lastSeen.toMillis() < 90000;
    });

    const admins = users.filter(
      user => user.role === "admin"
    );

    const members = users.filter(
      user => user.role !== "admin"
    );

    document.getElementById("totalUsers").textContent =
      users.length;

    document.getElementById("onlineUsers").textContent =
      online.length;

    document.getElementById("adminUsers").textContent =
      admins.length;

    document.getElementById("memberUsers").textContent =
      members.length;

    document.getElementById("adminUserList").innerHTML =
      users.map(user => `
        <div class="admin-user">
          <strong>${escapeHTML(user.email || "No email")}</strong>
          <br>
          <small>Role: ${escapeHTML(user.role || "member")}</small>
        </div>
      `).join("") || "No registered users found.";

    document.getElementById("onlineUserList").innerHTML =
      online.map(item => `
        <div class="admin-user">
          🟢 ${escapeHTML(item.email || "Unknown user")}
          <br>
          <small>Online</small>
        </div>
      `).join("") || "No users currently online.";

    document.getElementById("adminUpdateStatus").textContent =
      "Live dashboard connected.";
  }

  stopUsersListener = onSnapshot(
    collection(db, "users"),
    snapshot => {
      users = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      }));

      renderDashboard();
    },
    error => {
      console.error("Users error:", error);
      document.getElementById("adminUpdateStatus").textContent =
        "Users error: " + error.message;
    }
  );

  stopPresenceListener = onSnapshot(
    collection(db, "presence"),
    snapshot => {
      presence = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      }));

      renderDashboard();
    },
    error => {
      console.error("Presence error:", error);
      document.getElementById("adminUpdateStatus").textContent =
        "Online tracking error: " + error.message;
    }
  );

  dashboardRefresh = setInterval(renderDashboard, 15000);
}

// AUTHENTICATION STATE

onAuthStateChanged(auth, async user => {

  stopTracking();

  if (!user) {
    window.currentUserRole = null;

    if (adminPanel) adminPanel.style.display = "none";
    if (adminLink) adminLink.style.display = "none";

    showWebsite(false);
    return;
  }

  showWebsite(false);
  showMessage("Checking account permissions...");

  try {

    const userRef = doc(db, "users", user.uid);
    let userSnapshot = await getDoc(userRef);

    // Create member profile for new users.
    // Existing Admin role is never overwritten.

    if (!userSnapshot.exists()) {
      await setDoc(userRef, {
        email: user.email || "",
        role: "member",
        createdAt: serverTimestamp()
      });

      userSnapshot = await getDoc(userRef);
    }

    const role =
      userSnapshot.exists() &&
      userSnapshot.data().role === "admin"
        ? "admin"
        : "member";

    window.currentUserRole = role;

    // ADMIN ACCESS

    if (adminPanel) {
      adminPanel.style.display =
        role === "admin" ? "" : "none";
    }

    if (adminLink) {
      adminLink.style.display =
        role === "admin" ? "" : "none";
    }

    // ACCOUNT DETAILS

    const authContainer = document.getElementById("auth");

    if (authContainer) {
      authContainer.innerHTML = `
        <div class="panel">
          <p>Login Successful</p>
          <p>Email: ${escapeHTML(user.email)}</p>
          <p>Role: ${role.toUpperCase()}</p>
          <button onclick="logoutUser()" class="danger">
            LOGOUT
          </button>
        </div>
      `;
    }

    // SHOW WEBSITE

    showWebsite(true);

    // HEARTBEAT / ONLINE TRACKING

    const presenceRef = doc(db, "presence", user.uid);

    const updatePresence = async () => {
      try {
        await setDoc(presenceRef, {
          email: user.email || "",
          lastSeen: serverTimestamp()
        }, { merge: true });
      } catch (error) {
        console.error("Presence update failed:", error);
      }
    };

    await updatePresence();

    heartbeat = setInterval(updatePresence, 30000);

    // ADMIN DASHBOARD

    if (role === "admin") {
      startAdminDashboard();
    }

    console.log(
      "Logged in:",
      user.email,
      "Role:",
      role
    );

  } catch (error) {

    console.error("Authentication error:", error);

    window.currentUserRole = null;
    showWebsite(false);

    showMessage(
      "Permission error: " + error.message
    );
  }
});
