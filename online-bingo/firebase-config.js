/**
 * Firebase & Application Configuration
 * ------------------------------------
 * 1. Create a Firebase project at https://console.firebase.google.com/
 * 2. Enable "Realtime Database" and "Authentication -> Sign-in method -> Anonymous".
 * 3. Register a Web App in Project Settings and paste your firebaseConfig values below.
 * 4. Deploy database.rules.json to your Firebase Realtime Database Rules.
 * 5. Set `productionUrl` when deploying behind a custom domain or leave "" to auto-detect
 *    from window.location on any HTTP/HTTPS host.
 */

window.BINGO_APP_CONFIG = {
  // Optional configurable production URL for QR codes (e.g., "https://my-bingo-live.web.app/index.html").
  // When empty (""), the app uses the current HTTP/HTTPS origin + pathname automatically.
  productionUrl: "",

  // Display title shown in headers and QR card
  eventTitle: "Poltergeist LIVE BINGO",

  // Default host options
  pauseOnClaimDefault: true,
  autoMarkPlayerDefault: false
};

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBFk6_3lHRxnhuvTljuXG0sNzYfAxUQhpo",
  authDomain: "online-bingo-953bd.firebaseapp.com",
  databaseURL: "https://online-bingo-953bd-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "online-bingo-953bd",
  storageBucket: "online-bingo-953bd.firebasestorage.app",
  messagingSenderId: "398625364454",
  appId: "1:398625364454:web:38a3354e99d245d75dde27",
  measurementId: "G-TBZFVKJG8E"
};

/**
 * Returns true if FIREBASE_CONFIG has been populated with real project credentials.
 */
window.isFirebaseConfigured = function isFirebaseConfigured() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || typeof cfg !== "object") return false;
  const required = ["apiKey", "databaseURL", "projectId", "appId"];
  return required.every((key) => {
    const val = String(cfg[key] || "").trim();
    return val.length > 0 && !val.includes("YOUR_");
  });
};
