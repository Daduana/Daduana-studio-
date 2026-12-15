
/* =========================================
   DADUANA STUDIO
   COMPLETE JAVASCRIPT — PART 1 OF 3
========================================= */

(() => {
  "use strict";

  /* =======================================
     ELEMENTS
  ======================================= */

  const $ = (id) => document.getElementById(id);

  const gate = $("gate");
  const app = $("app");
  const accessCode = $("accessCode");
  const unlockBtn = $("unlockBtn");
  const gateMessage = $("gateMessage");

  const accessLabel = $("accessLabel");
  const usageStatus = $("usageStatus");
  const remainingCount = $("remainingCount");
  const changeAccessBtn = $("changeAccessBtn");

  const mediaFile = $("mediaFile");
  const fileInfo = $("fileInfo");
  const fileTypes = $("fileTypes");
  const detailSelect = $("detailSelect");
  const contrastRange = $("contrastRange");
  const brightnessRange = $("brightnessRange");

  const convertBtn = $("convertBtn");
  const generationMessage = $("generationMessage");

  const stage = $("stage");
  const placeholder = $("placeholder");
  const kakashiPortrait = $("kakashiPortrait");
  const asciiOutput = $("asciiOutput");
  const renderCanvas = $("renderCanvas");

  const sourceVideo = $("sourceVideo");
  const playBtn = $("playBtn");
  const progress = $("progress");
  const timeLabel = $("timeLabel");
  const audioToggle = $("audioToggle");

  const restartBtn = $("restartBtn");
  const clearBtn = $("clearBtn");
  const saveTxtBtn = $("saveTxtBtn");
  const savePngBtn = $("savePngBtn");
  const saveVideoBtn = $("saveVideoBtn");

  const fullscreenBtn = $("fullscreenBtn");
  const exportImageBtn = $("exportImageBtn");
  const exportVideoBtn = $("exportVideoBtn");

  const accessType = $("accessType");
  const outputStatus = $("outputStatus");
  const adminControls = $("adminControls");
  const adminAccent = $("adminAccent");
  const resetAccentBtn = $("resetAccentBtn");

  const engineStatus = $("engineStatus");
  const engineProgress = $("engineProgress");
  const engineLog = $("engineLog");

  const areebaWelcome = $("areebaWelcome");
  const closeAreebaWelcome = $("closeAreebaWelcome");

  /* =======================================
     ACCESS CODES
  ======================================= */

  const ADMIN_CODE = "KHANDANI";
  const AREEBA_CODE = "I AM AREEBA";

  const USER_CODES = [
    "DX7K-92PM-4QWA","N8TR-5VQ2-7LXC","M4KP-93WD-6RTA",
    "Q2VN-8J5C-9HLM","7FWD-3RKP-8XAZ","N9HC-2T8M-5VQB",
    "P6LX-4KQ9-7WNR","3JVA-7M5X-9QDP","T5QK-9B2N-6HWC",
    "R8MD-6X3P-9KVA","W2CN-5L9Q-7TRJ","H7XP-3V4K-8MQD",
    "4KRM-8N2T-6XVP","V9QJ-5D7C-8LXA","C6TW-2P8M-7RKN",
    "8MZP-4H6V-9QJD","L3XN-7K9R-6WQC","D5VA-8Q2M-9JTP",
    "Y4RK-9C3W-6NMX","2PHT-6V8J-9KQD","A7MX-4R9T-2KWP",
    "B6QN-8D3V-5LJX","C9RP-2W7K-4MHT","D3VK-6X8Q-9NJA",
    "E5TW-7P2M-8RKC","F8JL-3Q6N-5VXA","G2WD-9K4R-7MPC",
    "H6VN-5T8J-3QXL","J9KP-4M2W-6RDA","K3XR-7N5Q-8VJC",
    "L8QM-2D6T-9WPA","M5JC-8R3V-4XQN","N2WK-6P9D-7TLA",
    "P4VX-3J8M-5QRC","Q7DA-9L2K-6WNP","R3MT-5X8V-2JQC",
    "S9KP-4N6W-7DLA","T2QX-8M5R-3VJC","V6WL-9P3K-4DNT",
    "W8RJ-2K7M-5XQA","X4NC-6V9T-3PLD","Y7MP-5Q2R-8KJW",
    "Z3VK-9D4N-6XPA","A8QJ-2M5T-7RKC","B4LX-9W3P-6NVD",
    "C7TN-5K2R-8JQM","D9WP-3V6X-4KLA","E2RM-8Q5J-7NVC",
    "F6KD-4X9P-2WTA","G8VN-3J5Q-9MRC","H4PX-7T2K-6WNA"
  ];

  /* =======================================
     STORAGE
  ======================================= */

  const STORAGE = {
    freeUsed: "daduana_free_used_v2",
    usedCodes: "daduana_used_codes_v2",
    tokenBalances: "daduana_token_balances_v2",
    activeToken: "daduana_active_token_v2",
    accent: "daduana_accent_v2"
  };

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function readJSON(key, fallback) {
    try {
      return JSON.parse(readStorage(key, JSON.stringify(fallback)));
    } catch (error) {
      return fallback;
    }
  }

  let usedCodes = readJSON(STORAGE.usedCodes, []);
  let tokenBalances = readJSON(STORAGE.tokenBalances, {});
  let freeUsed = readStorage(STORAGE.freeUsed, "false") === "true";

  let activeToken = readStorage(STORAGE.activeToken, "");
  let activeMode = "none";
  let activeCode = "";
  let remainingTokens = 0;

  let selectedKind = "image";
  let selectedFile = null;
  let currentImageText = "";
  let currentFrames = [];
  let currentFrameIndex = 0;
  let animationTimer = null;
  let videoDuration = 0;
  let isPlaying = false;
  let isGenerating = false;
  let lastOutputKind = "";

  /* =======================================
     GENERAL HELPERS
  ======================================= */

  function setMessage(element, message, color) {
    if (!element) return;
    element.textContent = message;
    if (color) element.style.color = color;
  }

  function log(message) {
    if (!engineLog) return;

    const time = new Date().toLocaleTimeString();
    const line = `[${time}] ${message}`;

    engineLog.textContent +=
      (engineLog.textContent ? "\n" : "") + line;

    engineLog.scrollTop = engineLog.scrollHeight;
  }

  function setEngineProgress(value, status) {
    const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

    if (engineProgress) {
      engineProgress.style.width = safeValue + "%";
    }

    if (engineStatus && status) {
      engineStatus.textContent = status;
    }
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return String(mins).padStart(2, "0") + ":" +
      String(secs).padStart(2, "0");
  }

  function normalizeCode(value) {
    return String(value || "").trim().toUpperCase();
  }

  function saveTokenData() {
    writeStorage(STORAGE.usedCodes, JSON.stringify(usedCodes));
    writeStorage(STORAGE.tokenBalances, JSON.stringify(tokenBalances));
  }

  /* =======================================
     ACCESS DISPLAY
  ======================================= */

  function updateAccessDisplay() {
    if (accessLabel) {
      accessLabel.textContent =
        activeMode === "admin" ? "ADMIN ACCESS" :
        activeMode === "areeba" ? "AREEBA MODE" :
        activeMode === "token" ? "TOKEN ACCESS" :
        activeMode === "free" ? "FREE ACCESS" : "NO ACCESS";
    }

    if (usageStatus) {
      usageStatus.textContent =
        activeMode === "admin" || activeMode === "areeba"
          ? "Unlimited"
          : activeMode === "free"
            ? (freeUsed ? "Free used" : "1 free image")
            : activeMode === "token"
              ? "Token active"
              : "Locked";
    }

    if (remainingCount) {
      remainingCount.textContent =
        activeMode === "admin" || activeMode === "areeba"
          ? "∞"
          : activeMode === "free"
            ? (freeUsed ? "0" : "1")
            : activeMode === "token"
              ? String(remainingTokens)
              : "0";
    }

    if (accessType) {
      accessType.textContent =
        activeMode === "admin" ? "Administrator" :
        activeMode === "areeba" ? "Areeba special access" :
        activeMode === "token" ? "Token generation access" :
        activeMode === "free" ? "Free image access" :
        "No active access";
    }

    if (adminControls) {
      adminControls.classList.toggle("hidden", activeMode !== "admin");
    }
  }

  function showDashboard() {
    if (gate) gate.classList.add("hidden");
    if (app) app.classList.remove("hidden");

    updateAccessDisplay();

    if (activeMode === "admin") {
      log("Administrator access activated.");
    } else if (activeMode === "areeba") {
      log("Areeba special access activated.");
    } else {
      log("Access granted.");
    }
  }

  function showGate() {
    stopPlayback();

    if (app) app.classList.add("hidden");
    if (gate) gate.classList.remove("hidden");

    setMessage(gateMessage, "");
    if (accessCode) {
      accessCode.value = "";
      accessCode.focus();
    }
  }

  /* =======================================
     TOKEN ACTIVATION
  ======================================= */

  function activateToken(code) {
    if (usedCodes.includes(code)) {
      setMessage(gateMessage, "This token code has already been used.");
      return false;
    }

    usedCodes.push(code);
    tokenBalances[code] = 3;

    activeToken = code;
    remainingTokens = 3;
    activeCode = code;
    activeMode = "token";

    writeStorage(STORAGE.activeToken, activeToken);
    saveTokenData();

    return true;
  }

  function restoreTokenAccess() {
    if (!activeToken) return false;

    if (!usedCodes.includes(activeToken)) return false;

    const balance = Number(tokenBalances[activeToken]);

    if (!Number.isFinite(balance) || balance <= 0) {
      return false;
    }

    remainingTokens = balance;
    activeCode = activeToken;
    activeMode = "token";

    return true;
  }

  function activateFreeAccess() {
    if (freeUsed) {
      setMessage(
        gateMessage,
        "Your free image generation has already been used. Enter a token code."
      );
      return false;
    }

    activeMode = "free";
    activeCode = "";
    remainingTokens = 0;

    return true;
  }

  function unlockAccess() {
    const code = normalizeCode(accessCode ? accessCode.value : "");

    setMessage(gateMessage, "");

    if (code === ADMIN_CODE) {
      activeMode = "admin";
      activeCode = ADMIN_CODE;
      remainingTokens = 0;

      showDashboard();
      return;
    }

    if (code === AREEBA_CODE) {
      activeMode = "areeba";
      activeCode = AREEBA_CODE;
      remainingTokens = 0;

      showDashboard();
      showAreebaWelcome();
      return;
    }

    if (code === "") {
      if (activateFreeAccess()) {
        showDashboard();
      }
      return;
    }

    if (USER_CODES.includes(code)) {
      if (activateToken(code)) {
        showDashboard();
      }
      return;
    }

    setMessage(gateMessage, "Invalid code. Please check and try again.");
  }

  /* =======================================
     GENERATION PERMISSION
  ======================================= */

  function canGenerate(kind) {
    if (activeMode === "admin" || activeMode === "areeba") {
      return true;
    }

    if (activeMode === "free") {
      if (kind !== "image") {
        setMessage(
          generationMessage,
          "Free access includes one image generation only."
        );
        return false;
      }

      if (freeUsed) {
        setMessage(generationMessage, "Your free generation has been used.");
        return false;
      }

      return true;
    }

    if (activeMode === "token") {
      if (remainingTokens <= 0) {
        setMessage(generationMessage, "This token has no generations remaining.");
        return false;
      }

      return true;
    }

    setMessage(generationMessage, "Please unlock access first.");
    return false;
  }

  function commitGeneration() {
    if (activeMode === "admin" || activeMode === "areeba") {
      updateAccessDisplay();
      return;
    }

    if (activeMode === "free") {
      freeUsed = true;
      writeStorage(STORAGE.freeUsed, "true");
    } else if (activeMode === "token") {
      remainingTokens = Math.max(0, remainingTokens - 1);

      tokenBalances[activeCode] = remainingTokens;
      saveTokenData();

      if (remainingTokens <= 0) {
        writeStorage(STORAGE.activeToken, "");
        activeToken = "";
      }
    }

    updateAccessDisplay();
  }

  /* =======================================
     SETTINGS
  ======================================= */

  function getSettings() {
    return {
      width: Math.max(
        40,
        Math.min(220, Number(detailSelect?.value) || 140)
      ),
      contrast: Math.max(
        0.5,
        Math.min(2, Number(contrastRange?.value) || 1.2)
      ),
      brightness: Math.max(
        -100,
        Math.min(100, Number(brightnessRange?.value) || 0)
      )
    };
  }

  /* =======================================
     FILE TYPE / MODE
  ======================================= */

  function setKind(kind) {
    selectedKind = kind === "video" ? "video" : "image";

    document.querySelectorAll(".tab").forEach(tab => {
      tab.classList.toggle(
        "active",
        tab.dataset.kind === selectedKind
      );
    });

    if (fileTypes) {
      fileTypes.textContent =
        selectedKind === "video"
          ? "MP4, WEBM and supported video files"
          : "JPG, PNG, WEBP and supported image files";
    }

    if (mediaFile) {
      mediaFile.accept =
        selectedKind === "video"
          ? "video/*"
          : "image/*";
    }

    if (selectedFile) {
      const valid = selectedKind === "video"
        ? selectedFile.type.startsWith("video/")
        : selectedFile.type.startsWith("image/");

      if (!valid) {
        selectedFile = null;
        if (mediaFile) mediaFile.value = "";
        setMessage(fileInfo, "Choose a file for the selected mode.");
      }
    }
  }

  /* =======================================
     AREEBA WELCOME
  ======================================= */

  function showAreebaWelcome() {
    if (!areebaWelcome) return;

    areebaWelcome.classList.remove("hidden");
    startFireworks();
  }

  function hideAreebaWelcome() {
    if (areebaWelcome) {
      areebaWelcome.classList.add("hidden");
    }

    stopFireworks();
  }

  /* =======================================
     PART 2 CONTINUES:
     IMAGE PROCESSING, VIDEO ENGINE,
     PLAYBACK AND EXPORTS
  ======================================= */

/* =========================================
   DADUANA STUDIO
   JAVASCRIPT — PART 2 OF 3
========================================= */

/* =======================================
   IMAGE LOADING
======================================= */

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image."));
    };

    image.src = url;
  });
}

