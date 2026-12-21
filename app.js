
// ==========================================
// GOLDPLAY ADMIN PANEL - app.js
// Secure Admin Authentication
// Connected to Same Firebase as Website
// Project: goldplay-cceeb
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyC1HBXXbD-pBtd4R_H57xwWQ-TAZPyIGQw",
  authDomain: "goldplay-cceeb.firebaseapp.com",
  projectId: "goldplay-cceeb",
  storageBucket: "goldplay-cceeb.firebasestorage.app",
  messagingSenderId: "881004316851",
  appId: "1:881004316851:web:f797426ee9dcacffc608c6"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

// Authorized admin account
const ADMIN_EMAIL = "zaheerbinzia@gmail.com";
const ALLOWED_ADMIN_EMAIL = ADMIN_EMAIL;

// ---------- COMMON ERROR DISPLAY ----------
function showAdminError(message) {
  const errEl = document.getElementById("err");

  if (errEl) {
    errEl.style.display = "block";
    errEl.innerText = message;
  } else {
    alert(message);
  }
}

// ---------- AUTH STATE ----------
function waitForAuthState() {
  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(
      (user) => {
        unsubscribe();
        resolve(user);
      },
      () => {
        unsubscribe();
        resolve(null);
      }
    );
  });
}

// ---------- VERIFY ADMIN ----------
async function verifyAdminUser(user) {
  if (!user || !user.email) {
    return false;
  }

  if (user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return false;
  }

  try {
    const userDoc = await db
      .collection("users")
      .doc(user.uid)
      .get();

    if (!userDoc.exists) {
      return false;
    }

    const data = userDoc.data() || {};

    return data.isAdmin === true || data.role === "admin";
  } catch (error) {
    console.error("Admin verification failed:", error);
    return false;
  }
}

// ---------- LOGIN ----------
async function login() {
  const emailEl = document.getElementById("em");
  const passwordEl = document.getElementById("ps");

  const email = emailEl ? emailEl.value.trim() : "";
  const password = passwordEl ? passwordEl.value : "";

  if (!email || !password) {
    showAdminError("Please enter Email and Password");
    return;
  }

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    showAdminError("Access Denied - Admin Only");
    return;
  }

  try {
    const userCredential = await auth.signInWithEmailAndPassword(
      email,
      password
    );

    const isAuthorized = await verifyAdminUser(userCredential.user);

    if (!isAuthorized) {
      await auth.signOut();

      showAdminError(
        "Access Denied - Admin account verification failed."
      );

      return;
    }

    localStorage.setItem("adminLogin", "1");
    location.href = "dashboard.html";

  } catch (error) {
    console.error("Admin login failed:", error);
    showAdminError(error.message || "Login failed. Please try again.");
  }
}

// ---------- ADMIN PAGE GUARD ----------
async function checkAdmin() {
  const user = await waitForAuthState();

  if (!user) {
    localStorage.removeItem("adminLogin");
    location.href = "index.html";
    return false;
  }

  const authorized = await verifyAdminUser(user);

  if (!authorized) {
    localStorage.removeItem("adminLogin");

    await auth.signOut().catch((error) => {
      console.error("Sign out failed:", error);
    });

    location.href = "index.html";
    return false;
  }

  localStorage.setItem("adminLogin", "1");
  return true;
}

// ---------- BACKWARD COMPATIBILITY ----------
// Existing pages using checkLogin() will also verify admin role.
function checkLogin() {
  return checkAdmin();
}

// ---------- LOGOUT ----------
async function logout() {
  try {
    await auth.signOut();
  } catch (error) {
    console.error("Logout failed:", error);
  }

  localStorage.removeItem("adminLogin");
  location.href = "index.html";
}

// ---------- CHANGE PASSWORD ----------
async function changePass() {
  const passwordEl = document.getElementById("newPass");
  const newPassword = passwordEl ? passwordEl.value : "";

  if (!newPassword || newPassword.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  const user = auth.currentUser;

  if (!user) {
    alert("Please login again");
    location.href = "index.html";
    return;
  }

  try {
    const authorized = await verifyAdminUser(user);

    if (!authorized) {
      alert("Access Denied - Admin verification failed");
      await logout();
      return;
    }

    await user.updatePassword(newPassword);

    alert("Password Updated Successfully");

    if (passwordEl) {
      passwordEl.value = "";
    }

  } catch (error) {
    alert(
      "Error: " +
      error.message +
      " - Please logout and login again, then try."
    );
  }
}

// ---------- HISTORY HELPER ----------
// Usage:
// await saveHistory(
//   "users",
//   userId,
//   "WALLET_UPDATE",
//   oldData,
//   newData,
//   "Reason"
// )

async function saveHistory(
  collectionName,
  docId,
  type,
  oldData,
  newData,
  reason
) {
  try {
    await db
      .collection(collectionName)
      .doc(docId)
      .collection("history")
      .add({
        type: type || "UPDATE",
        reason: reason || "Admin Update",
        oldData: oldData || {},
        newData: newData || {},
        changedBy: auth.currentUser
          ? auth.currentUser.email
          : ADMIN_EMAIL,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

  } catch (error) {
    console.error("History Save Failed:", error);
    throw error;
  }
}

// ---------- DATE FORMAT ----------
function fmtDate(timestamp) {
  return timestamp && timestamp.toDate
    ? timestamp.toDate().toLocaleString()
    : "Unknown";
}

// ---------- ADMIN DATA HELPERS ----------

function getAllUsers(callback) {
  return db
    .collection("users")
    .orderBy("createdAt", "desc")
    .onSnapshot(callback);
}

function getAllWithdraws(callback) {
  return db
    .collection("withdrawals")
    .orderBy("createdAt", "desc")
    .onSnapshot(callback);
}

function getUserTransactions(userId, callback) {
  return db
    .collection("users")
    .doc(userId)
    .collection("transactions")
    .orderBy("createdAt", "desc")
    .onSnapshot(callback);
}

function getUserHistory(userId, callback) {
  return db
    .collection("users")
    .doc(userId)
    .collection("history")
    .orderBy("createdAt", "desc")
    .onSnapshot(callback);
}

// ---------- WITHDRAWAL STATUS HELPERS ----------
// These are temporary client-side helpers.
// Financial operations will be moved to trusted backend functions.

function approveWithdraw(withdrawId) {
  return db
    .collection("withdrawals")
    .doc(withdrawId)
    .update({
      status: "approved",
      approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
      processedBy: auth.currentUser
        ? auth.currentUser.email
        : ADMIN_EMAIL
    });
}

function rejectWithdraw(withdrawId) {
  return db
    .collection("withdrawals")
    .doc(withdrawId)
    .update({
      status: "rejected",
      approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
      processedBy: auth.currentUser
        ? auth.currentUser.email
        : ADMIN_EMAIL
    });
}

// ---------- USER COIN UPDATE ----------
// Financial operations will be moved to trusted backend functions.

async function updateUserCoins(userId, newCoins, reason) {
  const userDoc = await db
    .collection("users")
    .doc(userId)
    .get();

  if (!userDoc.exists) {
    throw new Error("User not found");
  }

  const oldData = userDoc.data() || {};

  await saveHistory(
    "users",
    userId,
    "WALLET_UPDATE",
    oldData,
    { coins: newCoins },
    reason || "Wallet Adjusted By Admin"
  );

  return db
    .collection("users")
    .doc(userId)
    .update({
      coins: newCoins,
      balance: newCoins,
      totalCoins: newCoins,
      wallet: newCoins,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}
