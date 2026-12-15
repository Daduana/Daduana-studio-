
/* ==========================================
   DADUANA STUDIO — COMPLETE MAIN ENGINE
   ========================================== */

const USER_CODES = [
  "DUA7-K9PX-4M2Q","X8TR-5NQ2-L7VA","M4KP-9W3D-R6TX",
  "Q2VN-8J5C-H9LM","7FWD-3RKP-6XAZ","N9HC-2T8M-V5QB",
  "P6LX-4KQ9-2WNR","3JVA-7M5X-Q8DP","T5QK-9B2N-4HWC",
  "R8MD-6X3P-K7VA","W2CN-5L9Q-8TRJ","H7XP-3V4K-M9QD",
  "4KRM-8N2T-X6VP","V9QJ-5D7C-3LXA","C6TW-2P8M-9RKN",
  "8MZP-4H6V-Q2JD","L3XN-7K9R-5WQC","D5VA-8Q2M-6JTP",
  "Y4RK-9C3W-7NMX","2PHT-6V8J-K5QD"
];

const ADMIN_CODE = "KHANDANI";
const TOKEN_LIMIT = 3;

const $ = id => document.getElementById(id);

const gate = $("gate");
const app = $("app");
const input = $("mediaFile");
const output = $("asciiOutput");
const stage = $("stage");
const video = $("sourceVideo");

let kind = "image";
let image = null;
let fileURL = null;
let playing = false;
let raf = 0;
let renderId = 0;
let rows = [];
let lastText = "";
let lastVideoRender = 0;
let recording = false;
let currentAdmin = false;
let generationAuthorized = false;

const ramp = "@#W$9876543210?!abc;:+=-,._ ";

/* ==========================================
   LIVE ENGINE PANEL
   ========================================== */

let engineLines = [];

function engineLog(message) {
  const time = new Date().toLocaleTimeString();
  engineLines.push(`[${time}] ${message}`);

  if (engineLines.length > 45) {
    engineLines.shift();
  }

  $("engineLog").textContent = engineLines.join("\n");
  $("engineLog").scrollTop = $("engineLog").scrollHeight;
}

function engineProgress(value, status) {
  $("engineProgress").style.width =
    Math.max(0, Math.min(100, value)) + "%";

  if (status) {
    $("engineStatus").textContent = status;
  }
}

function resetEngine() {
  engineLines = [];
  $("engineLog").textContent =
    "[SYSTEM] Daduana Studio engine ready.\n[WAITING] Select media to begin.";

  engineProgress(0, "STANDBY");
}

/* ==========================================
   KAKASHI SHOWCASE PORTRAIT
   ========================================== */