/* =======================================
   IMAGE TO ASCII CONVERSION
======================================= */

const ASCII_CHARS =
  " .'`^\",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

function pixelToCharacter(value) {
  const index = Math.floor(
    (value / 255) * (ASCII_CHARS.length - 1)
  );

  return ASCII_CHARS[
    Math.max(0, Math.min(ASCII_CHARS.length - 1, index))
  ];
}

function createAsciiCanvas(image, settings) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", {
    willReadFrequently: true
  });

  if (!context) {
    throw new Error("Canvas processing is unavailable.");
  }

  const columns = settings.width;
  const aspect = image.height / image.width;

  // Compensates for the height of monospace characters.
  const rows = Math.max(
    1,
    Math.round(columns * aspect * 0.52)
  );

  canvas.width = columns;
  canvas.height = rows;

  context.drawImage(image, 0, 0, columns, rows);

  const imageData = context.getImageData(
    0, 0, columns, rows
  );

  const pixels = imageData.data;
  const lines = [];

  for (let y = 0; y < rows; y++) {
    let line = "";

    for (let x = 0; x < columns; x++) {
      const index = (y * columns + x) * 4;

      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];

      let grey =
        red * 0.299 +
        green * 0.587 +
        blue * 0.114;

      grey = (grey - 128) * settings.contrast + 128;
      grey += settings.brightness;

      grey = Math.max(0, Math.min(255, grey));

      line += pixelToCharacter(grey);
    }

    lines.push(line);
  }

  return {
    text: lines.join("\n"),
    width: columns,
    height: rows
  };
}

