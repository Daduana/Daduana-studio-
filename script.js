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
const exportMessage = $("exportMessage");

const stage = $("stage");
let fullscreenOriginalParent = null;
let fullscreenOriginalNextSibling = null;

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
      return JSON.parse(
        readStorage(key, JSON.stringify(fallback))
      );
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

    if (color) {
      element.style.color = color;
    }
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
    const safeValue = Math.max(
      0,
      Math.min(100, Number(value) || 0)
    );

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
      adminControls.classList.toggle(
        "hidden",
        activeMode !== "admin"
      );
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
      setMessage(
        gateMessage,
        "This token code has already been used."
      );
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
    const code = normalizeCode(
      accessCode ? accessCode.value : ""
    );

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

    setMessage(
      gateMessage,
      "Invalid code. Please check and try again."
    );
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
        setMessage(
          generationMessage,
          "Your free generation has been used."
        );
        return false;
      }

      return true;
    }

    if (activeMode === "token") {
      if (remainingTokens <= 0) {
        setMessage(
          generationMessage,
          "This token has no generations remaining."
        );
        return false;
      }

      return true;
    }

    setMessage(
      generationMessage,
      "Please unlock access first."
    );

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

        if (mediaFile) {
          mediaFile.value = "";
        }

        setMessage(
          fileInfo,
          "Choose a file for the selected mode."
        );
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
     COMPLETE JAVASCRIPT — PART 2 OF 3
     IMAGE PROCESSING + VIDEO ENGINE
  ========================================= */

  // ---------- ASCII CHARACTER SET ----------

  const ASCII_CHARS =
    "@%#*+=-:. ";

  // ---------- CANVAS CREATION ----------

  function createProcessingCanvas(width, height) {
    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.floor(width));
    canvas.height = Math.max(1, Math.floor(height));

    return canvas;
  }

  // ---------- PIXEL TO ASCII ----------

  function pixelToCharacter(r, g, b, settings) {
    let brightness =
      (0.299 * r) +
      (0.587 * g) +
      (0.114 * b);

    brightness += settings.brightness * 2.55;

    brightness = (
      (brightness - 128) * settings.contrast
    ) + 128;

    brightness = Math.max(0, Math.min(255, brightness));

    const index = Math.floor(
      (brightness / 255) * (ASCII_CHARS.length - 1)
    );

    return ASCII_CHARS[
      ASCII_CHARS.length - 1 - index
    ];
  }

  // ---------- IMAGE TO ASCII ----------

  function canvasToAscii(canvas, settings) {
    const context = canvas.getContext("2d", {
      willReadFrequently: true
    });

    if (!context) {
      throw new Error("Could not read image pixels.");
    }

    const imageData = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    const pixels = imageData.data;
    const output = [];

    for (let y = 0; y < canvas.height; y++) {
      let line = "";

      for (let x = 0; x < canvas.width; x++) {
        const index = (
          (y * canvas.width) + x
        ) * 4;

        const r = pixels[index];
        const g = pixels[index + 1];
        const b = pixels[index + 2];

        line += pixelToCharacter(
          r,
          g,
          b,
          settings
        );
      }

      output.push(line);
    }

    return output.join("\n");
  }

  // ---------- IMAGE RESIZING ----------

  function imageToAscii(image) {
    const settings = getSettings();

    const outputWidth = settings.width;

    const ratio = image.height / image.width;

    // Compensates for the shape of text characters.
    const outputHeight = Math.max(
      1,
      Math.floor(outputWidth * ratio * 0.5)
    );

    const canvas = createProcessingCanvas(
      outputWidth,
      outputHeight
    );

    const context = canvas.getContext("2d", {
      willReadFrequently: true
    });

    context.drawImage(
      image,
      0,
      0,
      outputWidth,
      outputHeight
    );

    return canvasToAscii(canvas, settings);
  }

  // ---------- IMAGE GENERATION ----------

  async function generateImage(file) {
    if (!file || !file.type.startsWith("image/")) {
      throw new Error("Please select a valid image.");
    }

    const objectURL = URL.createObjectURL(file);

    try {
      const image = new Image();

      image.decoding = "async";

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(
          new Error("The image could not be opened.")
        );

        image.src = objectURL;
      });

      if (!image.naturalWidth || !image.naturalHeight) {
        throw new Error("The selected image is empty.");
      }
