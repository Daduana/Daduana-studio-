
/* =====================================================
   DADUANA STUDIO — SCRIPT.JS
   PART 1 OF 2
===================================================== */

(() => {
"use strict";

/* ---------------- CONFIGURATION ---------------- */

const ADMIN_CODE = "KHANDANI";
const AREEBA_CODE = "I AM AREEBA";
const WHATSAPP_NUMBER = "923184493200";
const TOKEN_LIMIT = 3;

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

const PACKAGES = [
{ name:"Mini", price:199, tokens:1, generations:3 },
{ name:"Creator", price:499, tokens:3, generations:9 },
{ name:"Pro Studio", price:699, tokens:5, generations:15 },
{ name:"Ultimate", price:1499, tokens:10, generations:30 }
];

/* ---------------- ELEMENTS ---------------- */

const $ = id => document.getElementById(id);

const gate = $("gate");
const app = $("app");
const accessCode = $("accessCode");
const unlockBtn = $("unlockBtn");
const gateMessage = $("gateMessage");

const mediaFile = $("mediaFile");
const convertBtn = $("convertBtn");
const generationMessage = $("generationMessage");

const asciiOutput = $("asciiOutput");
const placeholder = $("placeholder");
const renderCanvas = $("renderCanvas");
const stage = $("stage");

const sourceVideo = $("sourceVideo");
const engineLog = $("engineLog");

let currentAccess = null;
let currentMode = "image";
let currentImage = null;
let currentVideoURL = null;
let animationFrames = [];
let animationTimer = null;
let animationPlaying = false;
let currentFrame = 0;
let generationBusy = false;
let outputText = "";
let outputCanvas = null;

/* ---------------- STORAGE ---------------- */

function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {}
}

let usedCodes = readStorage("ds_used_codes", []);
let freeUsed = readStorage("ds_free_used", false);
let tokenRemaining = 0;

/* ---------------- MESSAGES ---------------- */

function message(element, text, type = "") {
    if (!element) return;
    element.textContent = text;
    element.className = type ? "message " + type : "message";
}

function log(text) {
    if (!engineLog) return;
    const line = document.createElement("div");
    line.textContent = "› " + text;
    engineLog.prepend(line);
    while (engineLog.children.length > 8) {
        engineLog.lastChild.remove();
    }
}

/* ---------------- ACCESS SYSTEM ---------------- */

function showDashboard() {
    if (gate) gate.style.display = "none";
    if (app) app.style.display = "block";
    updateAccessDisplay();
}

function showGate() {
    if (app) app.style.display = "none";
    if (gate) gate.style.display = "flex";
    if (accessCode) accessCode.value = "";
    message(gateMessage, "Enter your access code.");
}

function updateAccessDisplay() {
    const label = $("accessLabel");
    const status = $("usageStatus");
    const remaining = $("remainingCount");
    const type = $("accessType");

    let name = "No active access";
    let count = 0;
    let statusText = "Locked";

    if (currentAccess === "admin") {
        name = "Administrator";
        count = "∞";
        statusText = "Unlimited access";
    } else if (currentAccess === "areeba") {
        name = "Areeba Mode";
        count = "∞";
        statusText = "Unlimited access";
    } else if (currentAccess === "token") {
        name = "Token Access";
        count = tokenRemaining;
        statusText = tokenRemaining + " generations remaining";
    } else if (currentAccess === "free") {
        name = "Free Image";
        count = freeUsed ? 0 : 1;
        statusText = freeUsed ? "Free generation used" : "One free image available";
    }

    if (label) label.textContent = name;
    if (status) status.textContent = statusText;
    if (remaining) remaining.textContent = count;
    if (type) type.textContent = name;
}

function unlockAccess() {
    const code = (accessCode?.value || "").trim().toUpperCase();

    if (!code) {
        if (!freeUsed) {
            currentAccess = "free";
            showDashboard();
            message(generationMessage, "Your free image generation is ready.");
            log("Free image access activated.");
        } else {
            message(gateMessage, "Your free generation has already been used. Enter a token code.");
        }
        return;
    }

    if (code === ADMIN_CODE) {
        currentAccess = "admin";
        showDashboard();
        message(generationMessage, "Administrator access activated.");
        log("Administrator access granted.");
        const controls = $("adminControls");
        if (controls) controls.style.display = "block";
        return;
    }

    if (code === AREEBA_CODE) {
        currentAccess = "areeba";
        showDashboard();
        message(generationMessage, "Welcome, Areeba!");
        log("Areeba access activated.");
        showAreebaWelcome();
        return;
    }

    if (USER_CODES.includes(code)) {
        if (usedCodes.includes(code)) {
            message(gateMessage, "This token has already been used.");
            return;
        }

        usedCodes.push(code);
        writeStorage("ds_used_codes", usedCodes);

        currentAccess = "token";
        tokenRemaining = TOKEN_LIMIT;

        showDashboard();
        message(generationMessage, "Token activated. You have 3 generations.");
        log("A new three-generation token was activated.");
        return;
    }

    message(gateMessage, "Invalid access code. Please check and try again.");
}

if (unlockBtn) unlockBtn.addEventListener("click", unlockAccess);

if (accessCode) {
    accessCode.addEventListener("keydown", event => {
        if (event.key === "Enter") unlockAccess();
    });
}

const changeAccessBtn = $("changeAccessBtn");
if (changeAccessBtn) {
    changeAccessBtn.addEventListener("click", showGate);
}

/* ---------------- GENERATION COUNT ---------------- */

function hasAccess() {
    if (currentAccess === "admin" || currentAccess === "areeba") return true;

    if (currentAccess === "free") {
        if (currentMode !== "image") {
            message(generationMessage, "The free generation is for images only.");
            return false;
        }
        if (freeUsed) {
            message(generationMessage, "Your free image has already been used.");
            return false;
        }
        return true;
    }

    if (currentAccess === "token" && tokenRemaining > 0) return true;

    message(generationMessage, "No generations available. Enter a token to continue.");
    return false;
}

function commitGeneration() {
    if (currentAccess === "free") {
        freeUsed = true;
        writeStorage("ds_free_used", true);
        currentAccess = null;
    } else if (currentAccess === "token") {
        tokenRemaining--;
        if (tokenRemaining <= 0) currentAccess = null;
    }

    updateAccessDisplay();
}

/* ---------------- MODE SWITCHING ---------------- */

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(item => {
            item.classList.remove("active");
        });

        tab.classList.add("active");
        currentMode = tab.dataset.kind || "image";

        if (mediaFile) {
            mediaFile.value = "";
            mediaFile.accept = currentMode === "video"
                ? "video/*"
                : "image/*";
        }

        const types = $("fileTypes");
        if (types) {
            types.textContent = currentMode === "video"
                ? "Choose a video file"
                : "Choose an image file";
        }

        if (mediaFile) mediaFile.dispatchEvent(new Event("change"));
        updateAccessDisplay();
        message(generationMessage, currentMode === "video"
            ? "Video mode selected."
            : "Image mode selected.");
    });
});