function drawKakashi() {
  const art = [
"                 HHHHH                 ",
"              HHHHHHHHHHH              ",
"            HHHHHHHHHHHHHHH            ",
"          HHHHHHHHHHHHHHHHHHH          ",
"        HHHHHHHHHHHHHHHHHHHHHHH        ",
"       HHHHHDDHHHHHHHHHHHDDHHHHH       ",
"      HHHHHHDDHHHHHHHHHHHDDHHHHHH      ",
"     HHHHHHHHDDHHHHHHHHHDDHHHHHHHH     ",
"    HHHHHHHHHHDDDDDDDDDDDHHHHHHHHHH    ",
"    HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH    ",
"    HHHHHHHHHHMMMMMMMMMMMMMHHHHHHHHH    ",
"     HHHHHHHHHMMMMMMMMMMMMMHHHHHHHH     ",
"      HHHHHHHHMMMMMMMMMMMMMHHHHHHH      ",
"       HHHHHHHHHHHHHHHHHHHHHHHHH        ",
"        HHHHHHHHHHHHHHHHHHHHHHH         ",
"         BBBBBBBBBBBBBBBBBBBBB          ",
"         BMMMMMMMMMMMMMMMMMMMB          ",
"         BBBBBBBBBBBBBBBBBBBBB          ",
"          EEEEEEEEEEEEEEEEEEE           ",
"         EEEEEEEEEEEEEEEEEEEEE          ",
"        EEEEWWWWEEEEEEEEERRREEEE        ",
"        EEEWWWWWWEEEEEEEEERRRRREE       ",
"        EEEEEEEEEEEEEEEEEERRRRREE       ",
"         EEEEEEEEEEEEEEEEEEEEEEE        ",
"          EEEEEEEEEEEEEEEEEEE           ",
"           KKKKKKKKKKKKKKKKK            ",
"          KKKKKKKKKKKKKKKKKKK           ",
"         KKKKKKKKKKKKKKKKKKKKK          ",
"        KKKKKKKKKKKKKKKKKKKKKKK         ",
"       KKKKKKKKKKKKKKKKKKKKKKKKK        ",
"      KKKKKKKKKKKKKKKKKKKKKKKKKKK       ",
"       VVVVVVVVVVVVVVVVVVVVVVVVV         ",
"      VVVVVVVVVVVVVVVVVVVVVVVVVVV        ",
"     VVVVVVVVVVVVVVVVVVVVVVVVVVVVV       ",
"    VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV      ",
"   VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV     "
  ];

  const colors = {
    H: "#e8edf5",
    D: "#75849a",
    M: "#aebed0",
    B: "#258bd4",
    E: "#e6b99f",
    W: "#f8fafc",
    R: "#ff263f",
    K: "#111827",
    V: "#263d58"
  };

  const portrait = $("kakashiPortrait");
  if (!portrait) return;

  portrait.innerHTML = art.map(line =>
    [...line].map(char => {
      if (char === " ") return " ";

      return `<span class="k-pixel" style="
        color:${colors[char] || "#fff"};
        text-shadow:0 0 5px currentColor;
      ">█</span>`;
    }).join("")
  ).join("\n");
}

drawKakashi();

/* ==========================================
   TOKEN SYSTEM
   ========================================== */

function getTokenUses() {
  try {
    return JSON.parse(
      localStorage.getItem("daduanaTokenUses") || "{}"
    );
  } catch {
    return {};
  }
}

function saveTokenUses(data) {
  localStorage.setItem(
    "daduanaTokenUses",
    JSON.stringify(data)
  );
}

function updateUsageStatus() {
  if (currentAdmin) {
    $("usageStatus").textContent = "UNLIMITED ACCESS";
    return;
  }

  const freeUsed =
    localStorage.getItem("daduanaFreeImageUsed") === "yes";

  const pending =
    sessionStorage.getItem("daduanaPendingToken");

  if (!freeUsed) {
    $("usageStatus").textContent = "FREE IMAGE AVAILABLE";
  } else if (pending) {
    const uses = getTokenUses();
    const remaining = TOKEN_LIMIT - (uses[pending] || 0);
    $("usageStatus").textContent =
      remaining + " TOKEN USES LEFT";
  } else {
    $("usageStatus").textContent = "TOKEN REQUIRED";
  }
}

function openStudio(admin) {
  currentAdmin = admin;

  gate.classList.add("hidden");
  app.classList.remove("hidden");

  $("accessLabel").textContent =
    admin ? "ADMIN" : "GUEST";

  updateUsageStatus();
  drawKakashi();
}

function unlock() {
  const code = $("accessCode").value.trim().toUpperCase();

  if (code === ADMIN_CODE) {
    sessionStorage.setItem("daduanaAdmin", "yes");
    sessionStorage.removeItem("daduanaGuest");
    openStudio(true);
    return;
  }

  if (code !== "") {
    if (!USER_CODES.includes(code)) {
      $("gateMessage").textContent = "Invalid access token.";
      return;
    }

    const uses = getTokenUses();

    if ((uses[code] || 0) >= TOKEN_LIMIT) {
      $("gateMessage").textContent =
        "This token has no uses remaining.";
      return;
    }

    sessionStorage.setItem("daduanaPendingToken", code);
  }

  sessionStorage.setItem("daduanaGuest", "yes");
  openStudio(false);
}