stage.style.setProperty(
  "--media-ratio",
  `${image.naturalWidth} / ${image.naturalHeight}`
);
      setEngineProgress(20, "Loading image...");
      log("Image loaded successfully.");

      await wait(80);

      setEngineProgress(45, "Processing pixels...");

      const result = imageToAscii(image);

      await wait(80);

      setEngineProgress(85, "Building ASCII output...");

      currentFrames = [];
      currentFrameIndex = 0;
      videoDuration = 0;

      displayAscii(result);

      setEngineProgress(100, "Image generation complete.");

      log("Image converted into ASCII successfully.");

      return result;

    } finally {
      URL.revokeObjectURL(objectURL);
    }
  }

  // ---------- VIDEO FRAME CAPTURE ----------

  function waitForVideoEvent(video, eventName) {
    return new Promise((resolve, reject) => {
      const onReady = () => {
        cleanup();
        resolve();
      };

      const onError = () => {
        cleanup();
        reject(new Error("Could not load the video."));
      };

      const cleanup = () => {
        video.removeEventListener(eventName, onReady);
        video.removeEventListener("error", onError);
      };

      video.addEventListener(eventName, onReady, {
        once: true
      });

      video.addEventListener("error", onError, {
        once: true
      });
    });
  }

  async function seekVideo(video, time) {
    const safeTime = Math.max(
      0,
      Math.min(
        time,
        Math.max(0, video.duration - 0.05)
      )
    );

    if (Math.abs(video.currentTime - safeTime) < 0.01) {
      return;
    }

    const seekPromise = waitForVideoEvent(
      video,
      "seeked"
    );

    video.currentTime = safeTime;

    await seekPromise;
  }

  // ---------- VIDEO TO ASCII ----------

  async function generateVideo(file) {
    if (!file || !file.type.startsWith("video/")) {
      throw new Error("Please select a valid video.");
    }

    if (!sourceVideo) {
      throw new Error("Video processing element is missing.");
    }

    stopPlayback();

    const objectURL = URL.createObjectURL(file);

    sourceVideo.pause();
    sourceVideo.src = objectURL;
    sourceVideo.muted = true;
    sourceVideo.playsInline = true;
    sourceVideo.preload = "auto";

    try {
      if (sourceVideo.readyState < 1) {
        const metadataPromise = waitForVideoEvent(
          sourceVideo,
          "loadedmetadata"
        );

        sourceVideo.load();

        await metadataPromise;
      }

      const duration = sourceVideo.duration;

      if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("This video has an unsupported duration.");
      }

      if (
        !sourceVideo.videoWidth ||
        !sourceVideo.videoHeight
      ) {
        throw new Error("Could not read the video dimensions.");
      }

      videoDuration = duration;
stage.style.setProperty(
  "--media-ratio",
  `${sourceVideo.videoWidth} / ${sourceVideo.videoHeight}`
);
      const settings = getSettings();

      const outputWidth = settings.width;

      const ratio =
        sourceVideo.videoHeight /
        sourceVideo.videoWidth;

      const outputHeight = Math.max(
        1,
        Math.floor(outputWidth * ratio * 0.5)
      );

      const canvas = createProcessingCanvas(
        outputWidth,
        outputHeight
      );

      const context = canvas.getContext("2d", {
        willReadFrequently: true
      });

      if (!context) {
        throw new Error("Could not create video processing canvas.");
      }

      // Sample a maximum of 60 frames.
      const frameCount = Math.max(
        2,
        Math.min(60, Math.ceil(duration * 3))
      );

      const frames = [];

      log("Video loaded. Preparing frames.");

      for (let i = 0; i < frameCount; i++) {
        const timestamp =
          duration * (i / frameCount);

        await seekVideo(sourceVideo, timestamp);

        context.drawImage(
          sourceVideo,
          0,
          0,
          outputWidth,
          outputHeight
        );

        const ascii = canvasToAscii(
          canvas,
          settings
        );

        frames.push(ascii);

        const progressValue =
          10 + ((i + 1) / frameCount) * 85;

        setEngineProgress(
          progressValue,
          `Processing frame ${i + 1} of ${frameCount}...`
        );

        if (i % 5 === 0) {
          await wait(10);
        }
      }

      if (!frames.length) {
        throw new Error("No video frames were generated.");
      }

      currentFrames = frames;
      currentFrameIndex = 0;

      sourceVideo.pause();

      displayVideoFrame(0);

      setEngineProgress(
        100,
        "Video generation complete."
      );

      log(
        `Video converted successfully: ${frames.length} frames.`
      );

      return frames;

    } finally {
      sourceVideo.pause();

      // Keep the source video available for playback
      // and release its URL when another video is loaded.
    }
  }

  // ---------- PART 2 COMPLETE ----------
  // PART 3 WILL ADD:
  // PLAYBACK, EXPORTS, BUTTON EVENTS,
  // ACCESS INITIALIZATION AND KAKASHI ARTWORK.
   /* =========================================
     DADUANA STUDIO
     COMPLETE JAVASCRIPT — PART 3 OF 3
     PLAYBACK + EXPORTS + EVENTS + STARTUP
  ========================================= */

  // ---------- EXTRA ELEMENTS ----------

  const fxCanvas = $("fxCanvas");
  const playback = document.querySelector(".playback");

  let fireworksAnimation = null;
  let fireworksParticles = [];

  // ---------- OUTPUT CONTROLS ----------

  function setOutputControls(kind) {
    const hasOutput = kind === "image" || kind === "video";
    const isVideo = kind === "video";

    if (saveTxtBtn) saveTxtBtn.disabled = !hasOutput;
    if (savePngBtn) savePngBtn.disabled = !hasOutput;
    if (exportImageBtn) exportImageBtn.disabled = !hasOutput;

    if (saveVideoBtn) saveVideoBtn.disabled = !isVideo;
    if (exportVideoBtn) exportVideoBtn.disabled = !isVideo;

    if (playBtn) playBtn.disabled = !isVideo;
    if (progress) progress.disabled = !isVideo;
    if (restartBtn) restartBtn.disabled = !hasOutput;

    if (playback) {
      playback.classList.toggle("hidden", !isVideo);
    }
  }

  // ---------- DISPLAY ASCII ----------

  function displayAscii(text) {
    currentImageText = text;
    lastOutputKind = "image";

    if (asciiOutput) {
      asciiOutput.textContent = text;
       requestAnimationFrame(() =>
  fitAsciiPreview(text)
);
      asciiOutput.classList.remove("hidden");
    }

    if (placeholder) placeholder.classList.add("hidden");
    if (kakashiPortrait) kakashiPortrait.classList.add("hidden");

    if (outputStatus) {
      outputStatus.textContent = "IMAGE GENERATED";
    }

    setOutputControls("image");
  }

  // ---------- DISPLAY VIDEO FRAME ----------

  function displayVideoFrame(index) {
    if (!currentFrames.length) return;

    currentFrameIndex = Math.max(
      0,
      Math.min(currentFrames.length - 1, index)
    );

    currentImageText = currentFrames[currentFrameIndex];
    lastOutputKind = "video";

    if (asciiOutput) {
      asciiOutput.textContent = currentImageText;
       requestAnimationFrame(() =>
  fitAsciiPreview(currentImageText)
);
      asciiOutput.classList.remove("hidden");
    }

    if (placeholder) placeholder.classList.add("hidden");
    if (kakashiPortrait) kakashiPortrait.classList.add("hidden");

    if (progress) {
      progress.max = currentFrames.length - 1;
      progress.value = currentFrameIndex;
    }

    if (timeLabel) {
      const time = videoDuration *
        (currentFrameIndex / Math.max(1, currentFrames.length - 1));

      timeLabel.textContent =
        formatTime(time) + " / " + formatTime(videoDuration);
    }

    if (outputStatus) {
      outputStatus.textContent = "VIDEO GENERATED";
    }

    setOutputControls("video");
  }

  // ---------- PLAYBACK ----------
  function stopPlayback() {
    if (animationTimer) {
      clearInterval(animationTimer);
      animationTimer = null;
    }

    isPlaying = false;

    if (sourceVideo) {
      sourceVideo.pause();
    }

    if (playBtn) {
      playBtn.textContent = "▶ Play";
    }
  }

  function startPlayback() {
    if (!currentFrames.length) return;

    stopPlayback();

    if (currentFrameIndex >= currentFrames.length - 1) {
      displayVideoFrame(0);
    }

    isPlaying = true;

    if (sourceVideo) {
      sourceVideo.currentTime = 0;
      sourceVideo.muted = !audioToggle.checked;
      sourceVideo.volume = 1;

      sourceVideo.play().catch(error => {
        log("Audio playback could not start: " + error.message);
      });
    }

    if (playBtn) {
      playBtn.textContent = "Ⅱ Pause";
    }

    const frameDelay = Math.max(
      40,
      (videoDuration * 1000) / currentFrames.length
    );

    animationTimer = setInterval(() => {
      if (currentFrameIndex >= currentFrames.length - 1) {
        stopPlayback();
        return;
      }

      displayVideoFrame(currentFrameIndex + 1);
    }, frameDelay);
  }

  function togglePlayback() {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  }


  
  // ---------- CLEAR OUTPUT ----------

  function clearOutput() {
    stopPlayback();

    currentImageText = "";
    currentFrames = [];
    currentFrameIndex = 0;
    videoDuration = 0;
    lastOutputKind = "";

    if (asciiOutput) {
      asciiOutput.textContent = "";
      asciiOutput.classList.add("hidden");
    }

    if (placeholder) placeholder.classList.remove("hidden");
    if (kakashiPortrait) kakashiPortrait.classList.remove("hidden");

    if (progress) {
      progress.value = 0;
      progress.max = 100;
    }

    if (timeLabel) {
      timeLabel.textContent = "00:00 / 00:00";
    }

    if (outputStatus) {
      outputStatus.textContent = "READY";
    }

    setOutputControls("");

    setMessage(generationMessage, "Output cleared.");

    setEngineProgress(0, "Ready");
  }

  // ---------- TEXT EXPORT ----------