/* ---------------- FILE SELECTION ---------------- */

if (mediaFile) {
    mediaFile.addEventListener("change", () => {
        const file = mediaFile.files?.[0];
        const info = $("fileInfo");

        if (!file) {
            if (info) info.textContent = "No file selected";
            return;
        }

        const correctType = currentMode === "video"
            ? file.type.startsWith("video/")
            : file.type.startsWith("image/");

        if (!correctType) {
            mediaFile.value = "";
            message(generationMessage, "Please choose a valid " + currentMode + " file.");
            return;
        }

        if (info) {
            info.textContent = file.name + " • " +
                (file.size / (1024 * 1024)).toFixed(2) + " MB";
        }

        currentImage = null;
        log("File selected: " + file.name);
    });
}

/* ---------------- ASCII ENGINE ---------------- */

const ASCII_CHARS = "@%#*+=-:. ";

function getSettings() {
    return {
        width: Number($("detailSelect")?.value || 140),
        contrast: Number($("contrastRange")?.value || 100),
        brightness: Number($("brightnessRange")?.value || 100)
    };
}

function convertPixels(ctx, width, height) {
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const settings = getSettings();
    const chars = [];

    const contrast = settings.contrast / 100;
    const brightness = settings.brightness / 100;

    for (let y = 0; y < height; y++) {
        let line = "";

        for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;

            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];

            let grey = 0.299 * r + 0.587 * g + 0.114 * b;
            grey = ((grey - 128) * contrast + 128) * brightness;
            grey = Math.max(0, Math.min(255, grey));

            const charIndex = Math.floor(
                (grey / 255) * (ASCII_CHARS.length - 1)
            );

            line += ASCII_CHARS[charIndex];
        }

        chars.push(line);
    }

    return chars.join("\n");
}