$("unlockBtn").onclick = unlock;

$("accessCode").addEventListener("keydown", e => {
  if (e.key === "Enter") unlock();
});

if (sessionStorage.getItem("daduanaAdmin") === "yes") {
  openStudio(true);
} else if (sessionStorage.getItem("daduanaGuest") === "yes") {
  openStudio(false);
}

/* ==========================================
   GENERATION AUTHORIZATION
   ========================================== */

function authorizeGeneration() {
  if (currentAdmin) return true;

  if (
    kind === "image" &&
    localStorage.getItem("daduanaFreeImageUsed") !== "yes"
  ) {
    localStorage.setItem("daduanaFreeImageUsed", "yes");
    updateUsageStatus();
    engineLog("FREE IMAGE GENERATION AUTHORIZED");
    return true;
  }

  let code = sessionStorage.getItem("daduanaPendingToken");

  if (!code) {
    code = prompt(
      "Enter your token code.\nEach token allows 3 generations.\nPrice: Rs. 250."
    );

    if (!code) return false;

    code = code.trim().toUpperCase();
  }

  if (!USER_CODES.includes(code)) {
    alert("Invalid token.");
    return false;
  }

  const uses = getTokenUses();
  const used = uses[code] || 0;

  if (used >= TOKEN_LIMIT) {
    alert("This token has no uses remaining.");
    sessionStorage.removeItem("daduanaPendingToken");
    updateUsageStatus();
    return false;
  }

  uses[code] = used + 1;
  saveTokenUses(uses);

  sessionStorage.removeItem("daduanaPendingToken");

  updateUsageStatus();
  engineLog("TOKEN ACCEPTED — " + (TOKEN_LIMIT - uses[code]) + " USES REMAINING");

  return true;
}

/* ==========================================
   MEDIA TYPE TABS
   ========================================== */

document.querySelectorAll(".tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach(b =>
      b.classList.remove("active")
    );

    btn.classList.add("active");
    kind = btn.dataset.kind;

    clearMedia();

    input.accept =
      kind === "image" ? "image/*" : "video/*";

    $("fileTypes").textContent =
      kind === "image" ? "PNG · JPG · WEBP" : "MP4 · WEBM";

    engineLog("MODE CHANGED TO " + kind.toUpperCase());
  };
});

/* ==========================================
   FILE LOADING
   ========================================== */

input.onchange = e => loadFile(e.target.files[0]);

function loadFile(file) {
  if (!file) return;

  if (
    (kind === "image" && !file.type.startsWith("image/")) ||
    (kind === "video" && !file.type.startsWith("video/"))
  ) {
    alert("Choose a valid " + kind + " file.");
    return;
  }

  clearMedia();

  fileURL = URL.createObjectURL(file);

  $("fileInfo").textContent = file.name;
  $("placeholder").style.display = "none";

  engineLog("FILE SELECTED: " + file.name);
  engineProgress(5, "LOADING");

  if (kind === "image") {
    image = new Image();

    image.onload = () => {
      $("convertBtn").disabled = false;
      engineProgress(100, "READY");
      engineLog("IMAGE LOADED — READY TO GENERATE");
    };

    image.onerror = () => {
      alert("Could not load this image.");
      engineProgress(0, "ERROR");
    };

    image.src = fileURL;

  } else {
    video.src = fileURL;
    video.load();

    video.onloadedmetadata = () => {
      $("convertBtn").disabled = false;
      engineProgress(100, "READY");
      engineLog("VIDEO LOADED — READY TO GENERATE");
    };

    video.onerror = () => {
      alert("Could not load this video.");
      engineProgress(0, "ERROR");
    };
  }
}

/* ==========================================
   CLEAR AND RESET
   ========================================== */