function downloadFile(content, filename, type) {
  const blob = content instanceof Blob
    ? content
    : new Blob([content], { type });

  if (!blob.size) {
    setMessage(generationMessage, "File is empty.");
    return;
  }

  const url = URL.createObjectURL(blob);
  const target = exportMessage || generationMessage;

  target.replaceChildren();

  const message = document.createElement("span");
  message.textContent = "Your file is ready. Tap below to download: ";

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.textContent = "DOWNLOAD FILE";
  link.style.display = "inline-block";
  link.style.padding = "12px";
  link.style.marginTop = "8px";
  link.style.color = "#45e6ff";
  link.style.fontWeight = "900";
  link.style.textDecoration = "underline";

  target.appendChild(message);
  target.appendChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 600000);
}
   
  


  // ---------- PNG EXPORT ----------

function exportPNG() {
  if (!currentImageText || !renderCanvas) {
    setMessage(generationMessage, "Generate artwork first.");
    return;
  }

  const lines = currentImageText.split("\n");
  const fontSize = 10;
  const lineHeight = 12;
  const padding = 30;

  const maxLength = Math.max(1, ...lines.map(line => line.length));

  const canvas = renderCanvas;
  canvas.width = Math.ceil(maxLength * fontSize * 0.62 + padding * 2);
  canvas.height = lines.length * lineHeight + padding * 2;

  const context = canvas.getContext("2d");
  if (!context) return;

  context.fillStyle = "#090617";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.font = `${fontSize}px monospace`;
  context.textBaseline = "top";
  context.fillStyle = "#c9a7ff";

  lines.forEach((line, index) => {
    context.fillText(line, padding, padding + index * lineHeight);
  });

  canvas.toBlob(blob => {
    if (!blob) {
      setMessage(generationMessage, "PNG export failed.");
      return;
    }

    downloadFile(blob, "daduana-studio.png", "image/png");
    
  }, "image/png");
}
   
  
  // ---------- VIDEO EXPORT ----------

  