function createAsciiCanvas(image) {
    const settings = getSettings();
    const width = settings.width;

    const height = Math.max(1, Math.round(width * 10 / 16));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const sourceRatio = image.width / image.height;
    const targetRatio = 16 / 10;

    let sx = 0, sy = 0;
    let sw = image.width, sh = image.height;

    if (sourceRatio > targetRatio) {
        sw = image.height * targetRatio;
        sx = (image.width - sw) / 2;
    } else {
        sh = image.width / targetRatio;
        sy = (image.height - sh) / 2;
    }

    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);

    return {
        text: convertPixels(ctx, width, height),
        canvas
    };
}

function displayOutput(text) {
    outputText = text;

    if (asciiOutput) {
        asciiOutput.textContent = text;
        asciiOutput.style.display = "block";
    }

    if (placeholder) placeholder.style.display = "none";

    if (stage) stage.classList.add("has-output");

    const outputStatus = $("outputStatus");
    if (outputStatus) outputStatus.textContent = "Output ready";

    log("ASCII image rendered successfully.");
}

/* ---------------- IMAGE GENERATION ---------------- */

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();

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

async function generateImage(file) {
    const image = await loadImage(file);
    const result = createAsciiCanvas(image);

    outputCanvas = result.canvas;
    displayOutput(result.text);

    return true;
}

/* ---------------- GENERATION BUTTON ---------------- */

if (convertBtn) {
    convertBtn.addEventListener("click", async () => {
        if (generationBusy) return;

        if (!hasAccess()) return;

        const file = mediaFile?.files?.[0];

        if (!file) {
            message(generationMessage, "Please select a file first.");
            return;
        }

        generationBusy = true;
        convertBtn.disabled = true;
        convertBtn.textContent = "PROCESSING...";

        message(generationMessage, "Preparing your generation...");
        log("Generation started.");

        try {
            if (currentMode === "image") {
                await generateImage(file);
                commitGeneration();
                message(generationMessage, "Image generated successfully!");
            } else {
                await generateVideo(file);
                commitGeneration();
                message(generationMessage, "Video generated successfully!");
            }
        } catch (error) {
            console.error(error);
            message(generationMessage, error.message || "Generation failed.");
            log("Generation failed.");
        } finally {
            generationBusy = false;
            convertBtn.disabled = false;
            convertBtn.textContent = "GENERATE";
        }
    });
}

/* =====================================================
   PART 2 CONTINUES HERE
===================================================== */
   
/* =====================================================
   DADUANA STUDIO — SCRIPT.JS
   PART 2 OF 2
===================================================== */

/* ---------------- VIDEO HELPERS ---------------- */

function waitForVideo(video) {
    return new Promise((resolve, reject) => {
        let timeout = setTimeout(() => {
            cleanup();
            reject(new Error("Video loading timed out. Try a shorter video."));
        }, 20000);

        function cleanup() {
            clearTimeout(timeout);
            video.removeEventListener("loadeddata", ready);
            video.removeEventListener("error", failed);
        }

        function ready() {
            cleanup();
            resolve();
        }

        function failed() {
            cleanup();
            reject(new Error("This video could not be opened."));
        }

        video.addEventListener("loadeddata", ready, { once: true });
        video.addEventListener("error", failed, { once: true });

        if (video.readyState >= 2) {
            cleanup();
            resolve();
        }
    });
}

function seekVideo(video, time) {
    return new Promise((resolve, reject) => {
        if (Math.abs(video.currentTime - time) < 0.03) {
            resolve();
            return;
        }

        let timeout = setTimeout(() => {
            cleanup();
            reject(new Error("Video frame processing timed out."));
        }, 8000);

        function cleanup() {
            clearTimeout(timeout);
            video.removeEventListener("seeked", done);
            video.removeEventListener("error", failed);
        }

        function done() {
            cleanup();
            resolve();
        }

        function failed() {
            cleanup();
            reject(new Error("Unable to process a video frame."));
        }

        video.addEventListener("seeked", done, { once: true });
        video.addEventListener("error", failed, { once: true });

        video.currentTime = time;
    });
}

/* ---------------- VIDEO GENERATION ---------------- */

