
/* ==========================================
   DADUANA STUDIO
   MAIN JAVASCRIPT — PART 1 OF 2
========================================== */

"use strict";

/* ---------- SETTINGS ---------- */

const ADMIN_CODE = "KHANDANI";
const AREEBA_CODE = "I AM AREEBA";
const TOKEN_LIMIT = 3;
const WHATSAPP_NUMBER = "923184493200";

const USER_CODES = [
  "DX7K-92PM-4QWA",
  "N8TR-5VQ2-7LXC",
  "M4KP-93WD-6RTA",
  "Q2VN-8J5C-9HLM",
  "7FWD-3RKP-8XAZ",
  "N9HC-2T8M-5VQB",
  "P6LX-4KQ9-7WNR",
  "3JVA-7M5X-9QDP",
  "T5QK-9B2N-6HWC",
  "R8MD-6X3P-9KVA",
  "W2CN-5L9Q-7TRJ",
  "H7XP-3V4K-8MQD",
  "4KRM-8N2T-6XVP",
  "V9QJ-5D7C-8LXA",
  "C6TW-2P8M-7RKN",
  "8MZP-4H6V-9QJD",
  "L3XN-7K9R-6WQC",
  "D5VA-8Q2M-9JTP",
  "Y4RK-9C3W-6NMX",
  "2PHT-6V8J-9KQD",
  "A7MX-4R9T-2KWP",
  "B6QN-8D3V-5LJX",
  "C9RP-2W7K-4MHT",
  "D3VK-6X8Q-9NJA",
  "E5TW-7P2M-8RKC",
  "F8JL-3Q6N-5VXA",
  "G2WD-9K4R-7MPC",
  "H6VN-5T8J-3QXL",
  "J9KP-4M2W-6RDA",
  "K3XR-7N5Q-8VJC",
  "L8QM-2D6T-9WPA",
  "M5JC-8R3V-4XQN",
  "N2WK-6P9D-7TLA",
  "P4VX-3J8M-5QRC",
  "Q7DA-9L2K-6WNP",
  "R3MT-5X8V-2JQC",
  "S9KP-4N6W-7DLA",
  "T2QX-8M5R-3VJC",
  "V6WL-9P3K-4DNT",
  "W8RJ-2K7M-5XQA",
  "X4NC-6V9T-3PLD",
  "Y7MP-5Q2R-8KJW",
  "Z3VK-9D4N-6XPA",
  "A8QJ-2M5T-7RKC",
  "B4LX-9W3P-6NVD",
  "C7TN-5K2R-8JQM",
  "D9WP-3V6X-4KLA",
  "E2RM-8Q5J-7NVC",
  "F6KD-4X9P-2WTA",
  "G8VN-3J5Q-9MRC",
  "H4PX-7T2K-6WNA"
];

/* ---------- ELEMENTS ---------- */

const $ = id => document.getElementById(id);

const gate = $("gate");
const app = $("app");
const accessCode = $("accessCode");
const unlockBtn = $("unlockBtn");
const gateMessage = $("gateMessage");

const mediaFile = $("mediaFile");
const convertBtn = $("convertBtn");
const fileInfo = $("fileInfo");
const fileTypes = $("fileTypes");

const stage = $("stage");
const placeholder = $("placeholder");
const kakashiPortrait = $("kakashiPortrait");
const asciiOutput = $("asciiOutput");

const accessLabel = $("accessLabel");
const usageStatus = $("usageStatus");
const remainingCount = $("remainingCount");

const engineStatus = $("engineStatus");
const engineProgress = $("engineProgress");
const engineLog = $("engineLog");

const outputStatus = $("outputStatus");
const accessType = $("accessType");

const sourceVideo = $("sourceVideo");
const fxCanvas = $("fxCanvas");

let currentKind = "image";
let currentFile = null;
let currentImage = null;
let currentRows = [];
let currentAccess = null;
let isProcessing = false;
let videoStream = null;
let animationTimer = null;
let fireworksFrame = null;
let fireworksParticles = [];
let videoRecorder = null;
let recordedChunks = [];
let videoGenerationCommitted = false;

/* ---------- SAFE STORAGE ---------- */