async function exportVideo() {
  if (!currentFrames.length || !renderCanvas) {
    setMessage(generationMessage, "Generate a video first.");
    return;
  }

  if (!window.MediaRecorder || !renderCanvas.captureStream) {
    setMessage(generationMessage, "Video export is not supported by this browser.");
    return;
  }

  stopPlayback();

  const lines = currentFrames[0].split("\n");
  const fontSize = 10;
  const lineHeight = 12;
  const padding = 30;

  const width = Math.max(
    300,
    Math.ceil(Math.max(...lines.map(line => line.length)) * fontSize * 0.62 + padding * 2)
  );

  const height = Math.max(
    200,
    lines.length * lineHeight + padding * 2
  );

  renderCanvas.width = width;
  renderCanvas.height = height;

  const context = renderCanvas.getContext("2d");
  if (!context) return;

  const stream = renderCanvas.captureStream(3);
  let recorder;

  try {
    const formats = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];

    const supportedFormat = formats.find(
      type => MediaRecorder.isTypeSupported(type)
    );

    recorder = supportedFormat
      ? new MediaRecorder(stream, { mimeType: supportedFormat })
      : new MediaRecorder(stream);

  } catch (error) {
    stream.getTracks().forEach(track => track.stop());
    setMessage(generationMessage, "Could not start video export.");
    return;
  }

  const chunks = [];

  recorder.ondataavailable = event => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onerror = () => {
    stream.getTracks().forEach(track => track.stop());
    setMessage(generationMessage, "Video export failed.");
  };

  recorder.onstop = () => {
    const mimeType = recorder.mimeType || "video/webm";
    const blob = new Blob(chunks, { type: mimeType });

    stream.getTracks().forEach(track => track.stop());

    if (!blob.size) {
      setMessage(generationMessage, "Video file is empty.");
      return;
    }

    downloadFile(blob, "daduana-studio.webm", mimeType);
    
  };

  try {
    recorder.start();

    for (let i = 0; i < currentFrames.length; i++) {
      const frameLines = currentFrames[i].split("\n");

      context.fillStyle = "#090617";
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#c9a7ff";
      context.font = `${fontSize}px monospace`;
      context.textBaseline = "top";

      frameLines.forEach((line, index) => {
        context.fillText(
          line,
          padding,
          padding + index * lineHeight
        );
      });

      await wait(1000 / 3);
    }

    if (recorder.state === "recording") {
      recorder.stop();
    }

  } catch (error) {
    if (recorder.state === "recording") {
      recorder.stop();
    }

    setMessage(generationMessage, "Video export could not finish.");
  }
}
   

  // ---------- FILE SELECTION ----------

  function handleFileSelection() {
    const file = mediaFile?.files?.[0];

    selectedFile = file || null;

    if (!file) {
      setMessage(fileInfo, "No file selected.");

      if (convertBtn) convertBtn.disabled = true;
      return;
    }

    const correctType =
      selectedKind === "video"
        ? file.type.startsWith("video/")
        : file.type.startsWith("image/");

    if (!correctType) {
      selectedFile = null;

      if (convertBtn) convertBtn.disabled = true;

      setMessage(
        fileInfo,
        "Choose the correct file type."
      );

      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      selectedFile = null;

      if (convertBtn) convertBtn.disabled = true;

      setMessage(
        fileInfo,
        "File is too large. Maximum size is 100 MB."
      );

      return;
    }

    setMessage(
      fileInfo,
      `${file.name} • ${(file.size / (1024 * 1024)).toFixed(2)} MB`
    );

    if (convertBtn) convertBtn.disabled = false;
  }

  // ---------- GENERATION BUTTON ----------

  async function runGeneration() {
    if (isGenerating) return;

    if (!selectedFile) {
      setMessage(
        generationMessage,
        "Please select a file first."
      );
      return;
    }

    if (!canGenerate(selectedKind)) return;

    isGenerating = true;

    if (convertBtn) {
      convertBtn.disabled = true;
      convertBtn.textContent = "Processing...";
    }

    setMessage(generationMessage, "Generation started.");

    setEngineProgress(0, "Starting engine...");
    log("Generation started.");

    try {
      if (selectedKind === "video") {
        await generateVideo(selectedFile);
      } else {
        await generateImage(selectedFile);
      }

      commitGeneration();

      setMessage(
        generationMessage,
        "Generation completed successfully."
      );

    } catch (error) {
      console.error(error);

      setMessage(
        generationMessage,
        error.message || "Something went wrong."
      );

      setEngineProgress(0, "Generation failed.");
      log("Error: " + error.message);

    } finally {
      isGenerating = false;

      if (convertBtn) {
        convertBtn.disabled = !selectedFile;
        convertBtn.textContent = "Generate";
      }
    }
  }

  // ---------- FULLSCREEN ----------

