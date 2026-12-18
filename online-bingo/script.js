/**
 * LIVE BINGO 75 — Complete Real-Time Multiplayer Host & Player Engine
 * ==================================================================
 * Supports:
 *  - Host Mode (index.html without ?room=)
 *  - Player Mode (index.html?room=ROOM_ID)
 *  - Firebase Realtime Database + Anonymous Auth (cross-device production)
 *  - BroadcastChannel Demo Mode fallback when firebase-config.js is unconfigured
 */

(() => {
  "use strict";

  /* ========================================================================
     1. CONSTANTS & HELPERS
     ======================================================================== */

  const LETTERS = ["B", "I", "N", "G", "O"];
  const RANGES = {
    B: [1, 15],
    I: [16, 30],
    N: [31, 45],
    G: [46, 60],
    O: [61, 75]
  };
  const BALL_COLORS = {
    B: { main: "#2563eb", light: "#93c5fd", dark: "#1e3a8a" },
    I: { main: "#dc2626", light: "#fda4af", dark: "#7f1d1d" },
    N: { main: "#eab308", light: "#fef08a", dark: "#854d0e" },
    G: { main: "#059669", light: "#6ee7b7", dark: "#064e3b" },
    O: { main: "#7c3aed", light: "#d8b4fe", dark: "#4c1d95" }
  };

  // Each shape is 5 rows of 5 bits; "1" = cell required to win.
  const shape = (rows) => rows.split(" ").flatMap((bits, r) => [...bits].flatMap((b, c) => (b === "1" ? [`${r},${c}`] : [])));
  const five = [0, 1, 2, 3, 4];
  const square = (size) => {
    const out = [];
    for (let r = 0; r <= 5 - size; r++) {
      for (let c = 0; c <= 5 - size; c++) {
        const coords = [];
        for (let y = r; y < r + size; y++) for (let x = c; x < c + size; x++) coords.push(`${y},${x}`);
        out.push({ name: `${size}×${size} Square`, coords });
      }
    }
    return out;
  };
  const single = (id, label, rows) => ({ id, label, variants: [{ name: label, coords: shape(rows) }] });
  const X_SHAPE = "10001 01010 00100 01010 10001";

  // A pattern wins if ANY one of its variants is complete.
  const PATTERNS = [
    { id: "horizontal", label: "Horizontal Line", variants: five.map((r) => ({ name: `Row ${r + 1}`, coords: five.map((c) => `${r},${c}`) })) },
    { id: "vertical", label: "Vertical Line", variants: five.map((c) => ({ name: `Column ${"BINGO"[c]}`, coords: five.map((r) => `${r},${c}`) })) },
    { id: "diag-down", label: "Diagonal (Top Left to Bottom Right)", variants: [{ name: "Main Diagonal (↘)", coords: five.map((i) => `${i},${i}`) }] },
    { id: "diag-up", label: "Diagonal (Top Right to Bottom Left)", variants: [{ name: "Opposite Diagonal (↙)", coords: five.map((i) => `${i},${4 - i}`) }] },
    single("four-corners", "Four Corners", "10001 00000 00000 00000 10001"),
    single("x-pattern", "X Pattern", X_SHAPE),
    single("plus", "Plus Sign (+)", "00100 00100 11111 00100 00100"),
    { id: "square-2", label: "Small Square (2×2)", variants: square(2) },
    { id: "square-3", label: "Large Square (3×3)", variants: square(3) },
    single("blackout", "Full Card / Blackout", "11111 11111 11111 11111 11111"),
    single("letter-t", "Letter T", "11111 00100 00100 00100 00100"),
    single("letter-l", "Letter L", "10000 10000 10000 10000 11111"),
    single("letter-h", "Letter H", "10001 10001 11111 10001 10001"),
    single("letter-x", "Letter X", X_SHAPE),
    single("letter-z", "Letter Z", "11111 00010 00100 01000 11111"),
    single("letter-u", "Letter U", "10001 10001 10001 10001 11111"),
    single("letter-c", "Letter C", "11111 10000 10000 10000 11111"),
    single("letter-e", "Letter E", "11111 10000 11111 10000 11111"),
    single("letter-f", "Letter F", "11111 10000 11111 10000 10000"),
    single("frame", "Picture Frame (Outer Border)", "11111 10001 10001 10001 11111"),
    single("diamond", "Diamond", "00100 01010 10001 01010 00100"),
    single("cross", "Cross", "00100 11111 00100 00100 00100"),
    single("checkerboard", "Checkerboard", "10101 01010 10101 01010 10101"),
    single("arrow", "Arrow", "00100 01110 10101 00100 00100"),
    single("pinwheel", "Pinwheel", "11001 01011 00100 11010 10011"),
    single("letter-n", "Letter N", "10001 11001 10101 10011 10001"),
    single("letter-p", "Letter P", "11111 10001 11111 10000 10000"),
    single("letter-o", "Letter O", "01110 10001 10001 10001 01110"),
    single("letter-w", "Letter W", "10001 10001 10101 11011 10001"),
    single("letter-m", "Letter M", "10001 11011 10101 10001 10001")
  ];
  const DEFAULT_PATTERNS = ["blackout"];
  const NAME_MAX = 20;

  function getSelectedPatterns(roomData) {
    const ids = toStringArray(roomData && roomData.settings && roomData.settings.patterns);
    const selected = PATTERNS.filter((p) => ids.includes(p.id));
    return selected.length ? selected : PATTERNS.filter((p) => DEFAULT_PATTERNS.includes(p.id));
  }

  // Decorative: the pattern's name is always printed next to it.
  function patternThumb(pattern) {
    const on = new Set(pattern.variants[0].coords);
    let cells = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells += on.has(`${r},${c}`) ? '<i class="on"></i>' : "<i></i>";
    return `<span class="pat-thumb" aria-hidden="true">${cells}</span>`;
  }
  function computeRanking(room) {
    const calledSet = new Set(toNumberArray(room.calledNumbers));
    const variants = getSelectedPatterns(room).flatMap((p) => p.variants);
    const rows = Object.values(room.players || {}).map((p) => {
      const marked = new Set(toStringArray(p.markedCells));
      let best = { done: 0, total: 1, remaining: 99 };
      if (Array.isArray(p.card)) {
        for (const v of variants) {
          let done = 0;
          for (const coord of v.coords) {
            if (coord === "2,2") {
              done++;
            } else if (marked.has(coord)) {
              const [r, c] = coord.split(",").map(Number);
              if (calledSet.has(Number(p.card[r][c]))) done++;
            }
          }
          const remaining = v.coords.length - done;
          if (remaining < best.remaining || (remaining === best.remaining && done > best.done)) {
            best = { done, total: v.coords.length, remaining };
          }
        }
      }
      return { id: p.playerId, name: p.playerName || p.playerId, online: p.connectionStatus === "online", player: p, ...best };
    });
    rows.sort((a, b) => a.remaining - b.remaining || b.done - a.done || String(a.name).localeCompare(String(b.name)));
    rows.forEach((r, i) => {
      const prev = rows[i - 1];
      r.rank = prev && prev.remaining === r.remaining && prev.done === r.done ? prev.rank : i + 1;
    });
    return rows;
  }

  function renderRanking(container, ranking, opts = {}) {
    const rows = container._rows || (container._rows = new Map());
    let shown = ranking;
    if (opts.limit && ranking.length > opts.limit) {
      shown = ranking.slice(0, opts.limit);
      const mine = ranking.find((r) => r.id === opts.myId);
      if (mine && !shown.includes(mine)) shown.push(mine);
    }

    container.querySelectorAll(".empty-list-msg").forEach((el) => el.remove());
    if (shown.length === 0) {
      rows.clear();
      container.innerHTML = opts.emptyText ? `<div class="empty-list-msg">${opts.emptyText}</div>` : "";
      return;
    }

    const before = new Map();
    rows.forEach((el, id) => before.set(id, el.getBoundingClientRect().top));
    const keep = new Set(shown.map((r) => r.id));
    rows.forEach((el, id) => {
      if (!keep.has(id)) {
        el.remove();
        rows.delete(id);
      }
    });

    shown.forEach((r) => {
      let el = rows.get(r.id);
      if (!el) {
        el = document.createElement("div");
        el.className = "rk-row";
        el.innerHTML = `<span class="rk-pos mono"></span><span class="player-status-dot"></span>
          <div class="rk-main"><div class="rk-name"></div><div class="rk-meta"></div><div class="rk-bar"><i></i></div></div>`;
        if (opts.onCard) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn-inspect-sm";
          btn.textContent = "Card";
          btn.addEventListener("click", () => el._onCard && el._onCard());
          el.appendChild(btn);
        }
        rows.set(r.id, el);
      }
      const medal = r.done >= 2 ? ["🥇", "🥈", "🥉"][r.rank - 1] : null;
      const oldRank = el._rank;
      el._onCard = () => opts.onCard(r.player);
      el.querySelector(".rk-pos").textContent = medal || String(r.rank);
      el.querySelector(".player-status-dot").className = `player-status-dot ${r.online ? "online" : "offline"}`;
      el.querySelector(".rk-name").textContent = r.name + (r.id === opts.myId ? " (you)" : "");
      el.querySelector(".rk-meta").textContent = `${r.done}/${r.total} • ${r.remaining === 0 ? "READY — CLAIM BINGO!" : r.remaining + " to go"}`;
      el.querySelector(".rk-bar i").style.width = `${Math.round((r.done / r.total) * 100)}%`;
      el.classList.toggle("me", r.id === opts.myId);
      el.classList.toggle("offline", !r.online);
      el.classList.toggle("ready", r.remaining === 0);
      if (oldRank !== undefined && oldRank !== r.rank) {
        el.classList.remove("rk-up", "rk-down");
        void el.offsetWidth;
        el.classList.add(r.rank < oldRank ? "rk-up" : "rk-down");
      }
      el._rank = r.rank;
      container.appendChild(el); // re-appending in rank order reorders the list
    });

    // Slide each row from its old position to its new one.
    const moves = [];
    rows.forEach((el, id) => {
      if (!before.has(id)) return;
      const delta = before.get(id) - el.getBoundingClientRect().top;
      if (delta) moves.push([el, delta]);
    });
    moves.forEach(([el, delta]) => {
      el.style.transition = "none";
      el.style.transform = `translateY(${delta}px)`;
    });
    if (moves.length) {
      void container.offsetHeight;
      moves.forEach(([el]) => {
        el.style.transition = "transform 0.5s ease";
        el.style.transform = "";
      });
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function getLetterForNumber(num) {
    const n = Number(num);
    if (n >= 1 && n <= 15) return "B";
    if (n >= 16 && n <= 30) return "I";
    if (n >= 31 && n <= 45) return "N";
    if (n >= 46 && n <= 60) return "G";
    if (n >= 61 && n <= 75) return "O";
    return "?";
  }

  function toNumberArray(val) {
    if (Array.isArray(val)) return val.map(Number).filter((n) => !Number.isNaN(n));
    if (val && typeof val === "object") {
      return Object.values(val).map(Number).filter((n) => !Number.isNaN(n));
    }
    return [];
  }

  function toStringArray(val) {
    if (Array.isArray(val)) return val.map(String);
    if (val && typeof val === "object") return Object.values(val).map(String);
    return [];
  }

  function formatCallLabel(num) {
    if (!num && num !== 0) return "--";
    return `${getLetterForNumber(num)}-${num}`;
  }

  function cryptoRandomInt(maxExclusive) {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
      let val = 0;
      do {
        window.crypto.getRandomValues(arr);
        val = arr[0];
      } while (val >= limit);
      return val % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function generateRoomId() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += alphabet[cryptoRandomInt(alphabet.length)];
    }
    return `BNG-${code}`;
  }

  function generateUid(prefix = "id") {
    const hex = "abcdef0123456789";
    let str = `${prefix}_`;
    for (let i = 0; i < 12; i++) {
      str += hex[cryptoRandomInt(hex.length)];
    }
    return str;
  }

  function formatTime(ts) {
    if (!ts) return "--";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function showToast(msg, durationMs = 2800) {
    const el = $("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.classList.add("hidden");
    }, durationMs);
  }

  function getRoomUrlParam() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("room");
    return raw ? raw.trim().toUpperCase() : null;
  }

  function getPlayerSlotParam() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("player");
    return raw ? raw.trim().replace(/[^a-zA-Z0-9_-]/g, "") : null;
  }

  function buildJoinUrl(roomId, customBaseUrl) {
    const cfgBase = (customBaseUrl || (window.BINGO_APP_CONFIG && window.BINGO_APP_CONFIG.productionUrl) || "").trim();
    let base = cfgBase;
    if (!base) {
      if (window.location.protocol.startsWith("http")) {
        base = `${window.location.origin}${window.location.pathname}`;
      } else {
        base = window.location.href.split("?")[0];
      }
    }
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}room=${encodeURIComponent(roomId)}`;
  }

  /* ========================================================================
     2. SELF-CONTAINED ISO-18004 QR CODE GENERATOR (BYTE MODE, LEVEL M)
     ======================================================================== */

  const QRCodeEngine = (() => {
    // GF(256) tables for Reed-Solomon ECC
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i = 0; i < 8; i++) EXP_TABLE[i] = 1 << i;
    for (let i = 8; i < 256; i++) {
      EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
    }
    for (let i = 0; i < 255; i++) LOG_TABLE[EXP_TABLE[i]] = i;

    function glog(n) {
      if (n < 1) throw new Error("glog(" + n + ")");
      return LOG_TABLE[n];
    }
    function gexp(n) {
      while (n < 0) n += 255;
      while (n >= 256) n -= 255;
      return EXP_TABLE[n];
    }

    function Poly(num, shift) {
      let offset = 0;
      while (offset < num.length && num[offset] === 0) offset++;
      this.num = new Array(num.length - offset + shift);
      for (let i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
      for (let i = num.length - offset; i < this.num.length; i++) this.num[i] = 0;
    }
    Poly.prototype.get = function (i) { return this.num[i]; };
    Poly.prototype.getLength = function () { return this.num.length; };
    Poly.prototype.multiply = function (e) {
      const num = new Array(this.getLength() + e.getLength() - 1).fill(0);
      for (let i = 0; i < this.getLength(); i++) {
        for (let j = 0; j < e.getLength(); j++) {
          num[i + j] ^= gexp(glog(this.get(i)) + glog(e.get(j)));
        }
      }
      return new Poly(num, 0);
    };
    Poly.prototype.mod = function (e) {
      if (this.getLength() - e.getLength() < 0) return this;
      const ratio = glog(this.get(0)) - glog(e.get(0));
      const num = this.num.slice();
      for (let i = 0; i < e.getLength(); i++) {
        num[i] ^= gexp(glog(e.get(i)) + ratio);
      }
      return new Poly(num, 0).mod(e);
    };

    function getErrorCorrectPolynomial(ecLength) {
      let a = new Poly([1], 0);
      for (let i = 0; i < ecLength; i++) {
        a = a.multiply(new Poly([1, gexp(i)], 0));
      }
      return a;
    }

    // RS Block definitions for Error Correction Level M (Versions 1 to 10)
    // Format: [count, totalCount, dataCount, ...]
    const RS_BLOCKS_M = {
      1: [[1, 26, 16]],
      2: [[1, 44, 28]],
      3: [[1, 70, 44]],
      4: [[2, 50, 32]],
      5: [[2, 67, 43]],
      6: [[4, 43, 27]],
      7: [[4, 49, 31]],
      8: [[2, 60, 38], [2, 61, 39]],
      9: [[3, 58, 36], [2, 59, 37]],
      10: [[4, 69, 43], [1, 70, 44]]
    };

    const ALIGNMENT_POSITIONS = {
      1: [],
      2: [6, 18],
      3: [6, 22],
      4: [6, 26],
      5: [6, 30],
      6: [6, 34],
      7: [6, 22, 38],
      8: [6, 24, 42],
      9: [6, 26, 46],
      10: [6, 28, 50]
    };

    function getRSBlocks(version) {
      const spec = RS_BLOCKS_M[version];
      const list = [];
      for (const [count, total, data] of spec) {
        for (let i = 0; i < count; i++) list.push({ totalCount: total, dataCount: data });
      }
      return list;
    }

    function getBCHTypeInfo(data) {
      let d = data << 10;
      const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | 1;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= G15 << (getBCHDigit(d) - getBCHDigit(G15));
      }
      return ((data << 10) | d) ^ ((1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1));
    }

    function getBCHTypeNumber(data) {
      let d = data << 12;
      const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | 1;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= G18 << (getBCHDigit(d) - getBCHDigit(G18));
      }
      return (data << 12) | d;
    }

    function getBCHDigit(data) {
      let digit = 0;
      while (data !== 0) { digit++; data >>>= 1; }
      return digit;
    }

    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype.put = function (num, length) {
      for (let i = 0; i < length; i++) {
        this.putBit(((num >>> (length - i - 1)) & 1) === 1);
      }
    };
    BitBuffer.prototype.putBit = function (bit) {
      const bufIndex = Math.floor(this.length / 8);
      if (this.buffer.length <= bufIndex) this.buffer.push(0);
      if (bit) this.buffer[bufIndex] |= 0x80 >>> (this.length % 8);
      this.length++;
    };

    function getMaskFunction(maskPattern) {
      switch (maskPattern) {
        case 0: return (i, j) => (i + j) % 2 === 0;
        case 1: return (i) => i % 2 === 0;
        case 2: return (i, j) => j % 3 === 0;
        case 3: return (i, j) => (i + j) % 3 === 0;
        case 4: return (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
        case 5: return (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0;
        case 6: return (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0;
        case 7: return (i, j) => (((i * j) % 3) + ((i + j) % 2)) % 2 === 0;
        default: return () => false;
      }
    }

    function encodeBytes(text) {
      const bytes = new TextEncoder().encode(text);
      let version = 1;
      for (; version <= 10; version++) {
        const blocks = getRSBlocks(version);
        const capBits = blocks.reduce((acc, b) => acc + b.dataCount * 8, 0);
        const charCountBits = version < 10 ? 8 : 16;
        if (4 + charCountBits + bytes.length * 8 <= capBits) break;
      }
      if (version > 10) version = 10;

      const rsBlocks = getRSBlocks(version);
      const buffer = new BitBuffer();
      buffer.put(4, 4); // Byte mode
      buffer.put(bytes.length, version < 10 ? 8 : 16);
      for (const b of bytes) buffer.put(b, 8);

      const totalDataCount = rsBlocks.reduce((acc, b) => acc + b.dataCount, 0);
      if (buffer.length + 4 <= totalDataCount * 8) buffer.put(0, 4);
      while (buffer.length % 8 !== 0) buffer.putBit(false);
      while (buffer.buffer.length < totalDataCount) {
        buffer.put(0xec, 8);
        if (buffer.buffer.length >= totalDataCount) break;
        buffer.put(0x11, 8);
      }

      // Create data + EC codewords
      let offset = 0;
      let maxDc = 0;
      let maxEc = 0;
      const dcdata = [];
      const ecdata = [];
      for (const b of rsBlocks) {
        const dcCount = b.dataCount;
        const ecCount = b.totalCount - dcCount;
        maxDc = Math.max(maxDc, dcCount);
        maxEc = Math.max(maxEc, ecCount);
        const dc = buffer.buffer.slice(offset, offset + dcCount);
        offset += dcCount;
        dcdata.push(dc);
        const rsPoly = getErrorCorrectPolynomial(ecCount);
        const rawPoly = new Poly(dc, rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        const ec = new Array(rsPoly.getLength() - 1).fill(0);
        for (let i = 0; i < ec.length; i++) {
          const modIndex = i + modPoly.getLength() - ec.length;
          ec[i] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
        }
        ecdata.push(ec);
      }

      const data = [];
      for (let i = 0; i < maxDc; i++) {
        for (let r = 0; r < rsBlocks.length; r++) {
          if (i < dcdata[r].length) data.push(dcdata[r][i]);
        }
      }
      for (let i = 0; i < maxEc; i++) {
        for (let r = 0; r < rsBlocks.length; r++) {
          if (i < ecdata[r].length) data.push(ecdata[r][i]);
        }
      }

      const size = version * 4 + 17;
      let bestMask = 0;
      let bestScore = Infinity;
      let bestModules = null;

      for (let maskPattern = 0; maskPattern < 8; maskPattern++) {
        const modules = buildMatrix(version, size, data, maskPattern);
        const score = evaluateMask(modules, size);
        if (score < bestScore) {
          bestScore = score;
          bestMask = maskPattern;
          bestModules = modules;
        }
      }

      return { size, modules: bestModules, mask: bestMask, version };
    }

    function buildMatrix(version, size, data, maskPattern) {
      const modules = Array.from({ length: size }, () => new Array(size).fill(null));

      function setupProbe(row, col) {
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            const dark =
              (0 <= r && r <= 6 && (c === 0 || c === 6)) ||
              (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
              (2 <= r && r <= 4 && 2 <= c && c <= 4);
            modules[row + r][col + c] = dark;
          }
        }
      }

      setupProbe(0, 0);
      setupProbe(size - 7, 0);
      setupProbe(0, size - 7);

      // Alignment patterns
      const pos = ALIGNMENT_POSITIONS[version] || [];
      for (let i = 0; i < pos.length; i++) {
        for (let j = 0; j < pos.length; j++) {
          const row = pos[i];
          const col = pos[j];
          if (modules[row][col] !== null) continue;
          for (let r = -2; r <= 2; r++) {
            for (let c = -2; c <= 2; c++) {
              modules[row + r][col + c] =
                r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0);
            }
          }
        }
      }

      // Timing patterns
      for (let r = 8; r < size - 8; r++) {
        if (modules[r][6] === null) modules[r][6] = r % 2 === 0;
      }
      for (let c = 8; c < size - 8; c++) {
        if (modules[6][c] === null) modules[6][c] = c % 2 === 0;
      }

      // Format info (EC Level M = 0)
      const formatBits = getBCHTypeInfo((0 << 3) | maskPattern);
      for (let i = 0; i < 15; i++) {
        const mod = ((formatBits >> i) & 1) === 1;
        if (i < 6) modules[i][8] = mod;
        else if (i < 8) modules[i + 1][8] = mod;
        else modules[size - 15 + i][8] = mod;

        if (i < 8) modules[8][size - i - 1] = mod;
        else if (i < 9) modules[8][15 - i - 1 + 1] = mod;
        else modules[8][15 - i - 1] = mod;
      }
      modules[size - 8][8] = true;

      if (version >= 7) {
        const typeBits = getBCHTypeNumber(version);
        for (let i = 0; i < 18; i++) {
          const mod = ((typeBits >> i) & 1) === 1;
          modules[Math.floor(i / 3)][(i % 3) + size - 8 - 3] = mod;
          modules[(i % 3) + size - 8 - 3][Math.floor(i / 3)] = mod;
        }
      }

      // Place data bits
      let inc = -1;
      let row = size - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFn = getMaskFunction(maskPattern);

      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (modules[row][col - c] === null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
              }
              if (maskFn(row, col - c)) dark = !dark;
              modules[row][col - c] = dark;
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }

      return modules;
    }

    function evaluateMask(modules, size) {
      let lost = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let same = 0;
          const dark = modules[r][c];
          for (let dr = -1; dr <= 1; dr++) {
            if (r + dr < 0 || size <= r + dr) continue;
            for (let dc = -1; dc <= 1; dc++) {
              if (c + dc < 0 || size <= c + dc || (dr === 0 && dc === 0)) continue;
              if (dark === modules[r + dr][c + dc]) same++;
            }
          }
          if (same > 5) lost += 3 + same - 5;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          let cnt = 0;
          if (modules[r][c]) cnt++;
          if (modules[r + 1][c]) cnt++;
          if (modules[r][c + 1]) cnt++;
          if (modules[r + 1][c + 1]) cnt++;
          if (cnt === 0 || cnt === 4) lost += 3;
        }
      }
      let darkCount = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) if (modules[r][c]) darkCount++;
      }
      const ratio = Math.abs((100 * darkCount) / (size * size) - 50) / 5;
      lost += ratio * 10;
      return lost;
    }

    function renderToCanvas(canvas, text, quietModules = 3) {
      if (!canvas) return;
      const qr = encodeBytes(text);
      const total = qr.size + quietModules * 2;
      const pxSize = canvas.width;
      const cell = Math.floor(pxSize / total);
      const drawSize = cell * total;
      const offset = Math.floor((pxSize - drawSize) / 2);

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pxSize, pxSize);
      ctx.fillStyle = "#0f172a";
      for (let r = 0; r < qr.size; r++) {
        for (let c = 0; c < qr.size; c++) {
          if (qr.modules[r][c]) {
            ctx.fillRect(
              offset + (c + quietModules) * cell,
              offset + (r + quietModules) * cell,
              cell,
              cell
            );
          }
        }
      }
    }

    return { renderToCanvas };
  })();

  /* ========================================================================
     3. SOUND ENGINE (MP3 ASSETS + WEB AUDIO API FALLBACK)
     ======================================================================== */

  const SoundManager = (() => {
    let enabled = true;
    const files = {
      shake: "assets/sounds/shake.mp3",
      release: "assets/sounds/ball-release.mp3",
      notification: "assets/sounds/notification.mp3",
      winner: "assets/sounds/winner.mp3"
    };
    const cache = {};
    let audioCtx = null;

    function getAudioCtx() {
      if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
      }
      return audioCtx;
    }

    function playSynthFallback(key) {
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (key === "release") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.32);
        } else if (key === "notification") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1174, now + 0.1);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (key === "winner") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.12);
          osc.frequency.setValueAtTime(783.99, now + 0.24);
          osc.frequency.setValueAtTime(1046.5, now + 0.36);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
          osc.start(now);
          osc.stop(now + 0.95);
        }
      } catch (_) {
        // Ignore audio errors when user hasn't interacted yet
      }
    }

    function play(key) {
      if (!enabled) return;
      const src = files[key];
      if (!src) return;
      try {
        if (!cache[key]) {
          cache[key] = new Audio(src);
          cache[key].preload = "auto";
        }
        const audio = cache[key];
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => playSynthFallback(key));
        }
      } catch (_) {
        playSynthFallback(key);
      }
    }

    function setEnabled(val) {
      enabled = Boolean(val);
    }

    function isEnabled() {
      return enabled;
    }

    return { play, setEnabled, isEnabled };
  })();

  /* ========================================================================
     4. BINGO CARD GENERATOR & AUTHORITATIVE CLAIM VERIFIER
     ======================================================================== */

  function generateBingoCard() {
    // Returns 5x5 matrix: card[row][col]
    const columns = LETTERS.map((letter) => {
      const [min, max] = RANGES[letter];
      const pool = [];
      for (let n = min; n <= max; n++) pool.push(n);
      // Fisher-Yates shuffle
      for (let i = pool.length - 1; i > 0; i--) {
        const j = cryptoRandomInt(i + 1);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return pool.slice(0, 5);
    });

    const grid = [];
    for (let r = 0; r < 5; r++) {
      const row = [];
      for (let c = 0; c < 5; c++) {
        if (r === 2 && c === 2) {
          row.push("FREE");
        } else {
          row.push(columns[c][r]);
        }
      }
      grid.push(row);
    }
    return grid;
  }

  function cardsEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 5 || b.length !== 5) return false;
    for (let r = 0; r < 5; r++) {
      if (!Array.isArray(a[r]) || !Array.isArray(b[r]) || a[r].length !== 5 || b[r].length !== 5) {
        return false;
      }
      for (let c = 0; c < 5; c++) {
        if (String(a[r][c]) !== String(b[r][c])) return false;
      }
    }
    return true;
  }

  /**
   * Authoritative BINGO claim verification against DB state.
   * Never trusts client-submitted called numbers or altered cards.
   */
  function verifyBingoClaim(claim, playerRecord, roomData) {
    if (!roomData || roomData.status === "ENDED") {
      return { valid: false, winningPatterns: [], winningCoords: [], invalidMarkedCoords: [], reason: "Game has already ended." };
    }
    if (!playerRecord || !playerRecord.card) {
      return { valid: false, winningPatterns: [], winningCoords: [], invalidMarkedCoords: [], reason: "Player is not registered in this room." };
    }

    const authCard = playerRecord.card;
    if (!cardsEqual(claim.submittedCard, authCard)) {
      return {
        valid: false,
        winningPatterns: [],
        winningCoords: [],
        invalidMarkedCoords: [],
        reason: "Submitted card does not match the registered card in the database."
      };
    }

    if (authCard[2][2] !== "FREE") {
      return { valid: false, winningPatterns: [], winningCoords: [], invalidMarkedCoords: [], reason: "Invalid FREE space on card." };
    }

    const calledSet = new Set(toNumberArray(roomData.calledNumbers));
    const markedSet = new Set(toStringArray(claim.markedCells));

    // Ensure FREE space is marked
    if (!markedSet.has("2,2")) {
      return {
        valid: false,
        winningPatterns: [],
        winningCoords: [],
        invalidMarkedCoords: [],
        reason: "Center FREE space must be marked."
      };
    }

    // Track any marked cells that were NOT actually called by host
    const invalidMarkedCoords = [];
    for (const coord of markedSet) {
      if (coord === "2,2") continue;
      const [rStr, cStr] = coord.split(",");
      const r = Number(rStr);
      const c = Number(cStr);
      if (Number.isInteger(r) && Number.isInteger(c) && authCard[r] && authCard[r][c] !== undefined) {
        const val = Number(authCard[r][c]);
        if (!calledSet.has(val)) {
          invalidMarkedCoords.push(coord);
        }
      }
    }

    const lines = getSelectedPatterns(roomData).flatMap((p) => p.variants);

    const winningPatterns = [];
    const winningCoordSet = new Set();

    for (const line of lines) {
      let lineOk = true;
      for (const coord of line.coords) {
        if (!markedSet.has(coord)) {
          lineOk = false;
          break;
        }
        if (coord === "2,2") continue;
        const [r, c] = coord.split(",").map(Number);
        const cellVal = Number(authCard[r][c]);
        if (!calledSet.has(cellVal)) {
          lineOk = false;
          break;
        }
      }
      if (lineOk) {
        winningPatterns.push(line.name);
        line.coords.forEach((coord) => winningCoordSet.add(coord));
      }
    }

    if (winningPatterns.length > 0) {
      return {
        valid: true,
        winningPatterns,
        winningCoords: Array.from(winningCoordSet),
        invalidMarkedCoords,
        reason: `Valid BINGO verified: ${winningPatterns.join(", ")}`
      };
    }

    // Build helpful rejection reason
    let reason = "No selected winning pattern is complete with called numbers.";
    if (invalidMarkedCoords.length > 0) {
      const badNums = invalidMarkedCoords.map((coord) => {
        const [r, c] = coord.split(",").map(Number);
        return formatCallLabel(authCard[r][c]);
      });
      reason = `Marked number(s) not yet called: ${badNums.slice(0, 5).join(", ")}${badNums.length > 5 ? "..." : ""}`;
    }

    return {
      valid: false,
      winningPatterns: [],
      winningCoords: [],
      invalidMarkedCoords,
      reason
    };
  }

  /* ========================================================================
     5. REAL-TIME BACKEND ADAPTER (FIREBASE RTDB + DEMO BROADCAST FALLBACK)
     ======================================================================== */

  class RealtimeService {
    constructor() {
      this.useFirebase = Boolean(
        typeof firebase !== "undefined" &&
        typeof window.isFirebaseConfigured === "function" &&
        window.isFirebaseConfigured()
      );
      this.db = null;
      this.authUid = null;
      this.bc = null;
      this.roomListeners = new Set();
      this.connListeners = new Set();
      this.activeRoomId = null;
      this.firebaseRoomRef = null;
    }

    async init() {
      if (this.useFirebase) {
        if (!firebase.apps.length) {
          firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        this.db = firebase.database();
        const cred = await firebase.auth().signInAnonymously();
        this.authUid = cred.user.uid;

        this.db.ref(".info/connected").on("value", (snap) => {
          const isConnected = snap.val() === true;
          this.connected = isConnected;
          this.connListeners.forEach((cb) => cb(isConnected));
        });
      } else {
        // Same-browser Demo Mode via BroadcastChannel + localStorage
        this.bc = "BroadcastChannel" in window ? new BroadcastChannel("live_bingo_75_demo") : null;
        if (this.bc) {
          this.bc.onmessage = (ev) => {
            if (ev.data && ev.data.type === "ROOM_UPDATED" && ev.data.roomId === this.activeRoomId) {
              const room = this._demoReadRoom(ev.data.roomId);
              this.roomListeners.forEach((cb) => cb(room));
            }
          };
        }
        window.addEventListener("storage", (ev) => {
          if (this.activeRoomId && ev.key === this._demoKey(this.activeRoomId)) {
            const room = this._demoReadRoom(this.activeRoomId);
            this.roomListeners.forEach((cb) => cb(room));
          }
        });
        setTimeout(() => {
          this.connListeners.forEach((cb) => cb(navigator.onLine !== false));
        }, 50);
        window.addEventListener("online", () => this.connListeners.forEach((cb) => cb(true)));
        window.addEventListener("offline", () => this.connListeners.forEach((cb) => cb(false)));
      }
      return { mode: this.useFirebase ? "firebase" : "demo", authUid: this.authUid };
    }

    onConnectionChange(cb) {
      this.connListeners.add(cb);
      if (this.connected !== undefined) cb(this.connected);
    }

    _demoKey(roomId) {
      return `bingo_demo_room_${roomId}`;
    }

    _demoReadRoom(roomId) {
      try {
        const raw = localStorage.getItem(this._demoKey(roomId));
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    _demoWriteRoom(roomId, roomObj) {
      localStorage.setItem(this._demoKey(roomId), JSON.stringify(roomObj));
      if (this.bc) {
        this.bc.postMessage({ type: "ROOM_UPDATED", roomId });
      }
      this.roomListeners.forEach((cb) => cb(roomObj));
    }

    async createRoom(roomId, initialData) {
      const payload = {
        ...initialData,
        roomId,
        hostAuthUid: this.authUid || initialData.hostId
      };
      if (this.useFirebase) {
        // Use update() with only populated top-level keys that match child .write rules in database.rules.json
        const cleanPayload = {
          roomId: payload.roomId,
          hostId: payload.hostId,
          hostAuthUid: payload.hostAuthUid,
          status: payload.status || "ACTIVE",
          roundId: payload.roundId || 1,
          createdAt: payload.createdAt || Date.now(),
          settings: payload.settings || {
            pauseOnClaim: true,
            autoMarkPlayers: false
          }
        };
        try {
          await this.db.ref(`rooms/${roomId}`).update(cleanPayload);
        } catch (err) {
          if (String(err && err.message).includes("PERMISSION_DENIED")) {
            throw new Error("PERMISSION_DENIED creating room. Please publish online-bingo/database.rules.json in Firebase Console -> Realtime Database -> Rules.");
          }
          throw err;
        }
      } else {
        this._demoWriteRoom(roomId, payload);
      }
    }

    async getRoomOnce(roomId) {
      if (this.useFirebase) {
        const snap = await this.db.ref(`rooms/${roomId}`).once("value");
        return snap.val();
      }
      return this._demoReadRoom(roomId);
    }

    subscribeRoom(roomId, cb) {
      this.activeRoomId = roomId;
      this.roomListeners.add(cb);
      if (this.useFirebase) {
        if (this.firebaseRoomRef) this.firebaseRoomRef.off();
        this.firebaseRoomRef = this.db.ref(`rooms/${roomId}`);
        this.firebaseRoomRef.on("value", (snap) => {
          cb(snap.val());
        });
      } else {
        cb(this._demoReadRoom(roomId));
      }
    }

    async updateRoomFields(roomId, updates) {
      if (this.useFirebase) {
        await this.db.ref(`rooms/${roomId}`).update(updates);
      } else {
        const room = this._demoReadRoom(roomId) || {};
        for (const [path, val] of Object.entries(updates)) {
          const parts = path.split("/");
          let curr = room;
          for (let i = 0; i < parts.length - 1; i++) {
            if (!curr[parts[i]] || typeof curr[parts[i]] !== "object") curr[parts[i]] = {};
            curr = curr[parts[i]];
          }
          if (val === null) {
            delete curr[parts[parts.length - 1]];
          } else {
            curr[parts[parts.length - 1]] = val;
          }
        }
        this._demoWriteRoom(roomId, room);
      }
    }

    async registerOrUpdatePlayer(roomId, playerId, playerData, isInitialOrNewCard) {
      if (this.useFirebase) {
        const ref = this.db.ref(`rooms/${roomId}/players/${playerId}`);
        if (isInitialOrNewCard) {
          await ref.set(playerData);
        } else {
          await ref.update({
            connectionStatus: playerData.connectionStatus,
            markedCells: playerData.markedCells,
            lastSeen: Date.now()
          });
        }
        ref.onDisconnect().update({
          connectionStatus: "offline",
          lastSeen: firebase.database.ServerValue.TIMESTAMP
        });
      } else {
        const room = this._demoReadRoom(roomId);
        if (!room) return;
        room.players = room.players || {};
        room.players[playerId] = {
          ...(room.players[playerId] || {}),
          ...playerData,
          lastSeen: Date.now()
        };
        this._demoWriteRoom(roomId, room);
      }
    }

    async updatePlayerMarks(roomId, playerId, markedCells) {
      if (this.useFirebase) {
        await this.db.ref(`rooms/${roomId}/players/${playerId}/markedCells`).set(markedCells);
      } else {
        const room = this._demoReadRoom(roomId);
        if (!room || !room.players || !room.players[playerId]) return;
        room.players[playerId].markedCells = markedCells;
        this._demoWriteRoom(roomId, room);
      }
    }

    async setPlayerOffline(roomId, playerId) {
      if (this.useFirebase) {
        await this.db.ref(`rooms/${roomId}/players/${playerId}/connectionStatus`).set("offline");
      } else {
        const room = this._demoReadRoom(roomId);
        if (room && room.players && room.players[playerId]) {
          room.players[playerId].connectionStatus = "offline";
          this._demoWriteRoom(roomId, room);
        }
      }
    }

    async submitClaim(roomId, claimId, claimData) {
      if (this.useFirebase) {
        await this.db.ref(`rooms/${roomId}/claims/${claimId}`).set(claimData);
      } else {
        const room = this._demoReadRoom(roomId);
        if (!room) return;
        room.claims = room.claims || {};
        room.claims[claimId] = claimData;
        this._demoWriteRoom(roomId, room);
      }
    }
  }

  /* ========================================================================
     6. BINGO BOTTLE CANVAS PHYSICS & PARTICLE ENGINE
     ======================================================================== */

  class BottleMachine {
    constructor(canvas, arenaEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.arenaEl = arenaEl;
      this.balls = [];
      this.particles = [];
      this.shaking = false;
      this.rafId = null;
      this.initBalls(new Set());
      this.startLoop();
    }

    initBalls(calledSet) {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w / 2;
      const cy = h / 2 + 12;
      const maxR = Math.min(w, h) * 0.42;

      this.balls = [];
      for (let num = 1; num <= 75; num++) {
        if (calledSet.has(num)) continue;
        const letter = getLetterForNumber(num);
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * (maxR - 22);
        this.balls.push({
          num,
          letter,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist * 0.85,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          r: 12.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.08
        });
      }
    }

    syncRemaining(calledSet) {
      const existing = new Set(this.balls.map((b) => b.num));
      let mismatch = false;
      for (let n = 1; n <= 75; n++) {
        if (!calledSet.has(n) && !existing.has(n)) {
          mismatch = true;
          break;
        }
      }
      if (mismatch) {
        this.initBalls(calledSet);
      } else {
        this.balls = this.balls.filter((b) => !calledSet.has(b.num));
      }
    }

    setShaking(active) {
      this.shaking = active;
      if (this.arenaEl) {
        this.arenaEl.classList.toggle("shaking", active);
      }
      if (active) {
        for (const b of this.balls) {
          b.vx += (Math.random() - 0.5) * 14;
          b.vy -= Math.random() * 12 + 4;
          b.vrot = (Math.random() - 0.5) * 0.35;
        }
        this.spawnParticles(28);
      }
    }

    spawnParticles(count) {
      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 100,
          y: cy + (Math.random() - 0.5) * 100,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1.0,
          size: 2 + Math.random() * 3,
          color: Math.random() > 0.5 ? "#fde047" : "#38bdf8"
        });
      }
    }

    step() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w / 2;
      const cy = h / 2 + 8;
      const boundR = Math.min(w, h) * 0.44;

      if (this.shaking && Math.random() < 0.45) {
        this.spawnParticles(3);
      }

      for (const b of this.balls) {
        if (this.shaking) {
          // Turbulent air-blower swirl inside bottle
          const dx = b.x - cx;
          const dy = b.y - cy;
          b.vx += (-dy * 0.015) + (Math.random() - 0.5) * 3.2;
          b.vy += (dx * 0.012) - 0.42 + (Math.random() - 0.5) * 3.2;
          b.vx = Math.max(-14, Math.min(14, b.vx));
          b.vy = Math.max(-14, Math.min(14, b.vy));
        } else {
          // Gentle gravity settle at idle
          b.vy += 0.16;
          b.vx *= 0.985;
          b.vy *= 0.985;
          if (Math.random() < 0.015) {
            b.vx += (Math.random() - 0.5) * 0.5;
          }
        }

        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;

        // Circular bottle wall containment
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        const maxDist = boundR - b.r;
        if (dist > maxDist && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = cx + nx * maxDist;
          b.y = cy + ny * maxDist;
          const dot = b.vx * nx + b.vy * ny;
          if (dot > 0) {
            const restitution = this.shaking ? 0.9 : 0.45;
            b.vx -= (1 + restitution) * dot * nx;
            b.vy -= (1 + restitution) * dot * ny;
          }
        }
      }

      // Simple pairwise ball separation for realistic pile & collisions
      const n = this.balls.length;
      for (let i = 0; i < n; i++) {
        const a = this.balls[i];
        for (let j = i + 1; j < n; j++) {
          const b = this.balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minD = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD * minD && d2 > 0.001) {
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const overlap = (minD - d) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = b.vx - a.vx;
            const dvy = b.vy - a.vy;
            const vn = dvx * nx + dvy * ny;
            if (vn < 0) {
              const imp = vn * 0.72;
              a.vx += imp * nx;
              a.vy += imp * ny;
              b.vx -= imp * nx;
              b.vy -= imp * ny;
            }
          }
        }
      }

      // Update particles
      this.particles = this.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        return p.life > 0;
      });
    }

    draw() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw balls
      for (const b of this.balls) {
        const theme = BALL_COLORS[b.letter] || BALL_COLORS.B;
        ctx.save();
        ctx.translate(b.x, b.y);

        // 3D sphere gradient
        const grad = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.35, b.r * 0.15, 0, 0, b.r);
        grad.addColorStop(0, theme.light);
        grad.addColorStop(0.55, theme.main);
        grad.addColorStop(1, theme.dark);

        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.stroke();

        // White center badge
        ctx.rotate(b.rot);
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.58, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fill();

        ctx.fillStyle = "#0f172a";
        ctx.font = "800 9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(b.num), 0, 0.5);
        ctx.restore();
      }

      // Draw sparkle particles
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    startLoop() {
      const tick = () => {
        this.step();
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  /* ========================================================================
     7. CONFETTI CELEBRATION ENGINE
     ======================================================================== */

  const ConfettiEngine = (() => {
    let rafId = null;
    let pieces = [];

    function start(canvas) {
      if (!canvas) return;
      stop();
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const colors = ["#fbbf24", "#38bdf8", "#22c55e", "#ef4444", "#a855f7", "#ffffff"];
      pieces = Array.from({ length: 130 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 3,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        color: colors[Math.floor(Math.random() * colors.length)]
      }));

      const ctx = canvas.getContext("2d");
      const loop = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of pieces) {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > canvas.height + 20) {
            p.y = -15;
            p.x = Math.random() * canvas.width;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    return { start, stop };
  })();

  /* ========================================================================
     8. HOST CONTROLLER
     ======================================================================== */

  class HostController {
    constructor(rt) {
      this.rt = rt;
      this.roomId = generateRoomId();
      this.hostId = rt.authUid || generateUid("host");
      this.roomData = null;
      this.isDrawing = false;
      this.autoCallTimer = null;
      this.autoCallSeconds = 5;
      this.autoCallActive = false;
      this.bottle = null;
      this.lastAnnouncedClaimId = null;
      this.lastWinnerShownKey = null;
      this.activeModalClaimId = null;
      this.customBaseUrl = "";
      this.pauseOnClaim = window.BINGO_APP_CONFIG ? window.BINGO_APP_CONFIG.pauseOnClaimDefault : true;
      this.autoMarkPlayers = window.BINGO_APP_CONFIG ? window.BINGO_APP_CONFIG.autoMarkPlayerDefault : false;
    }

    async start() {
      $("host-view").classList.remove("hidden");
      if (window.BINGO_APP_CONFIG && window.BINGO_APP_CONFIG.eventTitle) {
        $("host-event-title").textContent = window.BINGO_APP_CONFIG.eventTitle;
      }
      if (!this.rt.useFirebase) {
        $("host-demo-badge").classList.remove("hidden");
        const qrDesc = document.querySelector(".qr-desc");
        if (qrDesc) {
          qrDesc.textContent = "Demo Mode (same browser only). Configure firebase-config.js so phones can scan & join.";
          qrDesc.style.color = "#fbbf24";
        }
      }

      this.build75NumberBoard();
      this.bottle = new BottleMachine($("bottle-canvas"), $("bingo-bottle-wrapper"));
      this.bindEvents();

      $("opt-pause-on-claim").checked = this.pauseOnClaim;
      $("opt-auto-mark-players").checked = this.autoMarkPlayers;

      const initialSession = {
        roomId: this.roomId,
        hostId: this.hostId,
        hostAuthUid: this.hostId,
        status: "ACTIVE",
        roundId: 1,
        createdAt: Date.now(),
        calledNumbers: [],
        currentNumber: null,
        previousNumber: null,
        settings: {
          pauseOnClaim: this.pauseOnClaim,
          autoMarkPlayers: this.autoMarkPlayers,
          patterns: DEFAULT_PATTERNS
        },
        players: {},
        claims: {},
        winner: null
      };

      await this.rt.createRoom(this.roomId, initialSession);
      $("host-room-id").textContent = this.roomId;
      $("qr-room-label").textContent = this.roomId;
      this.renderQRCode();

      this.rt.onConnectionChange((connected) => {
        const pill = $("host-conn-pill");
        pill.classList.toggle("connected", connected);
        pill.classList.toggle("disconnected", !connected);
        $("host-conn-text").textContent = connected ? "CONNECTED" : "DISCONNECTED";
      });

      this.rt.subscribeRoom(this.roomId, (room) => {
        if (!room) return;
        this.roomData = room;
        this.renderRoomState(room);
      });
    }

    build75NumberBoard() {
      const container = $("host-board-grid");
      container.innerHTML = "";
      LETTERS.forEach((letter) => {
        const col = document.createElement("div");
        col.className = "board-column";

        const hdr = document.createElement("div");
        hdr.className = `board-col-header col-${letter}`;
        hdr.textContent = letter;
        col.appendChild(hdr);

        const [start, end] = RANGES[letter];
        for (let num = start; num <= end; num++) {
          const cell = document.createElement("div");
          cell.className = `board-cell col-${letter}`;
          cell.id = `board-cell-${num}`;
          cell.textContent = String(num);
          col.appendChild(cell);
        }
        container.appendChild(col);
      });
    }

    renderQRCode() {
      const joinUrl = buildJoinUrl(this.roomId, this.customBaseUrl);
      QRCodeEngine.renderToCanvas($("qr-canvas"), joinUrl, 3);
    }

    bindEvents() {
      $("btn-generate").addEventListener("click", () => this.drawNextNumber());

      $("btn-autocall").addEventListener("click", () => this.startAutoCall());
      $("btn-stop-autocall").addEventListener("click", () => this.stopAutoCall());

      document.querySelectorAll(".btn-interval").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".btn-interval").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.autoCallSeconds = Number(btn.dataset.sec) || 5;
          if (this.autoCallActive) {
            this.stopAutoCall();
            this.startAutoCall();
          }
        });
      });

      $("btn-pause").addEventListener("click", () => this.togglePause());
      $("btn-reset").addEventListener("click", () => {
        this.openConfirmModal(
          "Reset Game?",
          "This clears all 75 called numbers, resets claims, and notifies all connected players of a fresh round.",
          () => this.resetGame()
        );
      });

      $("btn-end-game").addEventListener("click", () => {
        this.openConfirmModal(
          "End Bingo Session?",
          "Ending the session permanently stops number generation and locks player cards.",
          () => this.endGame()
        );
      });

      $("btn-host-sound").addEventListener("click", () => {
        const next = !SoundManager.isEnabled();
        SoundManager.setEnabled(next);
        $("host-sound-label").textContent = next ? "SOUND ON" : "SOUND OFF";
        $("btn-host-sound").setAttribute("aria-pressed", String(next));
      });

      $("btn-fullscreen").addEventListener("click", () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => showToast("Fullscreen blocked by browser"));
        } else {
          document.exitFullscreen?.();
        }
      });
      document.addEventListener("fullscreenchange", () => {
        $("fullscreen-label").textContent = document.fullscreenElement ? "EXIT FULL" : "FULLSCREEN";
      });

      // Winning pattern picker
      $("btn-host-patterns").addEventListener("click", () => this.openPatternModal());
      $("btn-close-patterns").addEventListener("click", () => $("pattern-modal").classList.add("hidden"));
      $("btn-save-patterns").addEventListener("click", () => this.savePatterns());
      $("pattern-list").addEventListener("change", () => this.updatePatternSaveState());
      // Generator full screen. The whole page goes full screen and CSS enlarges this panel,
      // so claim, confirm and winner pop-ups can still appear on top of it.
      const genPanel = document.querySelector(".panel-machine");
      const genButton = $("btn-gen-full");
      let enteredFullscreen = false;
      const setGenFull = (on) => {
        genPanel.classList.toggle("gen-full", on);
        genButton.textContent = on ? "✕ EXIT FULL SCREEN" : "⛶ FULL SCREEN";
        genButton.setAttribute("aria-pressed", String(on));
      };
      genButton.addEventListener("click", () => {
        const on = !genPanel.classList.contains("gen-full");
        setGenFull(on);
        if (on && !document.fullscreenElement) {
          enteredFullscreen = true;
          document.documentElement.requestFullscreen?.().catch(() => { });
        } else if (!on && enteredFullscreen && document.fullscreenElement) {
          document.exitFullscreen();
        }
      });
      // Esc leaves browser full screen, so shrink the panel too.
      document.addEventListener("fullscreenchange", () => {
        if (!document.fullscreenElement) {
          enteredFullscreen = false;
          setGenFull(false);
        }
      });

      // Prize for this round, shown on every player's card
      $("prize-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const prize = $("prize-input").value.trim().slice(0, 60);
        try {
          await this.rt.updateRoomFields(this.roomId, { "settings/prize": prize || null });
        } catch (err) {
          console.error("Saving prize failed:", err);
          showToast("Could not save the prize. Check your database rules.");
          return;
        }
        showToast(prize ? "Prize set for this round." : "Prize cleared.");
      });
      // Settings popover
      $("btn-host-settings").addEventListener("click", () => {
        $("host-settings-panel").classList.toggle("hidden");
      });
      $("btn-close-settings").addEventListener("click", () => {
        $("host-settings-panel").classList.add("hidden");
      });
      $("opt-pause-on-claim").addEventListener("change", (e) => {
        this.pauseOnClaim = e.target.checked;
        this.rt.updateRoomFields(this.roomId, { "settings/pauseOnClaim": this.pauseOnClaim });
      });
      $("opt-auto-mark-players").addEventListener("change", (e) => {
        this.autoMarkPlayers = e.target.checked;
        this.rt.updateRoomFields(this.roomId, { "settings/autoMarkPlayers": this.autoMarkPlayers });
      });
      $("btn-save-base-url").addEventListener("click", () => {
        this.customBaseUrl = $("opt-base-url").value.trim();
        this.renderQRCode();
        showToast("QR Join URL updated!");
      });

      // QR Actions
      $("btn-copy-link").addEventListener("click", async () => {
        const url = buildJoinUrl(this.roomId, this.customBaseUrl);
        try {
          await navigator.clipboard.writeText(url);
          showToast("Join link copied to clipboard!");
        } catch (_) {
          window.prompt("Copy this player join URL:", url);
        }
      });

      $("btn-download-qr").addEventListener("click", () => {
        const joinUrl = buildJoinUrl(this.roomId, this.customBaseUrl);
        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = 440;
        exportCanvas.height = 510;
        const ctx = exportCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 440, 510);

        const qrTemp = document.createElement("canvas");
        qrTemp.width = 380;
        qrTemp.height = 380;
        QRCodeEngine.renderToCanvas(qrTemp, joinUrl, 3);
        ctx.drawImage(qrTemp, 30, 24);

        ctx.fillStyle = "#0f172a";
        ctx.font = "900 24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SCAN TO JOIN BINGO", 220, 438);
        ctx.font = "700 20px monospace";
        ctx.fillStyle = "#2563eb";
        ctx.fillText(`ROOM: ${this.roomId}`, 220, 474);

        const link = document.createElement("a");
        link.download = `bingo-qr-${this.roomId}.png`;
        link.href = exportCanvas.toDataURL("image/png");
        link.click();
      });

      // Large QR for players
      $("btn-show-qr").addEventListener("click", () => {
        $("qr-big-room").textContent = this.roomId;
        QRCodeEngine.renderToCanvas($("qr-big-canvas"), buildJoinUrl(this.roomId, this.customBaseUrl), 3);
        $("qr-modal").classList.remove("hidden");
      });
      $("btn-close-qr").addEventListener("click", () => $("qr-modal").classList.add("hidden"));
      $("qr-modal").addEventListener("click", (e) => {
        if (e.target === $("qr-modal")) $("qr-modal").classList.add("hidden");
      });

      // Claim Banner & Modal
      $("btn-banner-inspect").addEventListener("click", () => {
        if (this.lastAnnouncedClaimId) {
          this.openClaimModal(this.lastAnnouncedClaimId);
        }
      });
      $("btn-close-claim-modal").addEventListener("click", () => {
        $("claim-modal").classList.add("hidden");
      });
      $("btn-approve-claim").addEventListener("click", () => this.approveActiveClaim());
      $("btn-reject-claim").addEventListener("click", () => this.rejectActiveClaim());
      $("btn-close-inspect").addEventListener("click", () => {
        $("player-inspect-modal").classList.add("hidden");
      });
      $("btn-dismiss-winner").addEventListener("click", () => {
        $("winner-overlay").classList.add("hidden");
        ConfettiEngine.stop();
      });
    }

    patternsLocked() {
      const room = this.roomData;
      return !room || room.status === "ENDED" || this.isDrawing || toNumberArray(room.calledNumbers).length > 0;
    }

    openPatternModal() {
      const selected = new Set(getSelectedPatterns(this.roomData).map((p) => p.id));
      const locked = this.patternsLocked();
      $("pattern-list").innerHTML = PATTERNS.map(
        (p) => `<label class="pattern-option">
          <input type="checkbox" value="${p.id}" ${selected.has(p.id) ? "checked" : ""} ${locked ? "disabled" : ""} />
          ${patternThumb(p)}<span>${p.label}</span>
        </label>`
      ).join("");
      $("pattern-hint").textContent = locked
        ? "Patterns are locked while a game is in progress. Reset the game to change them."
        : "Pick one or more. Completing any selected pattern wins.";
      this.updatePatternSaveState();
      $("pattern-modal").classList.remove("hidden");
    }

    updatePatternSaveState() {
      $("btn-save-patterns").disabled = this.patternsLocked() || !$("pattern-list").querySelector("input:checked");
    }

    async savePatterns() {
      const ids = Array.from($("pattern-list").querySelectorAll("input:checked"), (el) => el.value);
      if (this.patternsLocked() || !ids.length) return;
      try {
        await this.rt.updateRoomFields(this.roomId, { "settings/patterns": ids });
      } catch (err) {
        console.error("Saving patterns failed:", err);
        showToast("Could not save patterns. Check your database rules.");
        return;
      }
      $("pattern-modal").classList.add("hidden");
      showToast(`${ids.length} winning pattern${ids.length > 1 ? "s" : ""} set.`);
    }

    openConfirmModal(title, message, onConfirm) {
      $("confirm-title").textContent = title;
      $("confirm-message").textContent = message;
      $("confirm-modal").classList.remove("hidden");

      const okBtn = $("btn-confirm-ok");
      const cancelBtn = $("btn-confirm-cancel");

      const cleanup = () => {
        $("confirm-modal").classList.add("hidden");
        okBtn.onclick = null;
        cancelBtn.onclick = null;
      };
      okBtn.onclick = () => {
        cleanup();
        onConfirm();
      };
      cancelBtn.onclick = cleanup;
    }

    async drawNextNumber() {
      if (this.isDrawing || !this.roomData) return;
      if (this.roomData.status !== "ACTIVE") {
        showToast(this.roomData.status === "PAUSED" ? "Game is paused. Resume to call numbers." : "Game has ended.");
        return;
      }

      const called = toNumberArray(this.roomData.calledNumbers);
      const calledSet = new Set(called.map(Number));
      const remaining = [];
      for (let n = 1; n <= 75; n++) {
        if (!calledSet.has(n)) remaining.push(n);
      }

      if (remaining.length === 0) {
        this.stopAutoCall();
        showToast("All 75 numbers have been called!");
        return;
      }

      // Lock generation during bottle animation
      this.isDrawing = true;
      $("btn-generate").disabled = true;
      this.bottle.setShaking(true);
      SoundManager.play("shake");

      const chosen = remaining[cryptoRandomInt(remaining.length)];
      const chosenLetter = getLetterForNumber(chosen);

      // Shuffle inside transparent bottle
      await new Promise((r) => setTimeout(r, 1400));

      this.bottle.setShaking(false);

      // Launch flying ball out of the bottle
      const flightBall = $("released-ball-flight");
      flightBall.className = `released-ball-flight letter-${chosenLetter}`;
      $("flight-ball-letter").textContent = chosenLetter;
      $("flight-ball-num").textContent = String(chosen);
      flightBall.classList.remove("hidden");
      void flightBall.offsetWidth;
      flightBall.classList.add("animate-launch");
      SoundManager.play("release");

      await new Promise((r) => setTimeout(r, 520));
      flightBall.classList.add("hidden");
      flightBall.classList.remove("animate-launch");

      const prevNum = this.roomData.currentNumber || null;
      called.push(chosen);

      await this.rt.updateRoomFields(this.roomId, {
        calledNumbers: called,
        currentNumber: chosen,
        previousNumber: prevNum
      });

      const badge = $("host-current-ball");
      badge.classList.remove("pop-reveal");
      void badge.offsetWidth;
      badge.classList.add("pop-reveal");

      this.isDrawing = false;
      this.updateControlLockState();

      if (called.length >= 75) {
        this.stopAutoCall();
        showToast("All 75 numbers have been called!");
      }
    }

    startAutoCall() {
      if (!this.roomData || this.roomData.status !== "ACTIVE") {
        showToast("Cannot start Auto Call unless game is ACTIVE.");
        return;
      }
      this.autoCallActive = true;
      $("btn-autocall").classList.add("hidden");
      $("btn-stop-autocall").classList.remove("hidden");

      const scheduleNext = () => {
        if (!this.autoCallActive) return;
        this.autoCallTimer = setTimeout(async () => {
          if (!this.autoCallActive) return;
          if (this.roomData && this.roomData.status === "ACTIVE" && !this.isDrawing) {
            await this.drawNextNumber();
          }
          scheduleNext();
        }, this.autoCallSeconds * 1000);
      };

      // Trigger first draw quickly if not currently drawing
      if (!this.isDrawing) {
        this.drawNextNumber().then(scheduleNext);
      } else {
        scheduleNext();
      }
    }

    stopAutoCall() {
      this.autoCallActive = false;
      clearTimeout(this.autoCallTimer);
      this.autoCallTimer = null;
      $("btn-autocall").classList.remove("hidden");
      $("btn-stop-autocall").classList.add("hidden");
    }

    async togglePause() {
      if (!this.roomData || this.roomData.status === "ENDED") return;
      const nextStatus = this.roomData.status === "PAUSED" ? "ACTIVE" : "PAUSED";
      if (nextStatus === "PAUSED") {
        this.stopAutoCall();
      }
      await this.rt.updateRoomFields(this.roomId, { status: nextStatus });
      showToast(nextStatus === "PAUSED" ? "Game Paused" : "Game Resumed");
    }

    async resetGame() {
      this.stopAutoCall();
      this.isDrawing = false;
      this.lastAnnouncedClaimId = null;
      this.lastWinnerShownKey = null;
      $("host-claim-banner").classList.add("hidden");
      $("claim-modal").classList.add("hidden");
      $("winner-overlay").classList.add("hidden");
      ConfettiEngine.stop();

      const nextRound = ((this.roomData && this.roomData.roundId) || 1) + 1;
      // Clear players' marks for the new round cleanly while keeping connected players
      const updates = {
        status: "ACTIVE",
        roundId: nextRound,
        calledNumbers: [],
        currentNumber: null,
        previousNumber: null,
        winner: null,
        lastEvent: { type: "RESET", roundId: nextRound, at: Date.now() }
      };

      if (this.roomData && this.roomData.claims) {
        for (const cid of Object.keys(this.roomData.claims)) {
          updates[`claims/${cid}`] = null;
        }
      }

      if (this.roomData && this.roomData.players) {
        for (const pid of Object.keys(this.roomData.players)) {
          updates[`players/${pid}/markedCells`] = ["2,2"];
        }
      }

      await this.rt.updateRoomFields(this.roomId, updates);
      this.bottle.initBalls(new Set());
      showToast("Game reset! All players notified.");
    }

    async endGame() {
      this.stopAutoCall();
      await this.rt.updateRoomFields(this.roomId, {
        status: "ENDED",
        lastEvent: { type: "ENDED", at: Date.now() }
      });
      showToast("Bingo session ended.");
    }

    updateControlLockState() {
      const status = this.roomData ? this.roomData.status : "ACTIVE";
      const calledCount = this.roomData && this.roomData.calledNumbers ? this.roomData.calledNumbers.length : 0;
      const ended = status === "ENDED";
      const paused = status === "PAUSED";

      $("btn-generate").disabled = this.isDrawing || ended || paused || calledCount >= 75;
      $("btn-autocall").disabled = ended || paused || calledCount >= 75;
      $("btn-pause").disabled = ended;
      $("btn-pause").textContent = paused ? "▶ RESUME" : "⏸ PAUSE";
      $("btn-end-game").disabled = ended;
    }

    renderRoomState(room) {
      const called = toNumberArray(room.calledNumbers);
      const calledSet = new Set(called);
      const current = room.currentNumber ? Number(room.currentNumber) : null;
      const previous = room.previousNumber ? Number(room.previousNumber) : null;

      // Sync bottle balls
      if (!this.isDrawing) {
        this.bottle.syncRemaining(calledSet);
      }

      // Status Pill
      const sPill = $("host-session-pill");
      sPill.className = `pill pill-session-status status-${(room.status || "ACTIVE").toLowerCase()}`;
      $("host-session-status-text").textContent = room.status || "ACTIVE";

      const patterns = getSelectedPatterns(room);
      $("host-pattern-count").textContent = String(patterns.length);
      $("host-pattern-summary").textContent = `WIN WITH: ${patterns.map((p) => p.label).join(" • ")}`;
      $("host-pattern-summary").title = $("host-pattern-summary").textContent;

      // Don't overwrite what the host is typing.
      if (document.activeElement !== $("prize-input")) {
        $("prize-input").value = (room.settings && room.settings.prize) || "";
      }

      // Current Number Badge
      const cBadge = $("host-current-ball");
      const letter = current ? getLetterForNumber(current) : "none";
      cBadge.className = `current-ball-badge letter-${letter}`;
      $("host-current-letter").textContent = current ? letter : "--";
      $("host-current-number").textContent = current ? String(current) : "--";

      $("host-previous-ball").textContent = previous ? formatCallLabel(previous) : "--";
      $("host-remaining-count").textContent = String(75 - called.length);

      // Progress
      $("host-progress-text").textContent = `${called.length} / 75 CALLED`;
      $("host-progress-fill").style.width = `${Math.round((called.length / 75) * 100)}%`;

      // Last 5 history
      const last5El = $("host-last-five");
      const recent = called.slice(-5).reverse();
      if (recent.length === 0) {
        last5El.innerHTML = `<span class="history-empty">Waiting for first draw</span>`;
      } else {
        last5El.innerHTML = recent
          .map((n) => {
            const l = getLetterForNumber(n);
            return `<span class="hist-pill col-${l}">${l}-${n}</span>`;
          })
          .join("");
      }

      // Update 75-number Board
      for (let n = 1; n <= 75; n++) {
        const cell = $(`board-cell-${n}`);
        if (!cell) continue;
        cell.classList.toggle("called", calledSet.has(n));
        cell.classList.toggle("latest", n === current);
      }

      // Players Monitoring
      const playersObj = room.players || {};
      const playerList = Object.values(playersObj);
      const onlineCount = playerList.filter((p) => p.connectionStatus === "online").length;

      $("kpi-joined").textContent = String(playerList.length);
      $("kpi-connected").textContent = String(onlineCount);
      $("host-online-badge").textContent = `${onlineCount} ONLINE`;

      renderRanking($("host-players-list"), computeRanking(room), {
        emptyText: "Waiting for players to scan QR code...",
        onCard: (p) => this.openPlayerInspect(p, calledSet)
      });

      // Claims Monitoring & Auto-Verification
      const claimsObj = room.claims || {};
      const claimsList = Object.entries(claimsObj)
        .map(([id, c]) => ({ claimId: id, ...c }))
        .sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0));

      const pendingClaims = claimsList.filter((c) => c.status === "pending");
      $("kpi-claims-total").textContent = String(claimsList.length);
      $("kpi-claims-pending").textContent = String(pendingClaims.length);

      const claimsContainer = $("host-claims-list");
      if (claimsList.length === 0) {
        claimsContainer.innerHTML = `<div class="empty-list-msg">No BINGO claims submitted yet.</div>`;
        $("host-claim-banner").classList.add("hidden");
      } else {
        claimsContainer.innerHTML = "";
        claimsList.forEach((c) => {
          const pRec = playersObj[c.playerId];
          const verification = verifyBingoClaim(c, pRec, room);
          const item = document.createElement("div");
          item.className = `claim-item-card ${c.status}`;
          const statusLabel =
            c.status === "pending"
              ? verification.valid
                ? "VALID PATTERN — REVIEW"
                : "INVALID — REVIEW"
              : c.status.toUpperCase();
          item.innerHTML = `
            <div class="claim-item-info">
              <strong>🏆 ${this.escapeHtml((pRec && pRec.playerName) || c.playerName || c.playerId)}</strong>
              <span>${statusLabel} • ${formatTime(c.submittedAt)}</span>
            </div>
            <button type="button" class="btn-sm ${c.status === "pending" ? "btn-gold" : "btn-secondary"}">
              ${c.status === "pending" ? "VERIFY" : "VIEW"}
            </button>
          `;
          item.querySelector("button").addEventListener("click", () => this.openClaimModal(c.claimId));
          claimsContainer.appendChild(item);
        });

        // Show animated banner for newest pending claim
        if (pendingClaims.length > 0) {
          const newest = pendingClaims[0];
          const pRec = playersObj[newest.playerId];
          const verification = verifyBingoClaim(newest, pRec, room);
          $("banner-claim-player").textContent = (pRec && pRec.playerName) || newest.playerName || newest.playerId;
          $("banner-claim-status").textContent = verification.valid
            ? `VALID (${verification.winningPatterns[0]})`
            : "INVALID CLAIM DETECTED";
          $("host-claim-banner").classList.remove("hidden");

          if (this.lastAnnouncedClaimId !== newest.claimId) {
            this.lastAnnouncedClaimId = newest.claimId;
            SoundManager.play("notification");
            if (this.pauseOnClaim && this.autoCallActive) {
              this.stopAutoCall();
              showToast("Auto Call paused for BINGO claim verification.");
            }
          }
        } else {
          $("host-claim-banner").classList.add("hidden");
        }
      }

      // Winner Overlay Sync
      if (room.winner && room.winner.confirmedAt) {
        const winKey = `${room.roundId}_${room.winner.confirmedAt}`;
        if (this.lastWinnerShownKey !== winKey) {
          this.lastWinnerShownKey = winKey;
          this.showWinnerOverlay(room.winner);
        }
      }

      this.updateControlLockState();
    }

    openClaimModal(claimId) {
      if (!this.roomData || !this.roomData.claims || !this.roomData.claims[claimId]) return;
      this.activeModalClaimId = claimId;
      const claim = { claimId, ...this.roomData.claims[claimId] };
      const playerRec = (this.roomData.players && this.roomData.players[claim.playerId]) || null;
      const check = verifyBingoClaim(claim, playerRec, this.roomData);

      $("modal-claim-player").textContent =
        (playerRec && playerRec.playerName) || claim.playerName || claim.playerId;
      $("modal-claim-time").textContent = formatTime(claim.submittedAt);

      const verdictEl = $("modal-claim-verdict");
      verdictEl.className = `claim-verdict-box ${check.valid ? "valid" : "invalid"}`;
      verdictEl.textContent = check.valid
        ? `✓ VERIFIED VALID BINGO! Pattern(s): ${check.winningPatterns.join(", ")}`
        : `✕ INVALID CLAIM: ${check.reason}`;

      // Render authoritative card (fallback to submittedCard only for visual display if missing)
      const displayCard = (playerRec && playerRec.card) || claim.submittedCard;
      const markedSet = new Set(toStringArray(claim.markedCells));
      const calledSet = new Set(toNumberArray(this.roomData.calledNumbers));
      const winSet = new Set(check.winningCoords);
      const fraudSet = new Set(check.invalidMarkedCoords);

      const grid = $("modal-claim-grid");
      grid.innerHTML = "";
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const coord = `${r},${c}`;
          const val = displayCard[r][c];
          const div = document.createElement("div");
          div.className = "preview-cell";
          div.textContent = val === "FREE" ? "★" : String(val);

          if (val === "FREE" || calledSet.has(Number(val))) div.classList.add("called");
          if (markedSet.has(coord)) div.classList.add("marked");
          if (fraudSet.has(coord)) div.classList.add("fraud-cell");
          if (winSet.has(coord)) div.classList.add("win-cell");
          grid.appendChild(div);
        }
      }

      const isPending = claim.status === "pending";
      $("btn-approve-claim").disabled = !isPending || !check.valid;
      $("btn-reject-claim").disabled = !isPending;
      $("claim-modal").classList.remove("hidden");
    }

    async approveActiveClaim() {
      const claimId = this.activeModalClaimId;
      if (!claimId || !this.roomData || !this.roomData.claims[claimId]) return;
      const claim = this.roomData.claims[claimId];
      const playerRec = (this.roomData.players && this.roomData.players[claim.playerId]) || null;
      const check = verifyBingoClaim(claim, playerRec, this.roomData);

      if (!check.valid) {
        showToast(`Cannot approve invalid claim: ${check.reason}`);
        return;
      }

      this.stopAutoCall();
      const winnerObj = {
        playerId: claim.playerId,
        playerName: (playerRec && playerRec.playerName) || claim.playerName || claim.playerId,
        winningPattern: check.winningPatterns.join(", "),
        winningCoords: check.winningCoords,
        card: playerRec.card,
        confirmedAt: Date.now()
      };

      await this.rt.updateRoomFields(this.roomId, {
        [`claims/${claimId}/status`]: "approved",
        [`claims/${claimId}/reason`]: check.reason,
        winner: winnerObj
      });

      $("claim-modal").classList.add("hidden");
      $("host-claim-banner").classList.add("hidden");
    }

    async rejectActiveClaim() {
      const claimId = this.activeModalClaimId;
      if (!claimId || !this.roomData || !this.roomData.claims[claimId]) return;
      const claim = this.roomData.claims[claimId];
      const playerRec = (this.roomData.players && this.roomData.players[claim.playerId]) || null;
      const check = verifyBingoClaim(claim, playerRec, this.roomData);

      const reason = check.valid ? "Rejected by host." : check.reason;
      await this.rt.updateRoomFields(this.roomId, {
        [`claims/${claimId}/status`]: "rejected",
        [`claims/${claimId}/reason`]: reason
      });

      $("claim-modal").classList.add("hidden");
      $("host-claim-banner").classList.add("hidden");
      showToast(`Claim rejected: ${reason}`);
    }

    openPlayerInspect(player, calledSet) {
      $("inspect-player-info").textContent = `${player.playerName || player.playerId} (${player.connectionStatus})`;
      const markedSet = new Set(player.markedCells || ["2,2"]);
      const grid = $("inspect-card-grid");
      grid.innerHTML = "";
      if (Array.isArray(player.card)) {
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            const val = player.card[r][c];
            const div = document.createElement("div");
            div.className = "preview-cell";
            div.textContent = val === "FREE" ? "★" : String(val);
            if (val === "FREE" || calledSet.has(Number(val))) div.classList.add("called");
            if (markedSet.has(`${r},${c}`)) div.classList.add("marked");
            grid.appendChild(div);
          }
        }
      }
      $("player-inspect-modal").classList.remove("hidden");
    }

    showWinnerOverlay(winner) {
      $("winner-heading").textContent = winner.playerName || winner.playerId;
      $("winner-pattern-badge").textContent = winner.winningPattern || "BINGO!";
      const grid = $("winner-mini-grid");
      grid.innerHTML = "";
      const winSet = new Set(winner.winningCoords || []);
      if (Array.isArray(winner.card)) {
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            const val = winner.card[r][c];
            const div = document.createElement("div");
            div.className = "preview-cell";
            div.textContent = val === "FREE" ? "★" : String(val);
            if (winSet.has(`${r},${c}`)) div.classList.add("win-cell");
            grid.appendChild(div);
          }
        }
      }
      $("winner-overlay").classList.remove("hidden");
      SoundManager.play("winner");
      ConfettiEngine.start($("confetti-canvas"));
    }

    escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[ch]));
    }
  }

  /* ========================================================================
     9. PLAYER CONTROLLER
     ======================================================================== */

  class PlayerController {
    constructor(rt, roomId) {
      this.rt = rt;
      this.roomId = roomId;
      this.playerSlot = getPlayerSlotParam();
      this.storageKey = `bingo_player_state_${roomId}${this.playerSlot ? "_" + this.playerSlot : ""}`;
      this.playerId = this.playerSlot ? null : (rt.authUid || null);
      this.playerName = null;
      this.card = null;
      this.markedCells = new Set(["2,2"]);
      this.roundId = 1;
      this.roomData = null;
      this.activeClaimId = null;
      this.lastSeenCurrentNumber = null;
      this.lastWinnerShownKey = null;
      this.lastHandledClaimOutcome = null;
      this.isRegistered = false;
    }

    loadSavedState() {
      try {
        const raw = localStorage.getItem(this.storageKey);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    saveState() {
      const payload = {
        playerId: this.playerId,
        playerName: this.playerName,
        roomId: this.roomId,
        roundId: this.roundId,
        card: this.card,
        markedCells: Array.from(this.markedCells),
        activeClaimId: this.activeClaimId
      };
      localStorage.setItem(this.storageKey, JSON.stringify(payload));
    }

    async start() {
      $("player-view").classList.remove("hidden");
      if (window.BINGO_APP_CONFIG && window.BINGO_APP_CONFIG.eventTitle) {
        $("player-event-title").textContent = window.BINGO_APP_CONFIG.eventTitle;
      }
      $("player-room-id").textContent = this.roomId;

      this.bindEvents();

      this.rt.onConnectionChange((connected) => {
        const pill = $("player-conn-pill");
        pill.classList.toggle("connected", connected);
        pill.classList.toggle("disconnected", !connected);
        $("player-conn-text").textContent = connected ? "CONNECTED" : "OFFLINE";
        $("player-reconnect-banner").classList.toggle("hidden", connected);

        if (connected && this.isRegistered) {
          this.rt.registerOrUpdatePlayer(
            this.roomId,
            this.playerId,
            {
              playerId: this.playerId,
              playerName: this.playerName,
              card: this.card,
              markedCells: Array.from(this.markedCells),
              connectionStatus: "online"
            },
            false
          );
        }
      });

      const room = await this.rt.getRoomOnce(this.roomId);
      if (!room) {
        if (!this.rt.useFirebase) {
          this.showStateScreen(
            "⚠️",
            "DEMO MODE — ROOM NOT FOUND",
            "Firebase is not configured yet (online-bingo/firebase-config.js still has placeholder keys). Demo Mode only works between tabs in the same browser—configure Firebase for cross-device QR scanning."
          );
        } else {
          this.showStateScreen("🔍", "ROOM NOT FOUND", "ROOM NOT FOUND. PLEASE SCAN THE CORRECT QR CODE.");
        }
        return;
      }
      if (room.status === "ENDED") {
        this.showStateScreen("🏁", "GAME ENDED", "THIS BINGO GAME HAS ALREADY ENDED.");
        return;
      }

      if (!(await this.initializePlayerIdentityAndCard(room))) return;

      this.rt.subscribeRoom(this.roomId, (updatedRoom) => {
        if (!updatedRoom) {
          this.showStateScreen("🔍", "ROOM NOT FOUND", "ROOM NOT FOUND. PLEASE SCAN THE CORRECT QR CODE.");
          return;
        }
        this.roomData = updatedRoom;
        this.onRoomUpdate(updatedRoom);
      });

      window.addEventListener("beforeunload", () => {
        if (this.isRegistered) {
          this.rt.setPlayerOffline(this.roomId, this.playerId);
        }
      });
    }

    /** Blocks until the player submits a name not already used in this room. */
    askPlayerName() {
      $("app-splash").classList.add("hidden");
      document.body.classList.remove("app-loading");
      $("player-active-shell").inert = true;
      $("name-modal").classList.remove("hidden");
      const form = $("name-form");
      const input = $("name-input");
      input.maxLength = NAME_MAX;
      input.focus();

      return new Promise((resolve) => {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const name = input.value.trim().replace(/\s+/g, " ").slice(0, NAME_MAX);
          const error = $("name-error");
          if (!name) {
            error.textContent = "Please enter your name.";
            return;
          }
          let room;
          try {
            room = await this.rt.getRoomOnce(this.roomId);
          } catch (_) {
            error.textContent = "Could not reach the game. Try again.";
            return;
          }
          // shortcut: check-then-write, so two joins in the same instant can share a name; enforce in database rules if that matters.
          const taken = Object.entries((room && room.players) || {}).some(
            ([id, p]) => id !== this.playerId && String(p.playerName).toLowerCase() === name.toLowerCase()
          );
          if (taken) {
            error.textContent = "That name is already taken. Try another.";
            return;
          }
          form.onsubmit = null;
          $("name-modal").classList.add("hidden");
          $("player-active-shell").inert = false;
          resolve({ name, room });
        };
      });
    }

    async initializePlayerIdentityAndCard(room) {
      const saved = this.loadSavedState();
      const existingPlayers = room.players || {};

      // When using Firebase Auth, auth.uid is persisted by Firebase across refreshes.
      // In Demo Mode without Firebase, restore playerId from localStorage so refresh keeps identity.
      if (!this.playerId) {
        this.playerId = (saved && saved.playerId) || generateUid("plr");
      }

      const knownName =
        (existingPlayers[this.playerId] && existingPlayers[this.playerId].playerName) ||
        (saved && saved.playerId === this.playerId && saved.playerName);
      if (knownName) {
        this.playerName = knownName;
      } else {
        const answer = await this.askPlayerName();
        this.playerName = answer.name;
        room = answer.room;
        if (!room || room.status === "ENDED") {
          this.showStateScreen("🏁", "GAME ENDED", "THIS BINGO GAME HAS ALREADY ENDED.");
          return false;
        }
      }

      // Restore card from DB first if player already registered, else from localStorage, else generate new
      const dbPlayer = existingPlayers[this.playerId];
      if (dbPlayer && Array.isArray(dbPlayer.card)) {
        this.card = dbPlayer.card;
        this.markedCells = new Set(dbPlayer.markedCells ? toStringArray(dbPlayer.markedCells) : ["2,2"]);
        this.roundId = room.roundId || 1;
        this.activeClaimId = (saved && saved.activeClaimId) || null;
      } else if (saved && saved.roomId === this.roomId && Array.isArray(saved.card) && saved.playerId === this.playerId) {
        this.card = saved.card;
        this.markedCells = new Set(Array.isArray(saved.markedCells) ? saved.markedCells : ["2,2"]);
        this.roundId = room.roundId || 1;
        this.activeClaimId = saved.activeClaimId || null;
      } else {
        this.card = generateBingoCard();
        this.markedCells = new Set(["2,2"]);
        this.roundId = room.roundId || 1;
        this.activeClaimId = null;
      }

      this.markedCells.add("2,2");
      $("player-label").textContent = this.playerName;
      this.saveState();

      await this.rt.registerOrUpdatePlayer(
        this.roomId,
        this.playerId,
        {
          playerId: this.playerId,
          playerName: this.playerName,
          card: this.card,
          markedCells: Array.from(this.markedCells),
          connectionStatus: "online",
          joinedAt: (dbPlayer && dbPlayer.joinedAt) || Date.now()
        },
        true
      );
      this.isRegistered = true;
      this.renderCard();
      showToast(`Connected as ${this.playerName}!`);
      return true;
    }

    showStateScreen(icon, title, message) {
      $("player-active-shell").classList.add("hidden");
      $("player-state-screen").classList.remove("hidden");
      $("player-state-icon").textContent = icon;
      $("player-state-title").textContent = title;
      $("player-state-message").textContent = message;
    }

    bindEvents() {
      $("btn-player-retry").addEventListener("click", () => window.location.reload());

      $("btn-player-sound").addEventListener("click", () => {
        const next = !SoundManager.isEnabled();
        SoundManager.setEnabled(next);
        $("btn-player-sound").textContent = next ? "🔊" : "🔇";
        $("btn-player-sound").setAttribute("aria-pressed", String(next));
      });

      $("btn-new-card").addEventListener("click", async () => {
        if (this.roomData && toNumberArray(this.roomData.calledNumbers).length > 0) {
          showToast("New card is only available before numbers are called.");
          return;
        }
        this.card = generateBingoCard();
        this.markedCells = new Set(["2,2"]);
        this.saveState();
        await this.rt.registerOrUpdatePlayer(
          this.roomId,
          this.playerId,
          {
            playerId: this.playerId,
            playerName: this.playerName,
            card: this.card,
            markedCells: Array.from(this.markedCells),
            connectionStatus: "online"
          },
          true
        );
        this.renderCard();
        showToast("Generated a brand new Bingo card!");
      });

      $("btn-claim-bingo").addEventListener("click", () => this.submitBingoClaim());

      $("btn-dismiss-winner").addEventListener("click", () => {
        $("winner-overlay").classList.add("hidden");
        ConfettiEngine.stop();
      });
    }

    renderCard() {
      const grid = $("player-card-grid");
      grid.innerHTML = "";
      const calledSet = new Set(toNumberArray(this.roomData && this.roomData.calledNumbers));
      const latestNum = this.roomData && this.roomData.currentNumber ? Number(this.roomData.currentNumber) : null;

      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const val = this.card[r][c];
          const coord = `${r},${c}`;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bingo-cell";
          btn.dataset.coord = coord;

          if (val === "FREE") {
            btn.classList.add("is-free", "is-marked");
            btn.innerHTML = "<span>★</span><span>FREE</span>";
            btn.setAttribute("aria-label", "Free Space, marked");
          } else {
            const num = Number(val);
            const isMarked = this.markedCells.has(coord);
            const isCalled = calledSet.has(num);
            btn.textContent = String(num);
            if (isMarked) btn.classList.add("is-marked");
            if (isCalled) btn.classList.add("is-called");
            if (latestNum === num) btn.classList.add("just-called");
            btn.setAttribute("aria-pressed", String(isMarked));
            btn.addEventListener("click", () => this.toggleCell(coord));
          }
          grid.appendChild(btn);
        }
      }
      $("player-marked-count").textContent = String(this.markedCells.size);
    }

    async toggleCell(coord) {
      if (coord === "2,2") return;
      if (this.roomData && this.roomData.status === "ENDED") return;

      if (this.markedCells.has(coord)) {
        this.markedCells.delete(coord);
      } else {
        this.markedCells.add(coord);
      }
      this.saveState();
      this.renderCard();
      await this.rt.updatePlayerMarks(this.roomId, this.playerId, Array.from(this.markedCells));
    }

    async submitBingoClaim() {
      if (!this.roomData || this.roomData.status === "ENDED") return;
      if (this.activeClaimId && this.roomData.claims && this.roomData.claims[this.activeClaimId]?.status === "pending") {
        showToast("Your BINGO claim is already pending verification.");
        return;
      }

      const claimId = generateUid("clm");
      this.activeClaimId = claimId;
      this.saveState();

      $("btn-claim-bingo").disabled = true;
      const statusBox = $("player-claim-status");
      statusBox.className = "player-claim-status pending";
      statusBox.textContent = "BINGO CLAIM SUBMITTED! PLEASE WAIT FOR THE HOST TO VERIFY.";
      statusBox.classList.remove("hidden");

      SoundManager.play("notification");

      await this.rt.submitClaim(this.roomId, claimId, {
        claimId,
        playerId: this.playerId,
        playerName: this.playerName,
        roomId: this.roomId,
        submittedCard: this.card,
        markedCells: Array.from(this.markedCells),
        status: "pending",
        submittedAt: Date.now()
      });
    }

    onRoomUpdate(room) {
      if (room.status === "ENDED") {
        this.showStateScreen("🏁", "GAME ENDED", "THIS BINGO GAME HAS ALREADY ENDED.");
        return;
      }

      // Handle host reset / new round
      if (room.roundId && room.roundId !== this.roundId) {
        this.roundId = room.roundId;
        this.markedCells = new Set(["2,2"]);
        this.activeClaimId = null;
        this.lastSeenCurrentNumber = null;
        this.lastWinnerShownKey = null;
        this.lastHandledClaimOutcome = null;
        $("player-claim-status").classList.add("hidden");
        $("btn-claim-bingo").disabled = false;
        $("winner-overlay").classList.add("hidden");
        ConfettiEngine.stop();
        this.saveState();
        showToast("🔄 Host reset the game! Ready for the new round.");
      }

      $("player-paused-bar").classList.toggle("hidden", room.status !== "PAUSED");

      const called = toNumberArray(room.calledNumbers);
      const current = room.currentNumber ? Number(room.currentNumber) : null;

      // Enable NEW CARD only before the first number is called and when no claim pending
      $("btn-new-card").disabled = called.length > 0;
      const prizeEl = $("player-prize");
      const prize = room.settings && room.settings.prize;
      prizeEl.textContent = prize ? `🎁 PRIZE: ${prize}` : "";
      prizeEl.classList.toggle("hidden", !prize);
      renderRanking($("player-ranking-list"), computeRanking(room), { limit: 5, myId: this.playerId });
      $("player-patterns").innerHTML = getSelectedPatterns(room)
        .map((p) => `<span class="pattern-chip">${patternThumb(p)}<span>${p.label}</span></span>`)
        .join("");

      // Update Current Number Ticker
      const curEl = $("player-current-ball");
      if (current) {
        const l = getLetterForNumber(current);
        curEl.className = `player-current-pill col-${l} letter-${l}`;
        curEl.textContent = `${l}-${current}`;
      } else {
        curEl.className = "player-current-pill letter-none";
        curEl.textContent = "--";
      }

      // Last 5
      const last5El = $("player-last-five");
      const recent = called.slice(-5).reverse();
      if (recent.length === 0) {
        last5El.innerHTML = `<span class="history-empty-sm">None yet</span>`;
      } else {
        last5El.innerHTML = recent
          .map((n) => {
            const l = getLetterForNumber(n);
            return `<span class="hist-pill col-${l}">${l}-${n}</span>`;
          })
          .join("");
      }

      // Check if a newly called number matches this player's card
      if (current && current !== this.lastSeenCurrentNumber) {
        this.lastSeenCurrentNumber = current;
        curEl.classList.remove("pop-reveal");
        void curEl.offsetWidth;
        curEl.classList.add("pop-reveal");

        const matchCoord = this.findCoordForNumber(current);
        if (matchCoord) {
          SoundManager.play("notification");
          this.showMatchToast(formatCallLabel(current));

          // Auto-mark ONLY if explicitly enabled by the host
          if (room.settings && room.settings.autoMarkPlayers === true && !this.markedCells.has(matchCoord)) {
            this.markedCells.add(matchCoord);
            this.saveState();
            this.rt.updatePlayerMarks(this.roomId, this.playerId, Array.from(this.markedCells));
          }
        } else {
          SoundManager.play("release");
        }
      }

      this.renderCard();

      // Update Claim Status Feedback
      if (this.activeClaimId && room.claims && room.claims[this.activeClaimId]) {
        const myClaim = room.claims[this.activeClaimId];
        const statusBox = $("player-claim-status");
        statusBox.classList.remove("hidden");

        if (myClaim.status === "pending") {
          $("btn-claim-bingo").disabled = true;
          statusBox.className = "player-claim-status pending";
          statusBox.textContent = "BINGO CLAIM SUBMITTED! PLEASE WAIT FOR THE HOST TO VERIFY.";
        } else if (myClaim.status === "approved") {
          $("btn-claim-bingo").disabled = true;
          statusBox.className = "player-claim-status approved";
          statusBox.textContent = "🏆 YOUR BINGO CLAIM WAS APPROVED!";
        } else if (myClaim.status === "rejected") {
          $("btn-claim-bingo").disabled = false;
          statusBox.className = "player-claim-status rejected";
          statusBox.textContent = `✕ CLAIM REJECTED: ${myClaim.reason || "Invalid Bingo pattern."}`;
          if (this.lastHandledClaimOutcome !== `${this.activeClaimId}_rejected`) {
            this.lastHandledClaimOutcome = `${this.activeClaimId}_rejected`;
            SoundManager.play("notification");
          }
        }
      }

      // Sync Winner Celebration
      if (room.winner && room.winner.confirmedAt) {
        const winKey = `${room.roundId}_${room.winner.confirmedAt}`;
        if (this.lastWinnerShownKey !== winKey) {
          this.lastWinnerShownKey = winKey;
          this.showWinnerOverlay(room.winner);
        }
      }
    }

    findCoordForNumber(num) {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (Number(this.card[r][c]) === Number(num)) {
            return `${r},${c}`;
          }
        }
      }
      return null;
    }

    showMatchToast(label) {
      const toast = $("player-match-toast");
      $("player-match-text").textContent = label;
      toast.classList.remove("hidden");
      clearTimeout(this._matchTimer);
      this._matchTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
    }

    showWinnerOverlay(winner) {
      const isMe = winner.playerId === this.playerId;
      $("winner-heading").textContent = isMe ? `🎉 YOU WON! (${winner.playerName})` : (winner.playerName || winner.playerId);
      $("winner-pattern-badge").textContent = winner.winningPattern || "BINGO!";
      const grid = $("winner-mini-grid");
      grid.innerHTML = "";
      const winSet = new Set(winner.winningCoords || []);
      if (Array.isArray(winner.card)) {
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            const val = winner.card[r][c];
            const div = document.createElement("div");
            div.className = "preview-cell";
            div.textContent = val === "FREE" ? "★" : String(val);
            if (winSet.has(`${r},${c}`)) div.classList.add("win-cell");
            grid.appendChild(div);
          }
        }
      }
      $("winner-overlay").classList.remove("hidden");
      SoundManager.play("winner");
      ConfettiEngine.start($("confetti-canvas"));
    }
  }


  function initSnow() {
    const canvas = $("snow-canvas");
    const ctx = canvas.getContext("2d");
    const buttons = document.querySelectorAll(".btn-snow");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let saved = null;
    try { saved = localStorage.getItem("bingo_snow"); } catch (_) { /* storage blocked */ }
    let on = saved ? saved === "on" : !reduceMotion;
    let flakes = [];
    let raf = null;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      // Fewer flakes on small screens.
      const count = Math.min(120, Math.round((w * h) / 14000));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.8,
        speed: 0.5 + Math.random() * 1.2,
        drift: Math.random() * Math.PI * 2
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (const f of flakes) {
        f.y += f.speed;
        f.drift += 0.01;
        f.x += Math.sin(f.drift) * 0.5;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const apply = () => {
      cancelAnimationFrame(raf);
      raf = null;
      ctx.clearRect(0, 0, w, h);
      canvas.classList.toggle("hidden", !on);
      if (on) frame();
      buttons.forEach((b) => {
        b.setAttribute("aria-pressed", String(on));
        const label = b.querySelector(".snow-label");
        if (label) label.textContent = on ? "SNOW ON" : "SNOW OFF";
        b.style.opacity = on ? "" : "0.6";
      });
    };

    buttons.forEach((b) => b.addEventListener("click", () => {
      on = !on;
      try { localStorage.setItem("bingo_snow", on ? "on" : "off"); } catch (_) { /* storage blocked */ }
      apply();
    }));
    window.addEventListener("resize", resize);
    // Stop drawing while the tab is hidden.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else if (on && !raf) frame();
    });
    resize();
    apply();
  }
  /* ========================================================================
     10. APPLICATION BOOTSTRAP
     ======================================================================== */

  async function bootstrap() {
    initSnow();
    const splash = $("app-splash");
    const splashStatus = $("splash-status");
    try {
      const rt = new RealtimeService();
      splashStatus.textContent = rt.useFirebase
        ? "Connecting to Firebase Realtime Database..."
        : "Starting Live Bingo (Demo Mode)...";
      await rt.init();

      const roomId = getRoomUrlParam();
      if (roomId) {
        const player = new PlayerController(rt, roomId);
        await player.start();
      } else {
        const host = new HostController(rt);
        await host.start();
      }
      splash.classList.add("hidden");
      document.body.classList.remove("app-loading");
    } catch (err) {
      console.error("Bootstrap error:", err);
      splashStatus.textContent = `Initialization error: ${err.message || err}`;
    }
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