function storageGet(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    return false;
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {}
}

function readUsage() {
  try {
    return JSON.parse(storageGet("daduanaTokenUsage", "{}")) || {};
  } catch (error) {
    return {};
  }
}

function saveUsage(data) {
  storageSet("daduanaTokenUsage", JSON.stringify(data));
}

function getFreeUsed() {
  return storageGet("daduanaFreeImageUsed", "no") === "yes";
}

function setFreeUsed() {
  storageSet("daduanaFreeImageUsed", "yes");
}

/* ---------- ACCESS SYSTEM ---------- */

function normalizeCode(value) {
  return String(value || "").trim().toUpperCase();
}

function getActiveToken() {
  return storageGet("daduanaActiveToken", "");
}

function setActiveToken(code) {
  storageSet("daduanaActiveToken", code);
}

function clearActiveToken() {
  storageRemove("daduanaActiveToken");
}

function getTokenUses(code) {
  const usage = readUsage();
  return Number(usage[code] || 0);
}

function updateTokenUses(code, amount) {
  const usage = readUsage();
  usage[code] = Number(usage[code] || 0) + amount;
  saveUsage(usage);
}

function updateAccessDisplay() {
  if (!currentAccess) return;

  if (currentAccess.type === "admin") {
    if (accessLabel) accessLabel.textContent = "ADMIN ACCESS";
    if (usageStatus) usageStatus.textContent = "Unlimited generations";
    if (remainingCount) remainingCount.textContent = "∞";
    return;
  }

  if (currentAccess.type === "areeba") {
    if (accessLabel) accessLabel.textContent = "AREEBA MODE";
    if (usageStatus) usageStatus.textContent = "Unlimited generations";
    if (remainingCount) remainingCount.textContent = "∞";
    return;
  }

  if (currentAccess.type === "free") {
    if (accessLabel) accessLabel.textContent = "FREE IMAGE ACCESS";
    if (usageStatus) usageStatus.textContent = "One free image";
    if (remainingCount) remainingCount.textContent = "1";
    return;
  }

  if (currentAccess.type === "token") {
    const used = getTokenUses(currentAccess.code);
    const remaining = Math.max(0, TOKEN_LIMIT - used);

    if (accessLabel) accessLabel.textContent = "TOKEN ACCESS";
    if (usageStatus) {
      usageStatus.textContent = remaining + " generations remaining";
    }
    if (remainingCount) remainingCount.textContent = remaining;
  }
}

function showGateMessage(message, isError = false) {
  if (!gateMessage) return;
  gateMessage.textContent = message;
  gateMessage.style.color = isError ? "#fb7185" : "#67e8f9";
}

function openStudio() {
  if (gate) gate.style.display = "none";
  if (app) app.style.display = "block";
  document.body.style.overflowY = "auto";
  updateAccessDisplay();
  drawKakashi();
}

function unlockAccess() {
  const entered = normalizeCode(accessCode ? accessCode.value : "");

  if (!entered) {
    showGateMessage("Please enter an access code.", true);
    return;
  }

  /* AREEBA SECRET ACCESS */

  if (entered === AREEBA_CODE) {
    currentAccess = { type: "areeba" };
    clearActiveToken();
    openStudio();
    showAreebaWelcome();
    logEngine("AREEBA MODE ACTIVATED");
    return;
  }

  /* ADMIN ACCESS */

  if (entered === ADMIN_CODE) {
    currentAccess = { type: "admin" };
    clearActiveToken();
    openStudio();
    logEngine("ADMIN ACCESS GRANTED");
    return;
  }

  /* EXISTING ACTIVE TOKEN */

  const active = getActiveToken();

  if (active && active === entered && USER_CODES.includes(active)) {
    if (getTokenUses(active) >= TOKEN_LIMIT) {
      clearActiveToken();
    } else {
      currentAccess = { type: "token", code: active };
      openStudio();
      return;
    }
  }

  /* NEW TOKEN */

  if (USER_CODES.includes(entered)) {
    if (getTokenUses(entered) >= TOKEN_LIMIT) {
      showGateMessage("This token has already been fully used.", true);
      return;
    }

    setActiveToken(entered);
    currentAccess = { type: "token", code: entered };
    openStudio();
    logEngine("TOKEN ACCEPTED");
    return;
  }

  showGateMessage("Invalid code. Please check and try again.", true);
}