async function toggleFullscreen() {
  if (!stage) return;

  const nativeFullscreen =
    document.fullscreenElement ||
    document.webkitFullscreenElement;

  const fallbackActive =
    document.body.classList.contains(
      "stage-fullscreen-fallback"
    );

  if (nativeFullscreen || fallbackActive) {
    try {
      if (document.fullscreenElement &&
          document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitFullscreenElement &&
                 document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen exit:", error);
    }

    if (fallbackActive && fullscreenOriginalParent) {
      fullscreenOriginalParent.insertBefore(
        stage,
        fullscreenOriginalNextSibling
      );

      fullscreenOriginalParent = null;
      fullscreenOriginalNextSibling = null;
    }

    document.body.classList.remove(
      "stage-fullscreen-fallback"
    );

    requestAnimationFrame(() =>
      fitAsciiPreview(currentImageText)
    );

    return;
  }

  try {
    if (stage.requestFullscreen) {
      await stage.requestFullscreen();
    } else if (stage.webkitRequestFullscreen) {
      stage.webkitRequestFullscreen();
    }
  } catch (error) {
    console.warn("Native fullscreen unavailable:", error);
  }

  if (
    !document.fullscreenElement &&
    !document.webkitFullscreenElement
  ) {
    fullscreenOriginalParent = stage.parentNode;
    fullscreenOriginalNextSibling = stage.nextSibling;

    document.body.appendChild(stage);

    document.body.classList.add(
      "stage-fullscreen-fallback"
    );
  }

  requestAnimationFrame(() =>
    fitAsciiPreview(currentImageText)
  );
}



    
   
   
  
function fitAsciiPreview(artwork) {
  if (!stage || !asciiOutput || !artwork) return;

  const lines = artwork.split("\n");

  const longestLine = Math.max(
    1,
    ...lines.map(line => line.length)
  );

  const css = window.getComputedStyle(asciiOutput);

  const horizontalPadding =
    (parseFloat(css.paddingLeft) || 0) +
    (parseFloat(css.paddingRight) || 0);

  const verticalPadding =
    (parseFloat(css.paddingTop) || 0) +
    (parseFloat(css.paddingBottom) || 0);

  const availableWidth = Math.max(
    1,
    stage.clientWidth - horizontalPadding - 8
  );

  const availableHeight = Math.max(
    1,
    stage.clientHeight - verticalPadding - 8
  );

  const widthSize =
    availableWidth / (longestLine * 0.62);

  const heightSize =
    availableHeight / (lines.length * 1.05);

  const fontSize = Math.max(
    1,
    Math.min(10, widthSize, heightSize)
  );

  asciiOutput.style.fontSize = fontSize + "px";
}

window.addEventListener("resize", () => {
  if (currentImageText && asciiOutput &&
      !asciiOutput.classList.contains("hidden")) {
    requestAnimationFrame(() =>
      fitAsciiPreview(currentImageText)
    );
  }
});

document.addEventListener("fullscreenchange", () => {
  if (currentImageText) {
    requestAnimationFrame(() =>
      fitAsciiPreview(currentImageText)
    );
  }
});
     
  // ---------- ACCENT COLOR ----------

  function applyAccent(value) {
    if (!value) return;

    document.documentElement.style.setProperty(
      "--accent",
      value
    );

    writeStorage(STORAGE.accent, value);
  }

  function restoreAccent() {
    const saved = readStorage(STORAGE.accent, "");

    if (saved) {
      applyAccent(saved);
    }

    if (adminAccent && saved) {
      adminAccent.value = saved;
    }
  }

  // ---------- KAKASHI SHOWCASE ----------

  function buildKakashiPortrait() {
    if (!kakashiPortrait) return;

    const art = [
      "             .-==========-.",
      "          .-'   _______    '-.",
      "        .'     /       \\      '.",
      "       /      /  _____  \\       \\",
      "      |      |  /     \\  |       |",
      "      |      | |  ◉  ◉ | |       |",
      "      |      |  \\_____/  |       |",
      "       \\      \\   ___   /       /",
      "        '.     '._|||_.'      .'",
      "          '-.     |||      .-'",
      "             |\\   |||   /|",
      "             | \\  |||  / |",
      "             |  \\ ||| /  |",
      "             |   \\|||/   |",
      "             |    |||    |",
      "             |   /|||\\   |",
      "             |  / ||| \\  |",
      "             |_/  |||  \\_|",
      "                 /|||\\",
      "                /_|||_\\"
    ];

    kakashiPortrait.textContent = art.join("\n");
  }

  // ---------- FIREWORKS ----------

  function startFireworks() {
    if (!fxCanvas) return;

    stopFireworks();

    const context = fxCanvas.getContext("2d");

    if (!context) return;

    const resize = () => {
      fxCanvas.width = window.innerWidth;
      fxCanvas.height = window.innerHeight;
    };

    resize();

    window.addEventListener("resize", resize);

    fireworksParticles = [];

    for (let i = 0; i < 100; i++) {
      fireworksParticles.push({
        x: Math.random() * fxCanvas.width,
        y: Math.random() * fxCanvas.height,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 50 + Math.random() * 50,
        hue: Math.random() * 360
      });
    }

    function animate() {
      context.clearRect(
        0,
        0,
        fxCanvas.width,
        fxCanvas.height
      );

      fireworksParticles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life--;

        context.beginPath();

        context.fillStyle =
          `hsl(${particle.hue},100%,65%)`;

        context.arc(
          particle.x,
          particle.y,
          2,
          0,
          Math.PI * 2
        );

        context.fill();
      });

      fireworksParticles = fireworksParticles.filter(
        particle => particle.life > 0
      );

      if (fireworksParticles.length < 30) {
        for (let i = 0; i < 50; i++) {
          fireworksParticles.push({
            x: Math.random() * fxCanvas.width,
            y: Math.random() * fxCanvas.height,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 50 + Math.random() * 50,
            hue: Math.random() * 360
          });
        }
      }

      fireworksAnimation = requestAnimationFrame(animate);
    }

    animate();
  }

  function stopFireworks() {
    if (fireworksAnimation) {
      cancelAnimationFrame(fireworksAnimation);
      fireworksAnimation = null;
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

  // ---------- EVENT LISTENERS ----------

  if (unlockBtn) {
    unlockBtn.addEventListener("click", unlockAccess);
  }

  if (accessCode) {
    accessCode.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        unlockAccess();
      }
    });
  }

  if (mediaFile) {
    mediaFile.addEventListener(
      "change",
      handleFileSelection
    );
  }

  if (convertBtn) {
    convertBtn.addEventListener(
      "click",
      runGeneration
    );
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      setKind(tab.dataset.kind);
    });
  });

  if (playBtn) {
    playBtn.addEventListener(
      "click",
      togglePlayback
    );
  }