function clearMedia() {
  cancelAnimationFrame(raf);

  renderId++;
  playing = false;
  generationAuthorized = false;
  image = null;

  video.pause();
  video.removeAttribute("src");
  video.load();

  if (fileURL) URL.revokeObjectURL(fileURL);
  fileURL = null;

  output.textContent = "";
  output.style.display = "none";

  lastText = "";
  rows = [];

  $("progress").style.width = "0%";
  $("timeLabel").textContent = "00:00";

  $("playBtn").textContent = "▶";
  $("playBtn").disabled = true;
  $("restartBtn").disabled = true;
  $("savePngBtn").disabled = true;
  $("saveTxtBtn").disabled = true;
  $("saveVideoBtn").disabled = true;
  $("exportImageBtn").disabled = true;
  $("exportVideoBtn").disabled = true;
  $("convertBtn").disabled = true;

  $("fileInfo").textContent = "No file selected";
  $("placeholder").style.display = "block";

  resetEngine();
  drawKakashi();
}

$("clearBtn").onclick = clearMedia;

/* ==========================================
   DIMENSIONS
   ========================================== */

function dimensions(source) {
  if (kind === "video") {
    return {
      width: video.videoWidth,
      height: video.videoHeight
    };
  }

  return {
    width: source.naturalWidth,
    height: source.naturalHeight
  };
}

/* ==========================================
   ASCII CONVERSION ENGINE
   ========================================== */

function makeRows(source, report = false) {
  const size = dimensions(source);

  if (!size.width || !size.height) return [];

  const maxWidth = kind === "video" ? 155 : 225;

  const width = Math.min(
    maxWidth,
    Math.max(80, Math.round(size.width / 5))
  );

  const height = Math.max(
    1,
    Math.round(width * size.height / size.width * 0.48)
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", {
    willReadFrequently: true
  });

  ctx.drawImage(source, 0, 0, width, height);

  const pixels = ctx.getImageData(
    0, 0, width, height
  ).data;

  const result = [];

  for (let y = 0; y < height; y++) {
    let line = "";

    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;

      const luminance =
        pixels[i] * 0.299 +
        pixels[i + 1] * 0.587 +
        pixels[i + 2] * 0.114;

      const contrast = Math.max(
        0,
        Math.min(255, (luminance - 128) * 1.22 + 128)
      );

      const index = Math.min(
        ramp.length - 1,
        Math.floor((255 - contrast) / 256 * ramp.length)
      );

      line += ramp[index];
    }

    result.push(line);

    if (report && y % 8 === 0) {
      engineProgress(
        10 + (y / height) * 80,
        "PROCESSING"
      );
    }
  }

  return result;
}

/* ==========================================
   DISPLAY ASCII OUTPUT
   ========================================== */

function showRows(lines) {
  if (!lines.length) return;

  rows = lines;
  lastText = lines.join("\n");

  output.textContent = "";
  output.style.display = "block";
  output.style.width = "max-content";
  output.style.color = "#f1f1f1";
  output.style.textShadow = "0 0 3px #ffffff55";

  $("placeholder").style.display = "none";

  const longest = Math.max(
    1,
    ...lines.map(line => line.length)
  );

  const available = Math.max(100, stage.clientWidth - 30);

  const fontSize = Math.min(
    7,
    Math.max(2.5, available / (longest * 0.66))
  );

  output.style.fontSize = fontSize + "px";

  $("savePngBtn").disabled = false;
  $("saveTxtBtn").disabled = false;
  $("exportImageBtn").disabled = false;
}

function renderProgressively(lines) {
  const id = ++renderId;

  showRows(lines);

  let position = 0;
  const speed = 3;

  output.textContent = "";

  function step() {
    if (id !== renderId) return;

    const end = Math.min(position + speed, lines.length);

    output.textContent +=
      lines.slice(position, end).join("\n") +
      (end < lines.length ? "\n" : "");

    position = end;

    if (position < lines.length) {
      setTimeout(() => requestAnimationFrame(step), 18);
    } else {
      engineProgress(100, "COMPLETE");
      engineLog("ASCII RENDER COMPLETE");
    }
  }

  step();
}