/* ---------- GENERATION PERMISSION ---------- */

function authorizeGeneration(kind) {
  if (!currentAccess) {
    return { allowed: false, message: "Please unlock access first." };
  }

  if (currentAccess.type === "admin" ||
      currentAccess.type === "areeba") {
    return { allowed: true, type: currentAccess.type };
  }

  if (currentAccess.type === "free") {
    if (kind !== "image") {
      return {
        allowed: false,
        message: "Free access is only for one image generation."
      };
    }

    if (getFreeUsed()) {
      return {
        allowed: false,
        message: "Your free image has already been used. Enter a token."
      };
    }

    return { allowed: true, type: "free" };
  }

  if (currentAccess.type === "token") {
    const used = getTokenUses(currentAccess.code);

    if (used >= TOKEN_LIMIT) {
      clearActiveToken();
      currentAccess = null;
      return {
        allowed: false,
        message: "This token is finished. Please enter another token."
      };
    }

    return {
      allowed: true,
      type: "token",
      code: currentAccess.code
    };
  }

  return { allowed: false, message: "Access not available." };
}

/* Only call this after a generation has succeeded. */

function commitGeneration(permission) {
  if (!permission || !permission.allowed) return;

  if (permission.type === "admin" ||
      permission.type === "areeba") {
    return;
  }

  if (permission.type === "free") {
    setFreeUsed();
    currentAccess = null;
    updateAccessDisplay();
    return;
  }

  if (permission.type === "token") {
    updateTokenUses(permission.code, 1);

    if (getTokenUses(permission.code) >= TOKEN_LIMIT) {
      clearActiveToken();
      currentAccess = null;
      if (gateMessage) {
        gateMessage.textContent =
          "Token finished. Enter another token for more generations.";
      }
    }

    updateAccessDisplay();
  }
}

/* ---------- ENGINE LOG ---------- */

function logEngine(message) {
  if (!engineLog) return;

  const time = new Date().toLocaleTimeString();
  const line = "[" + time + "] " + message;

  engineLog.textContent +=
    (engineLog.textContent ? "\n" : "") + line;

  engineLog.scrollTop = engineLog.scrollHeight;
}

function setEngineStatus(message, progress) {
  if (engineStatus) engineStatus.textContent = message;

  if (engineProgress && Number.isFinite(progress)) {
    engineProgress.value = Math.max(0, Math.min(100, progress));
  }
}

/* ---------- KAKASHI SHOWCASE ---------- */

const KAKASHI_ART = [
"                 /\\       /\\",
"              __/  \\_____/  \\__",
"            /                   \\",
"          /   SILVER SPIKY HAIR   \\",
"         /_________________________\\",
"         |       KONOHA             |",
"         |        LEAF              |",
"         |_________________________|",
"          \\    ◉             ◉    /",
"           \\    BLUE     RED     /",
"            |      EYES          |",
"            |  _______________   |",
"            | /               \\  |",
"            | |   FACE MASK    |  |",
"            | |_______________|  |",
"             \\                 /",
"              \\_______________/",
"                 /  | |  \\",
"                /___| |___\\"
];

function drawKakashi() {
  if (!kakashiPortrait) return;

  const colors = [
    "#d1d5db", "#c4b5fd", "#9ca3af",
    "#22d3ee", "#ef4444", "#e5e7eb"
  ];

  kakashiPortrait.innerHTML = "";

  KAKASHI_ART.forEach((line, index) => {
    const span = document.createElement("span");

    span.textContent = line + "\n";
    span.style.color = colors[index % colors.length];

    if (index === 8 || index === 9) {
      span.style.textShadow = "0 0 8px #ef4444";
    }

    kakashiPortrait.appendChild(span);
  });

  kakashiPortrait.style.display = "block";

  if (asciiOutput) asciiOutput.style.display = "none";
  if (placeholder) placeholder.style.display = "none";
}

/* ---------- DISPLAY HELPERS ---------- */

