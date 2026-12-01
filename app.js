// ==========================================
// GOLDPLAY ADMIN PANEL - app.js - FINAL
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

// Sirf ye email Admin Panel kholega
const ADMIN_EMAIL = "zaheerbinzia@gmail.com";

// ---------- LOGIN ----------
async function login() {
  var e = document.getElementById('em').value.trim();
  var p = document.getElementById('ps').value;
  var errEl = document.getElementById('err');

  if (!e || !p) {
    errEl.style.display = 'block';
    errEl.innerText = 'Please enter Email and Password';
    return;
  }
  if (e !== ADMIN_EMAIL) {
    errEl.style.display = 'block';
    errEl.innerText = 'Access Denied - Admin Only';
    return;
  }
  try {
    const userCred = await auth.signInWithEmailAndPassword(e, p);
    // Firestore me check karo - agar isAdmin false hai to rok do
    const doc = await db.collection('users').doc(userCred.user.uid).get();
    if (doc.exists && doc.data().isAdmin === false) {
      await auth.signOut();
      errEl.style.display = 'block';
      errEl.innerText = 'Access Denied - Not Admin. Set isAdmin=true in Firestore for this user.';
      return;
    }
    localStorage.setItem('adminLogin', '1');
    location.href = 'dashboard.html';
  } catch (error) {
    errEl.style.display = 'block';
    errEl.innerText = error.message;
  }
}

// ---------- CHECK LOGIN - Har Admin Page par chalega ----------
function checkLogin() {
  auth.onAuthStateChanged((user) => {
    if (!user || user.email !== ADMIN_EMAIL) {
      localStorage.removeItem('adminLogin');
      location.href = 'index.html';
    }
  });
}

// ---------- LOGOUT ----------
async function logout() {
  try { await auth.signOut(); } catch(e) {}
  localStorage.removeItem('adminLogin');
  location.href = 'index.html';
}

// ---------- CHANGE PASSWORD ----------
async function changePass() {
  var n = document.getElementById('newPass').value;
  if (!n || n.length < 6) {
    alert('Password must be at least 6 characters');
    return;
  }
  const user = auth.currentUser;
  if (!user) {
    alert('Please login again');
    location.href = 'index.html';
    return;
  }
  try {
    await user.updatePassword(n);
    alert('Password Updated Successfully');
    document.getElementById('newPass').value = '';
  } catch (e) {
    alert('Error: ' + e.message + ' - Please logout and login again, then try.');
  }
}

// ---------- ADMIN HELPERS - Website ka data lane ke liye ----------

// Sab Users lao - users.html / dashboard.html me use hoga
function getAllUsers(callback) {
  return db.collection('users').orderBy('createdAt', 'desc').onSnapshot(callback);
}

// Sab Withdraw Requests lao - withdraw.html me use hoga
function getAllWithdraws(callback) {
  return db.collection('withdrawals').orderBy('createdAt', 'desc').onSnapshot(callback);
}

// Sab Transactions lao - reports.html me use hoga
function getUserTransactions(userId, callback) {
  return db.collection('users').doc(userId).collection('transactions').orderBy('createdAt', 'desc').onSnapshot(callback);
}

// Withdraw Approve karo
function approveWithdraw(withdrawId) {
  return db.collection('withdrawals').doc(withdrawId).update({
    status: 'approved',
    approvedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

// Withdraw Reject karo
function rejectWithdraw(withdrawId) {
  return db.collection('withdrawals').doc(withdrawId).update({
    status: 'rejected',
    approvedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

// User ke Coins change karo - Admin se
function updateUserCoins(userId, newCoins) {
  return db.collection('users').doc(userId).update({
    coins: newCoins,
    balance: newCoins,
    totalCoins: newCoins
  });
}