/* =======================================
   DISPLAY ASCII OUTPUT
======================================= */

function displayAscii(text) {
  currentImageText = text;

  if (placeholder) {
    placeholder.style.display = "none";
  }

  if (kakashiPortrait) {
    kakashiPortrait.style.display = "none";
  }

  if (asciiOutput) {
    asciiOutput.textContent = text;
    asciiOutput.style.display = "block";
    asciiOutput.scrollTop = 0;
    asciiOutput.scrollLeft = 0;
  }

  if (outputStatus) {
    outputStatus.textContent = "ASCII output ready";
  }

  lastOutputKind = "image";

  if (progress) {
    progress.value = 0;
  }

  if (timeLabel) {
    timeLabel.textContent = "00:00";
  }

  if (playBtn) {
    playBtn.textContent = "▶";
  }
}

/* =======================================
   IMAGE GENERATION
======================================= */

async function generateImage(file) {
  if (!file) {
    throw new Error("Please select an image first.");
  }

  const settings = getSettings();

  log("Loading image...");
  setEngineProgress(10, "LOADING");

  const image = await loadImageFile(file);

  log("Image loaded successfully.");
  setEngineProgress(30, "PROCESSING");

  await wait(100);

  log("Calculating image brightness and contrast.");

  const result = createAsciiCanvas(image, settings);

  setEngineProgress(75, "RENDERING");

  await wait(100);

  displayAscii(result.text);

  log(
    "ASCII conversion complete: " +
    result.width + " columns × " +
    result.height + " rows."
  );

  setEngineProgress(100, "COMPLETE");

  return result;
}