function showAscii(rows) {
  if (!asciiOutput) return;

  asciiOutput.textContent = rows.join("\n");
  asciiOutput.style.display = "block";

  if (kakashiPortrait) kakashiPortrait.style.display = "none";
  if (placeholder) placeholder.style.display = "none";

  currentRows = rows;
}

function showPlaceholder() {
  if (asciiOutput) {
    asciiOutput.style.display = "none";
    asciiOutput.textContent = "";
  }

  if (kakashiPortrait) kakashiPortrait.style.display = "block";
  if (placeholder) placeholder.style.display = "none";
}

function setOutputMessage(message) {
  if (outputStatus) outputStatus.textContent = message;
  if (accessType && currentAccess) {
    accessType.textContent = currentAccess.type.toUpperCase();
  }
}

/* ---------- IMAGE TO ASCII ---------- */

const ASCII_CHARS = "@%#*+=-:. ";

function imageToRows(image, maxWidth = 150) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  const ratio = image.height / image.width;
  const width = Math.min(maxWidth, image.width);
  const height = Math.max(1, Math.floor(width * ratio * 0.48));

  canvas.width = width;
  canvas.height = height;

  context.drawImage(image, 0, 0, width, height);

  const pixels = context.getImageData(0, 0, width, height).data;
  const rows = [];

  for (let y = 0; y < height; y++) {
    let row = "";

    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;

      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];

      const brightness =
        0.299 * red + 0.587 * green + 0.114 * blue;

      const charIndex = Math.floor(
        (brightness / 255) * (ASCII_CHARS.length - 1)
      );

      row += ASCII_CHARS[charIndex];
    }

    rows.push(row);
  }

  return rows;
}

/* ---------- IMAGE LOADING ---------- */

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load this image."));
    };

    image.src = url;
  });
}

async function generateImage(file) {
  const permission = authorizeGeneration("image");

  if (!permission.allowed) {
    setOutputMessage(permission.message);
    logEngine(permission.message);
    return;
  }

  if (isProcessing) return;

  isProcessing = true;
  if (convertBtn) convertBtn.disabled = true;

  try {
    setEngineStatus("Loading image...", 10);
    logEngine("IMAGE PROCESSING STARTED");

    const image = await loadImageFile(file);
    currentImage = image;

    setEngineStatus("Analyzing image pixels...", 35);
    logEngine("IMAGE LOADED");

    await new Promise(resolve => setTimeout(resolve, 80));

    const rows = imageToRows(image);

    if (!rows.length || !rows.some(row => row.trim())) {
      throw new Error("Could not create ASCII output.");
    }

    setEngineStatus("Rendering ASCII artwork...", 75);
    logEngine("PIXEL CONVERSION COMPLETE");

    showAscii(rows);

    setEngineStatus("Generation complete", 100);
    setOutputMessage("Image generation successful.");

    commitGeneration(permission);

    logEngine("IMAGE GENERATION SUCCESSFUL");
  } catch (error) {
    setOutputMessage(error.message || "Image generation failed.");
    logEngine("ERROR: " + error.message);
  } finally {
    isProcessing = false;
    if (convertBtn) convertBtn.disabled = false;
    updateAccessDisplay();
  }
                    }
   
/* ==========================================
   DADUANA STUDIO
   MAIN JAVASCRIPT — PART 2 OF 2
========================================== */

/* ---------- FREE FIRST GENERATION ---------- */

if (unlockBtn) {
  unlockBtn.addEventListener("click", function (event) {
    if (accessCode && !accessCode.value.trim()) {
      event.preventDefault();

      if (getFreeUsed()) {
        showGateMessage(
          "Your free image has been used. Enter a token to continue.",
          true
        );
        return;
      }

      currentAccess = { type: "free" };
      openStudio();
      logEngine("FREE IMAGE ACCESS ACTIVATED");
      return;
    }

    unlockAccess();
  });
}

if (accessCode) {
  accessCode.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      unlockBtn?.click();
    }
  });
}