async function generateVideo(file) {
    if (!sourceVideo) {
        throw new Error("Video engine is unavailable.");
    }

    stopAnimation();

    animationFrames = [];
    currentFrame = 0;

    if (currentVideoURL) URL.revokeObjectURL(currentVideoURL);
    currentVideoURL = URL.createObjectURL(file);

    sourceVideo.src = currentVideoURL;
    sourceVideo.muted = true;
    sourceVideo.playsInline = true;
    sourceVideo.load();

    await waitForVideo(sourceVideo);

    const duration = sourceVideo.duration;

    if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("Video duration could not be detected.");
    }

    const frameCount = Math.min(60, Math.max(2, Math.ceil(duration * 3)));
    const settings = getSettings();
    const width = settings.width;
    const height = Math.round(width * 10 / 16);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });

    log("Reading video frames...");

    for (let i = 0; i < frameCount; i++) {
        const time = Math.min(
            duration - 0.05,
            (duration * i) / frameCount
        );

        await seekVideo(sourceVideo, Math.max(0, time));

        const ratio = sourceVideo.videoWidth / sourceVideo.videoHeight;
        const targetRatio = 16 / 10;

        let sx = 0;
        let sy = 0;
        let sw = sourceVideo.videoWidth;
        let sh = sourceVideo.videoHeight;

        if (ratio > targetRatio) {
            sw = sourceVideo.videoHeight * targetRatio;
            sx = (sourceVideo.videoWidth - sw) / 2;
        } else {
            sh = sourceVideo.videoWidth / targetRatio;
            sy = (sourceVideo.videoHeight - sh) / 2;
        }

        ctx.drawImage(
            sourceVideo,
            sx, sy, sw, sh,
            0, 0, width, height
        );

        animationFrames.push(convertPixels(ctx, width, height));

        if (i % 5 === 0) {
            log("Processed frame " + (i + 1) + " of " + frameCount);
        }
    }

    if (!animationFrames.length) {
        throw new Error("No video frames were generated.");
    }

    outputCanvas = canvas;
    currentFrame = 0;

    displayOutput(animationFrames[0]);
    updateVideoProgress();

    const playBtn = $("playBtn");
    if (playBtn) playBtn.disabled = false;

    log("Video ASCII animation is ready.");
}

/* ---------------- VIDEO PLAYBACK ---------------- */

function stopAnimation() {
    if (animationTimer) {
        clearInterval(animationTimer);
        animationTimer = null;
    }

    animationPlaying = false;

    const playBtn = $("playBtn");
    if (playBtn) playBtn.textContent = "PLAY";
}

function updateVideoProgress() {
    const progress = $("progress");
    const timeLabel = $("timeLabel");

    if (progress && animationFrames.length) {
        progress.max = animationFrames.length - 1;
        progress.value = currentFrame;
    }

    if (timeLabel && animationFrames.length) {
        const seconds = currentFrame / 3;
        const total = animationFrames.length / 3;

        timeLabel.textContent =
            seconds.toFixed(1) + "s / " + total.toFixed(1) + "s";
    }
}

function playAnimation() {
    if (!animationFrames.length) {
        message(generationMessage, "Generate a video first.");
        return;
    }

    if (animationPlaying) {
        stopAnimation();
        return;
    }

    animationPlaying = true;

    const playBtn = $("playBtn");
    if (playBtn) playBtn.textContent = "PAUSE";

    animationTimer = setInterval(() => {
        currentFrame++;

        if (currentFrame >= animationFrames.length) {
            currentFrame = 0;
        }

        displayOutput(animationFrames[currentFrame]);
        updateVideoProgress();
    }, 1000 / 3);
}

if ($("playBtn")) {
    $("playBtn").addEventListener("click", playAnimation);
}

if ($("restartBtn")) {
    $("restartBtn").addEventListener("click", () => {
        stopAnimation();
        currentFrame = 0;

        if (animationFrames.length) {
            displayOutput(animationFrames[0]);
            updateVideoProgress();
        }
    });
}

if ($("progress")) {
    $("progress").addEventListener("input", event => {
        if (!animationFrames.length) return;

        stopAnimation();

        currentFrame = Number(event.target.value);
        displayOutput(animationFrames[currentFrame]);
        updateVideoProgress();
    });
}

/* ---------------- AUDIO CONTROL ---------------- */

