# LIVE BINGO 75 — Real-Time Multiplayer Online Bingo System

A complete, responsive, real-time multiplayer 75-ball Bingo web application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Firebase Realtime Database** (with **Firebase Anonymous Authentication**).

Designed for live events, schools, churches, parties, and community games:

- **Host Mode (`index.html`)**: Game-show desktop console with an interactive physics-driven transparent Bingo bottle, 75-number flashboard, Auto Call (`3s` / `5s` / `10s`), live QR code generator & PNG download, live player monitoring, and authoritative BINGO claim verification.
- **Player Mode (`index.html?room=ROOM_ID`)**: Mobile-first one-handed interface with unique persistent 5×5 cards (`localStorage` + database backup), real-time called number indicators, and instant `BINGO!` claim submission.

---

## Project Structure

```text
online-bingo/
├── index.html
├── style.css
├── script.js
├── firebase-config.js
├── database.rules.json
├── assets/
│   ├── sounds/
│   │   ├── shake.mp3
│   │   ├── ball-release.mp3
│   │   ├── notification.mp3
│   │   └── winner.mp3
│   └── images/
│       └── bingo-logo.svg
└── README.md
```

---

## Firebase Setup Instructions (Cross-Device Multiplayer)

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. In the left sidebar, open **Build → Authentication → Get started**, then enable **Anonymous** under **Sign-in method**.
3. Open **Build → Realtime Database → Create Database**, select your region, and start in **Locked mode** (we will apply `database.rules.json` in Step 3).

### 2. Configure `firebase-config.js`
1. In Firebase Console, go to **Project Settings (gear icon) → General → Your apps → Web (`</>`)**.
2. Register your app and copy the `firebaseConfig` object.
3. Open `firebase-config.js` and replace the placeholder values inside `window.FIREBASE_CONFIG`:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
```

4. *(Optional)* Set `window.BINGO_APP_CONFIG.productionUrl` to your deployed HTTPS URL (for example `"https://your-project.web.app/index.html"`). When left blank (`""`), the app automatically uses `window.location.origin + window.location.pathname` when served over HTTP/HTTPS.

> **Local Preview Note:** If `firebase-config.js` still contains placeholder `"YOUR_..."` values, the app displays a `DEMO MODE (SAME BROWSER)` badge and uses `BroadcastChannel` + `localStorage` so you can preview Host and Player tabs in one browser. Configure Firebase credentials for real cross-device mobile QR play.

### 3. Deploy Database Security Rules (`database.rules.json`)
In **Firebase Console → Realtime Database → Rules**, paste the contents of `database.rules.json` and click **Publish** (or deploy via Firebase CLI: `firebase deploy --only database`).

What these rules enforce:
- Only authenticated users (`auth != null` via Anonymous Auth) can read/write rooms.
- `hostAuthUid` is locked once on room creation; only that host UID can write `status`, `calledNumbers`, `currentNumber`, `previousNumber`, `winner`, or approve/reject claims.
- Players can only write their own `players/$playerId` record (`$playerId === auth.uid`) and cannot alter their assigned `card` once the first number is called.
- Players can only create new `pending` claims for their own `auth.uid` while the game has not ended, and cannot approve their own claims.

### 4. Optional Server-Side Cloud Function Verification
For high-stakes events, you can also deploy a Firebase Cloud Function (`onCreate` trigger on `/rooms/{roomId}/claims/{claimId}`) to verify claims server-side with Admin SDK privileges:

```js
// functions/index.js (Firebase Cloud Functions v2 example)
const { onValueCreated } = require("firebase-functions/v2/database");
const admin = require("firebase-admin");
admin.initializeApp();

exports.autoCheckClaim = onValueCreated("/rooms/{roomId}/claims/{claimId}", async (event) => {
  const claim = event.data.val();
  const roomSnap = await admin.database().ref(`/rooms/${event.params.roomId}`).once("value");
  const room = roomSnap.val();
  const player = room?.players?.[claim.playerId];
  // Run deterministic card equality + calledNumbers check here and write a `serverVerified` flag.
  await event.data.ref.update({ serverCheckedAt: Date.now(), serverPlayerExists: Boolean(player) });
});
```

---

## Deployment to Public HTTPS Hosting

Mobile phone cameras require an **HTTPS** URL for seamless QR code scanning. You can deploy `online-bingo/` to any static HTTPS host in minutes:

### Option A: Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting database   # Choose online-bingo as public directory
firebase deploy
```

### Option B: Netlify / Vercel / GitHub Pages
1. Upload or connect the `online-bingo/` folder as the publish directory.
2. Open your live HTTPS URL (e.g., `https://my-bingo-live.netlify.app/`) on the Host computer/projector.
3. Players scan the on-screen QR code with iOS Camera or Android Camera to join instantly.

---

## Testing Checklist

- **Host Mode**: Room ID & QR code auto-generate, bottle physics & shake animation run smoothly, numbers 1–75 draw without repetition, `3s`/`5s`/`10s` Auto Call + Stop work, Pause/Reset/End Game update all players, entire dashboard fits `1366×768` and `1920×1080` without scrolling.
- **Player Mode**: Scanning QR opens `?room=ROOM_ID`, unique 5×5 card persists across page refresh via `localStorage` + DB, cells highlight called vs marked states distinctly, `BINGO!` claim submits and displays host verification outcome.
- **Verification Security**: Tampered cards or uncalled marked numbers are automatically flagged as invalid by `verifyBingoClaim()` against authoritative DB records.