if (audioToggle) {
  audioToggle.addEventListener("change", () => {
    if (sourceVideo) {
      sourceVideo.muted = !audioToggle.checked;
    }
  });
       }
  if (progress) {
    progress.addEventListener("input", () => {
      stopPlayback();

      if (currentFrames.length) {
        displayVideoFrame(Number(progress.value));
      }
    });
  }

  
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      stopPlayback();

      if (lastOutputKind === "video" && currentFrames.length) {
        displayVideoFrame(0);
      } else if (lastOutputKind === "image" && currentImageText) {
        displayAscii(currentImageText);
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", clearOutput);
  }

  // TXT download intentionally removed.

  if (savePngBtn) {
    savePngBtn.addEventListener("click", exportPNG);
  }

  if (exportImageBtn) {
    exportImageBtn.addEventListener("click", exportPNG);
  }

  if (saveVideoBtn) {
    saveVideoBtn.addEventListener("click", exportVideo);
  }

  if (exportVideoBtn) {
    exportVideoBtn.addEventListener("click", exportVideo);
  }


  if (savePngBtn) {
    savePngBtn.addEventListener("click", exportPNG);
  }

  if (exportImageBtn) {
    exportImageBtn.addEventListener("click", exportPNG);
  }

  if (saveVideoBtn) {
    saveVideoBtn.addEventListener("click", exportVideo);
  }

  if (exportVideoBtn) {
    exportVideoBtn.addEventListener("click", exportVideo);
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener(
      "click",
      toggleFullscreen
    );
  }

  if (changeAccessBtn) {
    changeAccessBtn.addEventListener("click", showGate);
  }

  if (adminAccent) {
    adminAccent.addEventListener("input", event => {
      applyAccent(event.target.value);
    });
  }

  if (resetAccentBtn) {
    resetAccentBtn.addEventListener("click", () => {
      applyAccent("#a855f7");

      if (adminAccent) {
        adminAccent.value = "#a855f7";
      }
    });
  }

  document.addEventListener("click", (event) => {
  const button = event.target.closest("#closeAreebaWelcome");

  if (!button) return;

  event.preventDefault();
  event.stopPropagation();

  hideAreebaWelcome();
}, true);

  // ---------- INITIAL PAGE SETUP ----------

  buildKakashiPortrait();

  restoreAccent();

  setOutputControls("");

  setKind("image");

  if (restoreTokenAccess()) {
    showDashboard();
  } else {
    showGate();
  }

})();