if ($("audioToggle")) {
    $("audioToggle").addEventListener("click", () => {
        if (!sourceVideo) return;

        sourceVideo.muted = !sourceVideo.muted;

        $("audioToggle").textContent =
            sourceVideo.muted ? "AUDIO OFF" : "AUDIO ON";
    });
}

/* ---------------- OUTPUT CANVAS ---------------- */

function textToCanvas(text) {
    const lines = text.split("\n");
    const width = lines[0]?.length || 1;
    const height = lines.length;

    const canvas = document.createElement("canvas");

    const fontSize = 8;
    canvas.width = width * fontSize;
    canvas.height = height * fontSize;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#080511";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.font = fontSize + "px monospace";
    ctx.textBaseline = "top";

    lines.forEach((line, index) => {
        ctx.fillText(line, 0, index * fontSize);
    });

    return canvas;
}

/* ---------------- DOWNLOAD HELPERS ---------------- */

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

function exportText() {
    if (!outputText) {
        message(generationMessage, "There is no output to save.");
        return;
    }

    downloadBlob(
        new Blob([outputText], { type: "text/plain;charset=utf-8" }),
        "daduana-studio-ascii.txt"
    );
}

function exportImage() {
    const text = animationFrames.length
        ? animationFrames[currentFrame]
        : outputText;

    if (!text) {
        message(generationMessage, "Generate something first.");
        return;
    }

    const canvas = textToCanvas(text);

    canvas.toBlob(blob => {
        if (blob) downloadBlob(blob, "daduana-studio.png");
    }, "image/png");
}

function exportVideo() {
    if (!animationFrames.length) {
        message(generationMessage, "Generate a video first.");
        return;
    }

    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
        message(generationMessage, "Video export is not supported by this browser. Try Chrome.");
        return;
    }

    const canvas = document.createElement("canvas");
    const width = animationFrames[0].split("\n")[0].length;
    const height = animationFrames[0].split("\n").length;

    canvas.width = width * 8;
    canvas.height = height * 8;

    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(3);

    let recorder;

    try {
        const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
            ? "video/webm;codecs=vp9"
            : "video/webm";

        recorder = new MediaRecorder(stream, { mimeType: mime });
    } catch {
        message(generationMessage, "Your browser cannot create this video format.");
        stream.getTracks().forEach(track => track.stop());
        return;
    }

    const chunks = [];

    recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
    };

    recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        downloadBlob(blob, "daduana-studio-animation.webm");
        stream.getTracks().forEach(track => track.stop());
        message(generationMessage, "Video export completed.");
    };

    recorder.start();

    let index = 0;

    const drawFrame = () => {
        const lines = animationFrames[index].split("\n");

        ctx.fillStyle = "#080511";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffffff";
        ctx.font = "8px monospace";
        ctx.textBaseline = "top";

        lines.forEach((line, row) => {
            ctx.fillText(line, 0, row * 8);
        });

        index++;

        if (index >= animationFrames.length) {
            clearInterval(timer);
            recorder.stop();
        }
    };

    drawFrame();

    const timer = setInterval(drawFrame, 1000 / 3);
    message(generationMessage, "Creating downloadable ASCII video...");
}

/* ---------------- EXPORT BUTTONS ---------------- */

[
    ["saveTxtBtn", exportText],
    ["savePngBtn", exportImage],
    ["exportImageBtn", exportImage],
    ["saveVideoBtn", exportVideo],
    ["exportVideoBtn", exportVideo]
].forEach(([id, callback]) => {
    const button = $(id);
    if (button) button.addEventListener("click", callback);
});

/* ---------------- CLEAR OUTPUT ---------------- */

if ($("clearBtn")) {
    $("clearBtn").addEventListener("click", () => {
        stopAnimation();

        animationFrames = [];
        outputText = "";
        outputCanvas = null;
        currentFrame = 0;

        if (asciiOutput) {
            asciiOutput.textContent = "";
            asciiOutput.style.display = "none";
        }

        if (placeholder) placeholder.style.display = "flex";

        if (stage) stage.classList.remove("has-output");

        if ($("outputStatus")) {
            $("outputStatus").textContent = "Waiting for output";
        }

        message(generationMessage, "Output cleared.");
        log("Workspace cleared.");
    });
}

/* ---------------- FULLSCREEN ---------------- */