/* ---------- FILE TYPE TABS ---------- */

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", function () {
    document.querySelectorAll(".tab").forEach(item => {
      item.classList.remove("active");
    });

    this.classList.add("active");

    currentKind = this.dataset.kind === "video" ? "video" : "image";

    if (mediaFile) {
      mediaFile.value = "";

      if (currentKind === "video") {
        mediaFile.accept = "video/*";
        if (fileTypes) {
          fileTypes.textContent = "Supported: MP4, WebM and supported browser video formats.";
        }
      } else {
        mediaFile.accept = "image/*";
        if (fileTypes) {
          fileTypes.textContent = "Supported: JPG, PNG, WEBP and other browser-supported images.";
        }
      }
    }

    currentFile = null;

    if (fileInfo) {
      fileInfo.textContent = "No file selected.";
    }

    if (convertBtn) {
      convertBtn.disabled = true;
    }

    setOutputMessage(
      currentKind === "video"
        ? "Select a video to begin."
        : "Select an image to begin."
    );
  });
});

/* ---------- FILE SELECTION ---------- */

if (mediaFile) {
  mediaFile.addEventListener("change", function () {
    const file = this.files && this.files[0];

    currentFile = file || null;

    if (!file) {
      if (fileInfo) fileInfo.textContent = "No file selected.";
      if (convertBtn) convertBtn.disabled = true;
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");

    if (currentKind === "image" && !isImage) {
      setOutputMessage("Please choose an image file.");
      this.value = "";
      currentFile = null;
      return;
    }

    if (currentKind === "video" && !isVideo) {
      setOutputMessage("Please choose a video file.");
      this.value = "";
      currentFile = null;
      return;
    }

    if (fileInfo) {
      fileInfo.textContent =
        file.name + " • " + (file.size / (1024 * 1024)).toFixed(2) + " MB";
    }

    if (convertBtn) {
      convertBtn.disabled = false;
    }

    setOutputMessage("File ready. Press Generate.");
    logEngine("FILE SELECTED: " + file.name);
  });
}

/* ---------- VIDEO HELPERS ---------- */

function waitForVideo(video) {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 2) {
      resolve();
      return;
    }

    const loaded = () => {
      cleanup();
      resolve();
    };

    const failed = () => {
      cleanup();
      reject(new Error("Video could not be loaded."));
    };

    const cleanup = () => {
      video.removeEventListener("loadeddata", loaded);
      video.removeEventListener("error", failed);
    };

    video.addEventListener("loadeddata", loaded, { once: true });
    video.addEventListener("error", failed, { once: true });
  });
}

function seekVideo(video, time) {
  return new Promise(resolve => {
    const target = Math.max(
      0,
      Math.min(time, Math.max(0, video.duration - 0.05))
    );

    if (Math.abs(video.currentTime - target) < 0.02) {
      resolve();
      return;
    }

    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };

    video.addEventListener("seeked", done, { once: true });
    video.currentTime = target;
  });
}

function videoFrameToRows(video) {
  return imageToRows(video, 105);
}

function drawRowsOnCanvas(context, rows, width, height) {
  context.fillStyle = "#05030a";
  context.fillRect(0, 0, width, height);

  const fontSize = Math.max(5, Math.floor(width / 125));
  const lineHeight = fontSize * 1.15;

  context.font = fontSize + "px monospace";
  context.textBaseline = "top";
  context.fillStyle = "#e9d5ff";

  const totalHeight = rows.length * lineHeight;
  const startY = Math.max(0, (height - totalHeight) / 2);

  rows.forEach((line, index) => {
    context.fillText(line, 8, startY + index * lineHeight);
  });
}

/* ---------- VIDEO GENERATION ---------- */