/* =======================================
   VIDEO LOADING
======================================= */

function waitForVideo(video) {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 2) {
      resolve();
      return;
    }

    const onReady = () => {
      cleanup();
      resolve();
    };

    const onError = () => {
      cleanup();
      reject(new Error("The video could not be loaded."));
    };

    const cleanup = () => {
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("loadeddata", onReady, {
      once: true
    });

    video.addEventListener("error", onError, {
      once: true
    });
  });
}

function seekVideo(video, time) {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      cleanup();
      resolve();
    };

    const onError = () => {
      cleanup();
      reject(new Error("Could not read a video frame."));
    };

    const cleanup = () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("seeked", onSeeked, {
      once: true
    });

    video.addEventListener("error", onError, {
      once: true
    });

    try {
      video.currentTime = time;
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

/* =======================================
   VIDEO FRAME CONVERSION
======================================= */

function videoFrameToAscii(video, settings) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", {
    willReadFrequently: true
  });

  if (!context) {
    throw new Error("Video frame processing is unavailable.");
  }

  const columns = settings.width;

  const aspect = video.videoHeight / video.videoWidth;

  const rows = Math.max(
    1,
    Math.round(columns * aspect * 0.52)
  );

  canvas.width = columns;
  canvas.height = rows;

  context.drawImage(video, 0, 0, columns, rows);

  const pixels = context.getImageData(
    0, 0, columns, rows
  ).data;

  const lines = [];

  for (let y = 0; y < rows; y++) {
    let line = "";

    for (let x = 0; x < columns; x++) {
      const index = (y * columns + x) * 4;

      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];

      let grey =
        red * 0.299 +
        green * 0.587 +
        blue * 0.114;

      grey = (grey - 128) * settings.contrast + 128;
      grey += settings.brightness;

      grey = Math.max(0, Math.min(255, grey));

      line += pixelToCharacter(grey);
    }

    lines.push(line);
  }

  return lines.join("\n");
}