if ($("fullscreenBtn")) {
    $("fullscreenBtn").addEventListener("click", async () => {
        try {
            if (!document.fullscreenElement) {
                await stage?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            message(generationMessage, "Fullscreen is not available.");
        }
    });
}

/* ---------------- KAKASHI SHOWCASE ---------------- */

const kakashi = $("kakashiPortrait");

if (kakashi) {
    kakashi.innerHTML = `
<pre class="kakashi-art">
<span style="color:#dce7f5">             /\\  /\\</span>
<span style="color:#dce7f5">          ///  ////  \\\\</span>
<span style="color:#b8c9e0">        ////  //////  \\\\\\</span>
<span style="color:#e6edf7">       /  /  /  /  /  /  \\</span>
<span style="color:#b8c9e0">      /  /  /  /  /  /  /  \\</span>
<span style="color:#dce7f5">     |  /   _________   \\  |</span>
<span style="color:#dce7f5">     |     /         \\     |</span>
<span style="color:#8bb9ed">     |    |  ◉   ◉   |    |</span>
<span style="color:#dce7f5">     |    |     ^     |    |</span>
<span style="color:#dce7f5">     |    |  -------  |    |</span>
<span style="color:#9fb1c9">     |    |  ///////  |    |</span>
<span style="color:#9fb1c9">     |    |  ///////  |    |</span>
<span style="color:#dce7f5">      \\   \\_________/   /</span>
<span style="color:#b8c9e0">       \\_____________/</span>
<span style="color:#7295c5">          /  /   \\  \\</span>
<span style="color:#7295c5">         /__/     \\__\\</span>
<span style="color:#dce7f5">       KAKASHI HATAKE</span>
</pre>
`;
}

/* ---------------- ADMIN COLOR CONTROLS ---------------- */

const adminAccent = $("adminAccent");

if (adminAccent) {
    adminAccent.addEventListener("input", event => {
        document.documentElement.style.setProperty(
            "--purple",
            event.target.value
        );
    });
}

if ($("resetAccentBtn")) {
    $("resetAccentBtn").addEventListener("click", () => {
        document.documentElement.style.setProperty("--purple", "#9b5cff");
        if (adminAccent) adminAccent.value = "#9b5cff";
    });
}

/* ---------------- TOKEN SHOP ---------------- */

const shop = $("tokenShop");

if (shop) {
    shop.querySelectorAll("a").forEach(link => {
        if (link.href.includes("wa.me")) return;

        link.href = "https://wa.me/" + WHATSAPP_NUMBER +
            "?text=" + encodeURIComponent(
                "Hello, I want to purchase a Daduana Studio token."
            );

        link.target = "_blank";
        link.rel = "noopener";
    });
}

/* ---------------- AREEBA WELCOME ---------------- */

function showAreebaWelcome() {
    const welcome = $("areebaWelcome");

    if (!welcome) return;

    welcome.classList.add("show");

    startFireworks();

    const close = $("closeAreebaWelcome");

    if (close) {
        close.onclick = () => {
            welcome.classList.remove("show");
            stopFireworks();
        };
    }
}

let fireworksAnimation = null;

function startFireworks() {
    const canvas = $("fxCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resize();

    window.addEventListener("resize", resize);

    function burst() {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.55;
        const colors = ["#ff4fc8", "#9b5cff", "#5be7ff", "#ffd166"];

        for (let i = 0; i < 35; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 4;

            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 50 + Math.random() * 30,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (Math.random() < 0.07) burst();

        particles = particles.filter(p => p.life > 0);

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.025;
            p.life--;

            ctx.globalAlpha = Math.max(0, p.life / 70);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.globalAlpha = 1;

        fireworksAnimation = requestAnimationFrame(animate);
    }

    stopFireworks();
    animate();
}

function stopFireworks() {
    if (fireworksAnimation) {
        cancelAnimationFrame(fireworksAnimation);
        fireworksAnimation = null;
    }

    const canvas = $("fxCanvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

/* ---------------- INITIALIZATION ---------------- */

if (app) app.style.display = "none";
if (gate) gate.style.display = "flex";

if ($("adminControls")) {
    $("adminControls").style.display = "none";
}

if ($("playBtn")) {
    $("playBtn").disabled = true;
}

if ($("progress")) {
    $("progress").value = 0;
}

updateAccessDisplay();

log("Daduana Studio engine initialized.");
log("Waiting for access...");

/* ---------------- END OF DADUANA STUDIO ---------------- */

})();
               