async function generateVideo(file) {
  const permission = authorizeGeneration("video");

  if (!permission.allowed) {
    setOutputMessage(permission.message);
    logEngine(permission.message);
    return;
  }

  if (isProcessing) return;

  if (!sourceVideo) {
    setOutputMessage("Video engine is unavailable.");
    return;
  }

  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    setOutputMessage(
      "Video recording is not supported by this browser. Try a recent Chrome version."
    );
    return;
  }

  isProcessing = true;
  videoGenerationCommitted = false;

  if (convertBtn) convertBtn.disabled = true;

  const url = URL.createObjectURL(file);

  try {
    setEngineStatus("Loading video...", 5);
    logEngine("VIDEO PROCESSING STARTED");

    sourceVideo.src = url;
    sourceVideo.muted = true;
    sourceVideo.playsInline = true;
    sourceVideo.preload = "auto";

    await waitForVideo(sourceVideo);

    const duration = Math.min(sourceVideo.duration || 0, 20);

    if (!duration || !Number.isFinite(duration)) {
      throw new Error("This video has no readable duration.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 600;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not create the video rendering surface.");
    }

    const stream = canvas.captureStream(8);
    const mimeTypes = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];

    const mimeType = mimeTypes.find(type =>
      MediaRecorder.isTypeSupported(type)
    );

    videoRecorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    recordedChunks = [];

    videoRecorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    const recorderFinished = new Promise(resolve => {
      videoRecorder.onstop = resolve;
    });

    videoRecorder.start();

    const frameStep = 0.25;
    const totalFrames = Math.max(1, Math.ceil(duration / frameStep));

    for (let i = 0; i < totalFrames; i++) {
      if (videoRecorder.state !== "recording") break;

      const time = Math.min(i * frameStep, duration - 0.01);

      await seekVideo(sourceVideo, time);

      const rows = videoFrameToRows(sourceVideo);

      if (!rows.length) {
        throw new Error("Could not process a video frame.");
      }

      currentRows = rows;
      showAscii(rows);
      drawRowsOnCanvas(context, rows, canvas.width, canvas.height);

      if (!videoGenerationCommitted) {
        commitGeneration(permission);
        videoGenerationCommitted = true;
      }

      const progress = Math.round(((i + 1) / totalFrames) * 90) + 5;

      setEngineStatus(
        "Converting video frame " + (i + 1) + " of " + totalFrames,
        progress
      );

      logEngine("FRAME " + (i + 1) + " PROCESSED");

      await new Promise(resolve => setTimeout(resolve, 120));
    }

    if (videoRecorder.state === "recording") {
      videoRecorder.stop();
    }

    await recorderFinished;

    if (!recordedChunks.length) {
      throw new Error("Video export did not produce a recording.");
    }

    videoStream = new Blob(recordedChunks, {
      type: videoRecorder.mimeType || "video/webm"
    });

    setEngineStatus("Video conversion complete", 100);
    setOutputMessage("Video ASCII conversion successful.");
    logEngine("VIDEO GENERATION COMPLETE");

  } catch (error) {
    if (videoRecorder && videoRecorder.state === "recording") {
      videoRecorder.stop();
    }

    setOutputMessage(error.message || "Video generation failed.");
    logEngine("VIDEO ERROR: " + error.message);

  } finally {
    isProcessing = false;

    if (convertBtn) convertBtn.disabled = false;

    sourceVideo.pause();
    URL.revokeObjectURL(url);

    updateAccessDisplay();
  }
}

/* ---------- GENERATE BUTTON ---------- */

if (convertBtn) {
  convertBtn.addEventListener("click", function () {
    if (!currentFile) {
      setOutputMessage("Please select a file first.");
      return;
    }

    if (currentKind === "image") {
      generateImage(currentFile);
    } else {
      generateVideo(currentFile);
    }
  });
}

/* ---------- TXT EXPORT ---------- */

function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportText() {
  if (!currentRows.length) {
    setOutputMessage("Generate something before exporting.");
    return;
  }

  const text = currentRows.join("\n");

  downloadFile(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
    "Daduana-Studio-ASCII.txt"
  );

  logEngine("TXT EXPORT COMPLETE");
}

if ($("saveTxtBtn")) {
  $("saveTxtBtn").addEventListener("click", exportText);
}

/* ---------- PNG EXPORT ---------- */

