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

// Only this email can open Admin Panel
const ADMIN_EMAIL = "zaheerbinzia@gmail.com";
const ALLOWED_ADMIN_EMAIL = ADMIN_EMAIL;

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
  if (e.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    errEl.style.display = 'block';
    errEl.innerText = 'Access Denied - Admin Only';
    return;
  }
  try {
    const userCred = await auth.signInWithEmailAndPassword(e, p);
    // Check in Firestore - role must be admin or isAdmin true
    const doc = await db.collection('users').doc(userCred.user.uid).get();
    const data = doc.exists ? doc.data() : {};
    if (doc.exists && data.isAdmin === false && data.role !== 'admin') {
      await auth.signOut();
      errEl.style.display = 'block';
      errEl.innerText = 'Access Denied - Not Admin. Set isAdmin=true or role=admin in Firestore for this user.';
      return;
    }
    localStorage.setItem('adminLogin', '1');
    location.href = 'dashboard.html';
  } catch (error) {
    errEl.style.display = 'block';
    errEl.innerText = error.message;
  }
}

// ---------- CHECK LOGIN - Runs on Every Admin Page ----------
function checkLogin() {
  auth.onAuthStateChanged((user) => {
    if (!user || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      localStorage.removeItem('adminLogin');
      location.href = 'index.html';
    }
  });
}

// ---------- ADMIN GUARD - For New Pages ----------
async function checkAdmin() {
  return new Promise((resolve) => {
    auth.onAuthStateChanged(async (user) => {
      if (!user || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await auth.signOut().catch(()=>{});
        location.href = 'index.html';
        resolve(false);
        return;
      }
      try {
        const doc = await db.collection('users').doc(user.uid).get();
        const data = doc.exists ? doc.data() : {};
        if (!(data.role === 'admin' || data.isAdmin === true)) {
          await auth.signOut();
          location.href = 'index.html';
          resolve(false);
          return;
        }
      } catch(e) {
        location.href = 'index.html';
        resolve(false);
        return;
      }
      resolve(true);
    });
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

// ---------- HISTORY HELPER - Old Record Never Deleted ----------
// Usage: await saveHistory('users', userId, 'WALLET_UPDATE', oldData, newData, 'Reason')
async function saveHistory(collectionName, docId, type, oldData, newData, reason) {
  try {
    await db.collection(collectionName).doc(docId).collection('history').add({
      type: type || 'UPDATE',
      reason: reason || 'Admin Update',
      oldData: oldData || {},
      newData: newData || {},
      changedBy: auth.currentUser ? auth.currentUser.email : ADMIN_EMAIL,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch(e) { console.error('History Save Failed', e); }
}
function fmtDate(ts) {
  return ts && ts.toDate ? ts.toDate().toLocaleString() : 'Unknown';
}

// ---------- ADMIN HELPERS ----------
function getAllUsers(callback) {
  return db.collection('users').orderBy('createdAt', 'desc').onSnapshot(callback);
}
function getAllWithdraws(callback) {
  return db.collection('withdrawals').orderBy('createdAt', 'desc').onSnapshot(callback);
}
function getUserTransactions(userId, callback) {
  return db.collection('users').doc(userId).collection('transactions').orderBy('createdAt', 'desc').onSnapshot(callback);
}
function getUserHistory(userId, callback) {
  return db.collection('users').doc(userId).collection('history').orderBy('createdAt', 'desc').onSnapshot(callback);
}
function approveWithdraw(withdrawId) {
  return db.collection('withdrawals').doc(withdrawId).update({
    status: 'approved',
    approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
    processedBy: auth.currentUser ? auth.currentUser.email : ADMIN_EMAIL
  });
}
function rejectWithdraw(withdrawId) {
  return db.collection('withdrawals').doc(withdrawId).update({
    status: 'rejected',
    approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
    processedBy: auth.currentUser ? auth.currentUser.email : ADMIN_EMAIL
  });
}
async function updateUserCoins(userId, newCoins, reason) {
  const doc = await db.collection('users').doc(userId).get();
  const oldData = doc.exists ? doc.data() : { coins: 0 };
  await saveHistory('users', userId, 'WALLET_UPDATE', oldData, { coins: newCoins }, reason || 'Wallet Adjusted By Admin');
  return db.collection('users').doc(userId).update({
    coins: newCoins,
    balance: newCoins,
    totalCoins: newCoins,
    wallet: newCoins,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
      }