/* ==========================================
   GENERATE BUTTON
   ========================================== */

$("convertBtn").onclick = () => {
  if (kind === "image" && !image) return;
  if (kind === "video" && !video.videoWidth) return;

  if (!authorizeGeneration()) return;

  generationAuthorized = true;

  engineProgress(5, "STARTING");
  engineLog("GENERATION AUTHORIZED");
  engineLog("STARTING ASCII CONVERSION");

  if (kind === "image") {
    renderImage();
  } else {
    $("playBtn").disabled = false;
    $("restartBtn").disabled = false;
    $("saveVideoBtn").disabled = false;
    $("exportVideoBtn").disabled = false;

    video.currentTime = 0;
    drawVideoFrame(true);
  }
};

function renderImage() {
  if (!image || !generationAuthorized) return;

  engineLog("READING IMAGE PIXELS");

  const lines = makeRows(image, true);

  engineLog("BUILDING CHARACTER MATRIX");

  renderProgressively(lines);
}

/* ==========================================
   VIDEO FRAME RENDERING
   ========================================== */

function drawVideoFrame(force = false) {
  if (!generationAuthorized) return;

  if (
    !video ||
    video.readyState < 2 ||
    !video.videoWidth
  ) return;

  const now = performance.now();

  if (!force && now - lastVideoRender < 85) return;

  lastVideoRender = now;

  const lines = makeRows(video);

  showRows(lines);
  output.textContent = lines.join("\n");

  $("progress").style.width =
    (video.currentTime / video.duration * 100 || 0) + "%";

  $("timeLabel").textContent = formatTime(video.currentTime);

  engineProgress(
    video.currentTime / video.duration * 100 || 0,
    "VIDEO RENDER"
  );
}