/* =======================================
   VIDEO GENERATION
======================================= */

async function generateVideo(file) {
  if (!file) {
    throw new Error("Please select a video first.");
  }

  if (!sourceVideo) {
    throw new Error("Video processing element is missing.");
  }

  stopPlayback();

  currentFrames = [];
  currentFrameIndex = 0;

  const url = URL.createObjectURL(file);

  sourceVideo.pause();
  sourceVideo.removeAttribute("src");
  sourceVideo.load();

  sourceVideo.muted = true;
  sourceVideo.playsInline = true;
  sourceVideo.src = url;

  try {
    log("Loading video source...");
    setEngineProgress(5, "LOADING");

    await waitForVideo(sourceVideo);

    const duration = sourceVideo.duration;

    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error("This video has an invalid duration.");
    }

    videoDuration = duration;

    const settings = getSettings();

    // Keep processing reasonable on mobile devices.
    const frameRate = 3;
    const maxFrames = 60;

    const frameCount = Math.min(
      maxFrames,
      Math.max(2, Math.ceil(duration * frameRate))
    );

    log("Video loaded: " + formatTime(duration));
    log("Preparing " + frameCount + " frames.");

    for (let i = 0; i < frameCount; i++) {
      const time = Math.min(
        duration - 0.01,
        i / frameRate
      );

      await seekVideo(sourceVideo, Math.max(0, time));

      const frameText = videoFrameToAscii(
        sourceVideo,
        settings
      );

      currentFrames.push(frameText);

      const percentage = 10 +
        Math.round(((i + 1) / frameCount) * 80);

      setEngineProgress(
        percentage,
        "FRAME " + (i + 1) + "/" + frameCount
      );

      if ((i + 1) % 10 === 0 || i + 1 === frameCount) {
        log(
          "Processed frame " +
          (i + 1) + " of " + frameCount
        );
      }

      await wait(0);
    }

    if (!currentFrames.length) {
      throw new Error("No video frames were generated.");
    }

    currentFrameIndex = 0;

    displayVideoFrame(0);

    lastOutputKind = "video";

    if (progress) {
      progress.min = 0;
      progress.max = currentFrames.length - 1;
      progress.value = 0;
    }

    if (timeLabel) {
      timeLabel.textContent =
        "00:00 / " + formatTime(duration);
    }

    if (outputStatus) {
      outputStatus.textContent =
        currentFrames.length + " ASCII video frames ready";
    }

    log("Video conversion completed successfully.");
    setEngineProgress(100, "COMPLETE");

  } finally {
    URL.revokeObjectURL(url);
  }
}

