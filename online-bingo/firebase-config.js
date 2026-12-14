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
  eventTitle: "LIVE BINGO 75",

  // Default host options
  pauseOnClaimDefault: true,
  autoMarkPlayerDefault: false
};

<script type="module">
  // Import the functions you need from the SDKs you need
  import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
  import {getAnalytics} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyBFk6_3lHRxnhuvTljuXG0sNzYfAxUQhpo",
  authDomain: "online-bingo-953bd.firebaseapp.com",
  databaseURL: "https://online-bingo-953bd-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "online-bingo-953bd",
  storageBucket: "online-bingo-953bd.firebasestorage.app",
  messagingSenderId: "398625364454",
  appId: "1:398625364454:web:38a3354e99d245d75dde27",
  measurementId: "G-TBZFVKJG8E"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>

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