function formatTime(seconds) {
  if (!isFinite(seconds)) return "00:00";

  return (
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

/* ==========================================
   VIDEO ANIMATION
   ========================================== */

function animateVideo() {
  if (!playing || !generationAuthorized) return;

  drawVideoFrame();
  raf = requestAnimationFrame(animateVideo);
}

$("playBtn").onclick = async () => {
  if (!video.src || !generationAuthorized) return;

  if (video.paused) {
    video.muted = !$("audioToggle").checked;

    try {
      await video.play();
      playing = true;
      $("playBtn").textContent = "Ⅱ";
      animateVideo();
    } catch (error) {
      alert("Video playback could not start.");
    }

  } else {
    video.pause();
    playing = false;
    cancelAnimationFrame(raf);
    $("playBtn").textContent = "▶";
  }
};

video.addEventListener("ended", () => {
  playing = false;
  cancelAnimationFrame(raf);
  $("playBtn").textContent = "▶";
});

video.addEventListener("pause", () => {
  if (!recording) {
    playing = false;
    cancelAnimationFrame(raf);
    $("playBtn").textContent = "▶";
  }
});

$("restartBtn").onclick = () => {
  if (!video.src || !generationAuthorized) return;

  video.currentTime = 0;
  drawVideoFrame(true);
};

$("audioToggle").onchange = () => {
  video.muted = !$("audioToggle").checked;
};

/* ==========================================
   FULLSCREEN
   ========================================== */

$("fullscreenBtn").onclick = () => {
  if (stage.requestFullscreen) {
    stage.requestFullscreen();
  } else if (stage.webkitRequestFullscreen) {
    stage.webkitRequestFullscreen();
  }
};

/* ==========================================
   DOWNLOAD HELPER
   ========================================== */

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = name;

  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ==========================================
   TEXT EXPORT
   ========================================== */

$("saveTxtBtn").onclick = () => {
  if (!lastText) return;

  download(
    new Blob([lastText], { type: "text/plain" }),
    "daduana-ascii.txt"
  );
};

/* ==========================================
   PNG EXPORT
   ========================================== */

function makeImageCanvas() {
  if (!rows.length) return null;

  const font = 9;
  const spacing = 1.15;

  const longest = Math.max(
    1,
    ...rows.map(line => line.length)
  );

  const width = longest * font * 0.62 + 20;
  const height = rows.length * font * spacing + 20;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#f1f1f1";
  ctx.font = font + "px monospace";
  ctx.textBaseline = "top";

  rows.forEach((line, i) => {
    ctx.fillText(line, 10, 10 + i * font * spacing);
  });

  return canvas;
}

function savePng() {
  const canvas = makeImageCanvas();
  if (!canvas) return;

  canvas.toBlob(blob => {
    if (blob) download(blob, "daduana-ascii.png");
  }, "image/png");
}

$("savePngBtn").onclick = savePng;
$("exportImageBtn").onclick = savePng;

/* ==========================================
   VIDEO EXPORT — WEBM
   ========================================== */

async function recordVideo() {
  if (!video.src || !video.duration || !generationAuthorized) {
    alert("Generate a video ASCII preview first.");
    return;
  }

  if (
    !HTMLCanvasElement.prototype.captureStream ||
    !window.MediaRecorder
  ) {
    alert("Video export is not supported by this browser.");
    return;
  }

  const width = 960;
  const height = 600;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  const stream = canvas.captureStream(12);

  let recorder;

  try {
    recorder = new MediaRecorder(stream, {
      mimeType: "video/webm"
    });
  } catch (error) {
    stream.getTracks().forEach(track => track.stop());
    alert("WebM recording is not supported.");
    return;
  }

  const parts = [];
  recorder.ondataavailable = event => {
    if (event.data.size) parts.push(event.data);
  };

  const oldTime = video.currentTime;
  const oldMuted = video.muted;
  const wasPaused = video.paused;

  recording = true;
  video.pause();

  try {
    if (video.currentTime !== 0) {
      await new Promise(resolve => {
        video.addEventListener("seeked", resolve, { once: true });
        video.currentTime = 0;
      });
    }

    video.muted = !$("audioToggle").checked;
    recorder.start();
    await video.play();

  } catch (error) {
    recording = false;
    stream.getTracks().forEach(track => track.stop());
    video.muted = oldMuted;
    alert("Could not start video recording.");
    return;
  }

  function paint() {
    if (recorder.state !== "recording") return;

    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, width, height);

    if (video.readyState >= 2) {
      const lines = makeRows(video);
      const longest = Math.max(1, ...lines.map(line => line.length));

      const font = Math.min(8, width / (longest * 0.62));

      ctx.font = font + "px monospace";
      ctx.fillStyle = "#eee";
      ctx.textBaseline = "top";

      const lineHeight = font * 1.2;
      const startY = Math.max(
        0,
        (height - lines.length * lineHeight) / 2
      );

      lines.forEach((line, i) => {
        ctx.fillText(line, 10, startY + i * lineHeight);
      });
    }

    if (video.ended) {
      recorder.stop();
      return;
    }

    requestAnimationFrame(paint);
  }

  recorder.onstop = () => {
    recording = false;
    stream.getTracks().forEach(track => track.stop());

    if (parts.length) {
      download(
        new Blob(parts, { type: "video/webm" }),
        "daduana-ascii.webm"
      );
    }

    video.muted = oldMuted;
    video.currentTime = oldTime;

    if (!wasPaused) video.play().catch(() => {});
  };

  paint();
}

$("saveVideoBtn").onclick = recordVideo;
$("exportVideoBtn").onclick = recordVideo;

/* ==========================================
   ADMIN ACCESS STATUS
   ========================================== */

if (currentAdmin) {
  $("accessLabel").textContent = "ADMIN";
}

/* END OF DADUANA STUDIO ENGINE */