/* =======================================
   VIDEO FRAME DISPLAY
======================================= */

function displayVideoFrame(index) {
  if (!currentFrames.length) return;

  currentFrameIndex = Math.max(
    0,
    Math.min(currentFrames.length - 1, index)
  );

  displayAscii(currentFrames[currentFrameIndex]);

  lastOutputKind = "video";

  if (progress) {
    progress.value = currentFrameIndex;
  }

  if (timeLabel) {
    const currentTime =
      currentFrameIndex / 3;

    timeLabel.textContent =
      formatTime(currentTime) +
      " / " +
      formatTime(videoDuration);
  }
}

/* =======================================
   VIDEO PLAYBACK
======================================= */

function stopPlayback() {
  if (animationTimer !== null) {
    clearInterval(animationTimer);
    animationTimer = null;
  }

  isPlaying = false;

  if (playBtn) {
    playBtn.textContent = "▶";
  }
}

function playAnimation() {
  if (!currentFrames.length) {
    setMessage(
      generationMessage,
      "Generate a video first to use playback."
    );
    return;
  }

  if (isPlaying) {
    stopPlayback();
    return;
  }

  if (currentFrameIndex >= currentFrames.length - 1) {
    currentFrameIndex = 0;
  }

  isPlaying = true;

  if (playBtn) {
    playBtn.textContent = "Ⅱ";
  }

  animationTimer = setInterval(() => {
    if (currentFrameIndex >= currentFrames.length - 1) {
      stopPlayback();
      return;
    }

    displayVideoFrame(currentFrameIndex + 1);
  }, 1000 / 3);
}