function exportPNG() {
  if (!currentRows.length) {
    setOutputMessage("Generate something before exporting.");
    return;
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  const fontSize = 10;
  const lineHeight = 12;
  const charWidth = 6;

  const longest = Math.max(
    ...currentRows.map(row => row.length),
    1
  );

  canvas.width = Math.min(3000, longest * charWidth + 30);
  canvas.height = Math.min(5000, currentRows.length * lineHeight + 30);

  context.fillStyle = "#05030a";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.font = fontSize + "px monospace";
  context.textBaseline = "top";
  context.fillStyle = "#e9d5ff";

  currentRows.forEach((row, index) => {
    context.fillText(row, 15, 15 + index * lineHeight);
  });

  canvas.toBlob(blob => {
    if (!blob) {
      setOutputMessage("PNG export failed.");
      return;
    }

    downloadFile(blob, "Daduana-Studio-ASCII.png");
    logEngine("PNG EXPORT COMPLETE");
  }, "image/png");
}

if ($("savePngBtn")) {
  $("savePngBtn").addEventListener("click", exportPNG);
}

if ($("exportImageBtn")) {
  $("exportImageBtn").addEventListener("click", exportPNG);
}

/* ---------- VIDEO EXPORT ---------- */

function exportVideo() {
  if (!videoStream) {
    setOutputMessage("Convert a video first.");
    return;
  }

  downloadFile(videoStream, "Daduana-Studio-ASCII.webm");
  logEngine("VIDEO FILE EXPORTED");
}

if ($("saveVideoBtn")) {
  $("saveVideoBtn").addEventListener("click", exportVideo);
}

if ($("exportVideoBtn")) {
  $("exportVideoBtn").addEventListener("click", exportVideo);
}

/* ---------- CLEAR OUTPUT ---------- */

function clearOutput() {
  currentRows = [];
  currentImage = null;
  videoStream = null;

  if (asciiOutput) {
    asciiOutput.textContent = "";
    asciiOutput.style.display = "none";
  }

  if (kakashiPortrait) {
    kakashiPortrait.style.display = "block";
  }

  if (placeholder) {
    placeholder.style.display = "none";
  }

  if (mediaFile) mediaFile.value = "";
  currentFile = null;

  if (fileInfo) fileInfo.textContent = "No file selected.";
  if (convertBtn) convertBtn.disabled = true;

  setEngineStatus("Engine ready", 0);
  setOutputMessage("Workspace cleared.");
  logEngine("WORKSPACE CLEARED");
}

if ($("clearBtn")) {
  $("clearBtn").addEventListener("click", clearOutput);
}

/* ---------- FULLSCREEN ---------- */

if ($("fullscreenBtn")) {
  $("fullscreenBtn").addEventListener("click", async function () {
    const target = stage || document.documentElement;

    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      setOutputMessage("Fullscreen is not available.");
    }
  });
}

/* ---------- PLAYBACK CONTROLS ---------- */

if ($("playBtn")) {
  $("playBtn").addEventListener("click", function () {
    if (!sourceVideo || !sourceVideo.src) {
      setOutputMessage("Select and convert a video first.");
      return;
    }

    if (sourceVideo.paused) {
      sourceVideo.play().catch(() => {
        setOutputMessage("Video playback could not start.");
      });

      this.textContent = "Pause";
    } else {
      sourceVideo.pause();
      this.textContent = "Play";
    }
  });
}

if ($("restartBtn")) {
  $("restartBtn").addEventListener("click", function () {
    if (!sourceVideo || !sourceVideo.src) return;

    sourceVideo.currentTime = 0;
    sourceVideo.play().catch(() => {});
  });
}

if ($("progress") && sourceVideo) {
  sourceVideo.addEventListener("timeupdate", function () {
    if (!sourceVideo.duration) return;

    $("progress").value =
      (sourceVideo.currentTime / sourceVideo.duration) * 100;

    if ($("timeLabel")) {
      $("timeLabel").textContent =
        sourceVideo.currentTime.toFixed(1) +
        "s / " +
        sourceVideo.duration.toFixed(1) +
        "s";
    }
  });

  $("progress").addEventListener("input", function () {
    if (!sourceVideo.duration) return;

    sourceVideo.currentTime =
      (Number(this.value) / 100) * sourceVideo.duration;
  });
}

if ($("audioToggle") && sourceVideo) {
  $("audioToggle").addEventListener("click", function () {
    sourceVideo.muted = !sourceVideo.muted;
    this.textContent = sourceVideo.muted ? "Audio Off" : "Audio On";
  });
}

/* ---------- AREEBA WELCOME ---------- */

function showAreebaWelcome() {
  const overlay = $("areebaWelcome");

  if (!overlay) return;

  overlay.style.display = "flex";
  overlay.classList.add("show");

  startFireworks();

  logEngine("SPECIAL AREEBA WELCOME ACTIVATED");
}

if ($("closeAreebaWelcome")) {
  $("closeAreebaWelcome").addEventListener("click", function () {
    const overlay = $("areebaWelcome");

    if (overlay) {
      overlay.style.display = "none";
      overlay.classList.remove("show");
    }

    stopFireworks();
  });
}

/* ---------- FIREWORKS ---------- */

function startFireworks() {
  if (!fxCanvas) return;

  const context = fxCanvas.getContext("2d");
  if (!context) return;

  fxCanvas.width = window.innerWidth * devicePixelRatio;
  fxCanvas.height = window.innerHeight * devicePixelRatio;

  context.scale(devicePixelRatio, devicePixelRatio);

  const width = window.innerWidth;
  const height = window.innerHeight;

  fireworksParticles = [];

  function burst(x, y) {
    const colors = [
      "#ec4899",
      "#c084fc",
      "#22d3ee",
      "#facc15",
      "#fb7185"
    ];

    for (let i = 0; i < 65; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 5;

      fireworksParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: colors[
          Math.floor(Math.random() * colors.length)
        ],
        size: 1 + Math.random() * 3
      });
    }
  }

  function frame() {
    context.clearRect(0, 0, width, height);

    if (Math.random() < 0.055) {
      burst(
        Math.random() * width,
        Math.random() * height * 0.65
      );
    }

    fireworksParticles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.035;
      particle.life -= 0.009;

      context.globalAlpha = Math.max(0, particle.life);
      context.fillStyle = particle.color;
      context.beginPath();

      context.arc(
        particle.x,
        particle.y,
        particle.size,
        0,
        Math.PI * 2
      );

      context.fill();
    });

    context.globalAlpha = 1;

    fireworksParticles = fireworksParticles.filter(
      particle => particle.life > 0
    );

    fireworksFrame = requestAnimationFrame(frame);
  }

  burst(width * 0.5, height * 0.35);
  burst(width * 0.25, height * 0.45);
  burst(width * 0.75, height * 0.45);

  frame();
}

function stopFireworks() {
  if (fireworksFrame) {
    cancelAnimationFrame(fireworksFrame);
    fireworksFrame = null;
  }

  if (fxCanvas) {
    const context = fxCanvas.getContext("2d");

    if (context) {
      context.clearRect(
        0,
        0,
        fxCanvas.width,
        fxCanvas.height
      );
    }
  }

  fireworksParticles = [];
}

/* ---------- INITIALIZATION ---------- */

function initializeStudio() {
  if (app) app.style.display = "none";

  if (gate) gate.style.display = "flex";

  if (convertBtn) convertBtn.disabled = true;

  if (fileTypes) {
    fileTypes.textContent =
      "Supported image formats: JPG, PNG, WEBP.";
  }

  if (fileInfo) {
    fileInfo.textContent = "No file selected.";
  }

  if (engineStatus) {
    engineStatus.textContent = "Engine ready";
  }

  if (engineProgress) {
    engineProgress.value = 0;
  }

  if (engineLog) {
    engineLog.textContent = "DADUANA STUDIO ENGINE INITIALIZED";
  }

  if (accessCode) {
    accessCode.value = "";
  }

  if (placeholder) {
    placeholder.style.display = "none";
  }

  if (asciiOutput) {
    asciiOutput.style.display = "none";
  }

  if (kakashiPortrait) {
    kakashiPortrait.style.display = "block";
  }

  drawKakashi();

  document.body.style.overflowY = "auto";

  logEngine("SYSTEM READY");
}

window.addEventListener("beforeunload", function () {
  stopFireworks();

  if (videoRecorder && videoRecorder.state === "recording") {
    videoRecorder.stop();
  }
});

window.addEventListener("resize", function () {
  if (fxCanvas && fireworksFrame) {
    fxCanvas.width = window.innerWidth * devicePixelRatio;
    fxCanvas.height = window.innerHeight * devicePixelRatio;
  }
});

initializeStudio();

/* ==========================================
   END OF DADUANA STUDIO JAVASCRIPT
========================================== */
         