/* =======================================
   PART 3 CONTINUES:
   EXPORTS, ADMIN COLOR SETTINGS,
   FIREWORKS, EVENTS AND INITIALIZATION
======================================= */
       /* DADUANA STUDIO
   JAVASCRIPT — PART 3 OF 3
*/

  // ---------- DOWNLOAD HELPERS ----------

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function getExportText() {
    if (lastOutputKind === "video" && currentFrames.length) {
      return currentFrames[currentFrameIndex] || currentFrames[0];
    }
    return currentImageText || "";
  }

  function exportText() {
    const output = getExportText();
    if (!output) {
      showMessage(generationMessage, "Generate something before exporting.", "error");
      return;
    }

    downloadBlob(
      new Blob([output], { type: "text/plain;charset=utf-8" }),
      "daduana-studio.txt"
    );
  }

  // ---------- 16:10 CANVAS RENDERING ----------

  function renderTextToCanvas(ctx, text, width, height) {
    ctx.fillStyle = "#080812";
    ctx.fillRect(0, 0, width, height);

    const lines = String(text || "").split("\n");
    if (!lines.length) return;

    const longest = Math.max(1, ...lines.map(line => line.length));
    const fontSize = Math.max(
      5,
      Math.min(
        24,
        (width * 0.92) / (longest * 0.62),
        (height * 0.88) / (lines.length * 1.25)
      )
    );

    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = "top";
    ctx.fillStyle = "#e9e5ff";

    const lineHeight = fontSize * 1.25;
    const totalHeight = lines.length * lineHeight;
    const startY = Math.max(10, (height - totalHeight) / 2);

    lines.forEach((line, index) => {
      const lineWidth = ctx.measureText(line).width;
      const x = Math.max(10, (width - lineWidth) / 2);
      ctx.fillText(line, x, startY + index * lineHeight);
    });
  }

  function exportPNG() {
    const output = getExportText();

    if (!output) {
      showMessage(generationMessage, "Generate something before exporting.", "error");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;

    const ctx = canvas.getContext("2d");
    renderTextToCanvas(ctx, output, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      if (!blob) {
        showMessage(generationMessage, "PNG export failed.", "error");
        return;
      }

      downloadBlob(blob, "daduana-studio.png");
    }, "image/png");
  }

  // ---------- VIDEO EXPORT ----------

  async function exportWEBM() {
    if (!currentFrames.length) {
      showMessage(generationMessage, "Generate a video first.", "error");
      return;
    }

    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      showMessage(generationMessage, "Video export is not supported by this browser.", "error");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;

    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(3);

    let recorder;

    try {
      recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : ""
      });
    } catch (error) {
      stream.getTracks().forEach(track => track.stop());
      showMessage(generationMessage, "Your browser cannot create this video.", "error");
      return;
    }

    const chunks = [];

    recorder.ondataavailable = event => {
      if (event.data && event.data.size) chunks.push(event.data);
    };

    recorder.onerror = () => {
      stream.getTracks().forEach(track => track.stop());
      showMessage(generationMessage, "Video export failed.", "error");
    };

    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());

      if (!chunks.length) {
        showMessage(generationMessage, "No video data was created.", "error");
        return;
      }

      const blob = new Blob(chunks, { type: "video/webm" });
      downloadBlob(blob, "daduana-studio.webm");
      showMessage(generationMessage, "Video exported successfully.", "success");
    };

    recorder.start();

    let index = 0;
    const timer = setInterval(() => {
      if (index >= currentFrames.length) {
        clearInterval(timer);
        recorder.stop();
        return;
      }

      renderTextToCanvas(ctx, currentFrames[index], canvas.width, canvas.height);
      index++;
    }, 1000 / 3);
  }

  // ---------- FIREWORKS ----------

  let fireworkFrame = null;
  let fireworkParticles = [];

  function resizeFxCanvas() {
    if (!fxCanvas) return;
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }

  function startFireworks() {
    if (!fxCanvas) return;

    stopFireworks();
    resizeFxCanvas();

    const colors = ["#c084fc", "#f472b6", "#67e8f9", "#facc15"];

    for (let burst = 0; burst < 7; burst++) {
      const centerX = Math.random() * fxCanvas.width;
      const centerY = Math.random() * fxCanvas.height * 0.65;

      for (let i = 0; i < 28; i++) {
        const angle = (Math.PI * 2 * i) / 28;
        const speed = 1.5 + Math.random() * 3;

        fireworkParticles.push({
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 70 + Math.random() * 35,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    const ctx = fxCanvas.getContext("2d");

    function animate() {
      ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

      fireworkParticles = fireworkParticles.filter(p => p.life > 0);

      fireworkParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.life--;

        ctx.globalAlpha = Math.min(1, p.life / 25);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
      });

      ctx.globalAlpha = 1;

      if (fireworkParticles.length) {
        fireworkFrame = requestAnimationFrame(animate);
      } else {
        stopFireworks();
      }
    }

    animate();
  }

  function stopFireworks() {
    if (fireworkFrame !== null) {
      cancelAnimationFrame(fireworkFrame);
      fireworkFrame = null;
    }

    fireworkParticles = [];

    if (fxCanvas) {
      const ctx = fxCanvas.getContext("2d");
      ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  // ---------- KAKASHI SHOWCASE ----------

  function buildKakashiPortrait() {
    if (!kakashiPortrait) return;

    const art = document.createElement("pre");
    art.className = "kakashi-art";
    art.textContent =
`             /\\
          .-'  '-.
         /  /////  \\
        /  ///////  \\
       |  =========  |
       |   _______   |
       |  /  o  o \\  |
       | |    ^    | |
       | |  _____  | |
       |  \\_______/  |
       |  /  MASK \\  |
        \\|________|/
          /|    |\\
         /_|____|_\\
            /  \\
           /____\\`;

    kakashiPortrait.replaceChildren(art);
  }

  // ---------- BUTTON EVENTS ----------

  if (unlockBtn) {
    unlockBtn.addEventListener("click", unlockAccess);

    accessCode.addEventListener("keydown", event => {
      if (event.key === "Enter") unlockAccess();
    });
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      setKind(tab.dataset.kind);
    });
  });

  if (mediaFile) {
    mediaFile.addEventListener("change", event => {
      const file = event.target.files && event.target.files[0];

      if (!file) {
        selectedFile = null;
        if (fileInfo) fileInfo.textContent = "No file selected";
        return;
      }

      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (
        (selectedKind === "image" && !isImage) ||
        (selectedKind === "video" && !isVideo)
      ) {
        selectedFile = null;
        mediaFile.value = "";
        if (fileInfo) fileInfo.textContent = "Choose a valid file";
        showMessage(generationMessage, "That file does not match the selected mode.", "error");
        return;
      }

      selectedFile = file;

      if (fileInfo) {
        fileInfo.textContent = `${file.name} • ${(file.size / 1024 / 1024).toFixed(2)} MB`;
      }

      if (selectedKind === "image") {
        loadImageFile(file);
      } else if (sourceVideo) {
        sourceVideo.src = URL.createObjectURL(file);
      }
    });
  }

  if (convertBtn) {
    convertBtn.addEventListener("click", async () => {
      if (isGenerating) return;

      if (!selectedFile) {
        showMessage(generationMessage, "Please choose a file first.", "error");
        return;
      }

      if (!canGenerate(selectedKind)) return;

      isGenerating = true;
      convertBtn.disabled = true;
      convertBtn.textContent = "GENERATING...";

      try {
        if (engineLog) engineLog.textContent = "Starting generation...\n";
        if (engineProgress) engineProgress.style.width = "5%";

        if (selectedKind === "image") {
          await generateImage();
        } else {
          await generateVideo();
        }

        commitGeneration();
        showMessage(generationMessage, "Generation complete.", "success");
      } catch (error) {
        console.error(error);
        showMessage(
          generationMessage,
          error.message || "Generation failed. Try another file.",
          "error"
        );
      } finally {
        isGenerating = false;
        convertBtn.disabled = false;
        convertBtn.textContent = "GENERATE ASCII";
        updateAccessUI();
      }
    });
  }

  if (changeAccessBtn) {
    changeAccessBtn.addEventListener("click", showGate);
  }

  if (playBtn) {
    playBtn.addEventListener("click", playAnimation);
  }

  if (progress) {
    progress.addEventListener("input", () => {
      if (!currentFrames.length) return;

      stopPlayback();

      currentFrameIndex = Math.round(
        (Number(progress.value) / 100) * (currentFrames.length - 1)
      );

      displayVideoFrame(currentFrameIndex);
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      stopPlayback();

      if (currentFrames.length) {
        currentFrameIndex = 0;
        displayVideoFrame(0);
      } else if (currentImageText) {
        displayAscii(currentImageText);
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      stopPlayback();

      currentImageText = "";
      currentFrames = [];
      currentFrameIndex = 0;
      lastOutputKind = "";

      if (asciiOutput) asciiOutput.textContent = "";
      if (asciiOutput) asciiOutput.classList.add("hidden");
      if (placeholder) placeholder.classList.remove("hidden");
      if (kakashiPortrait) kakashiPortrait.style.display = "";
      if (playback) playback.classList.add("hidden");

      if (progress) progress.value = 0;
      if (timeLabel) timeLabel.textContent = "00:00";

      showMessage(generationMessage, "Output cleared.", "success");
    });
  }

  if (saveTxtBtn) saveTxtBtn.addEventListener("click", exportText);
  if (savePngBtn) savePngBtn.addEventListener("click", exportPNG);
  if (exportImageBtn) exportImageBtn.addEventListener("click", exportPNG);
  if (saveVideoBtn) saveVideoBtn.addEventListener("click", exportWEBM);
  if (exportVideoBtn) exportVideoBtn.addEventListener("click", exportWEBM);

  if (fullscreenBtn && stage) {
    fullscreenBtn.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await stage.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (error) {
        showMessage(generationMessage, "Fullscreen is unavailable.", "error");
      }
    });
  }

  // ---------- ADMIN ACCENT COLOR ----------

  if (adminAccent) {
    adminAccent.addEventListener("input", () => {
      const color = adminAccent.value;
      document.documentElement.style.setProperty("--accent", color);
      localStorage.setItem("daduanaAccent", color);
    });
  }

  if (resetAccentBtn) {
    resetAccentBtn.addEventListener("click", () => {
      localStorage.removeItem("daduanaAccent");
      document.documentElement.style.setProperty("--accent", "#a855f7");
      if (adminAccent) adminAccent.value = "#a855f7";
    });
  }

  const savedAccent = localStorage.getItem("daduanaAccent");
  if (savedAccent) {
    document.documentElement.style.setProperty("--accent", savedAccent);
    if (adminAccent) adminAccent.value = savedAccent;
  }

  // ---------- AUDIO NOTICE ----------

  if (audioToggle) {
    audioToggle.checked = false;
    audioToggle.disabled = true;
    audioToggle.title = "Audio is not included in ASCII playback.";
  }

  // ---------- AREEBA OVERLAY ----------

  if (closeAreebaWelcome) {
    closeAreebaWelcome.addEventListener("click", hideAreebaWelcome);
  }

  // ---------- PAGE CLEANUP ----------

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPlayback();
  });

  window.addEventListener("beforeunload", () => {
    stopPlayback();
    stopFireworks();
  });

  window.addEventListener("resize", resizeFxCanvas);

  // ---------- INITIAL PAGE SETUP ----------

  buildKakashiPortrait();

  if (typeof restoreTokenAccess === "function" && restoreTokenAccess()) {
    showDashboard();
  } else {
    showGate();
  }

})();
