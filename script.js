
/* ==========================================
   DADUANA STUDIO — MAIN ENGINE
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
let generationAuthorized = false;
let currentAdmin = false;

const ramp =
  "@#W$9876543210?!abc;:+=-,._ ";


/* ==========================================
   KAKASHI SHOWCASE PORTRAIT
   ========================================== */

function drawKakashi() {
  const art = [
"              111111111              ",
"           111222222221111           ",
"         112222222222222211          ",
"        12222222222222222221         ",
"       1222333333333333222221        ",
"      122233333333333333322221       ",
"     12223333333333333333322221      ",
"     12223333333333333333322221      ",
"    1222333333333333333333322221     ",
"    1222333333333333333333322221     ",
"    1222333333333333333333322221     ",
"    1222333333333333333333322221     ",
"     12223333333333333333322221      ",
"      122233333333333333322221       ",
"       1222333333333333222221        ",
"        1222333333333222221          ",
"          122233333222221            ",
"            1223332221               ",
"             1233321                 ",
"              12321                  ",
"          444444444444444            ",
"        4444555555555554444          ",
"       444455555555555554444         ",
"      44445555555555555554444        ",
"     4444555555555555555554444       ",
"    444455555555555555555554444      ",
"   44445555555555555555555554444     ",
"  4444555555555555555555555554444    ",
"  4444555555555555555555555554444    ",
"   44445555555555555555555554444     ",
"    444455555555555555555554444      ",
"      4444555555555555555444         ",
"        444455555555554444           ",
"           44444444444               ",
"          6666666666666              ",
"        66666666666666666            ",
"      666666666666666666666          ",
"     66666666666666666666666         ",
"    6666666666666666666666666        ",
"   666666666666666666666666666       ",
"  66666666666666666666666666666      "
  ];

  const portrait = $("kakashiPortrait");
  if (!portrait) return;

  portrait.innerHTML = art.map(line =>
    [...line].map(char => {
      if (char === " ") return " ";
      return `<span class="k-digit d${char}">${char}</span>`;
    }).join("")
  ).join("\n");
}

drawKakashi();


/* ==========================================
   ACCESS AND TOKEN SYSTEM
   ========================================== */

function getUsedCodes() {
  try {
    return JSON.parse(
      localStorage.getItem("daduanaUsedCodes") || "[]"
    );
  } catch {
    return [];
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
    $("usageStatus").textContent = "TOKEN READY";
  } else {
    $("usageStatus").textContent = "TOKEN REQUIRED";
  }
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

    if (getUsedCodes().includes(code)) {
      $("gateMessage").textContent =
        "This token has already been used.";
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

/* Restore an existing session */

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

  // One free IMAGE generation only.
  if (
    kind === "image" &&
    localStorage.getItem("daduanaFreeImageUsed") !== "yes"
  ) {
    localStorage.setItem("daduanaFreeImageUsed", "yes");
    updateUsageStatus();
    return true;
  }

  let code = sessionStorage.getItem("daduanaPendingToken");

  // Ask for a token when one is required.
  if (!code) {
    code = prompt(
      "A token is required for this generation.\nPrice: Rs. 250 per token."
    );

    if (!code) return false;

    code = code.trim().toUpperCase();
  }

  if (!USER_CODES.includes(code)) {
    alert("Invalid token.");
    return false;
  }

  const used = getUsedCodes();

  if (used.includes(code)) {
    alert("This token has already been used.");
    sessionStorage.removeItem("daduanaPendingToken");
    updateUsageStatus();
    return false;
  }

  used.push(code);

  localStorage.setItem(
    "daduanaUsedCodes",
    JSON.stringify(used)
  );

  sessionStorage.removeItem("daduanaPendingToken");

  updateUsageStatus();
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
      kind === "image"
        ? "PNG · JPG · WEBP"
        : "MP4 · WEBM";
  };
});


/* ==========================================
   FILE LOADING
   ========================================== */

input.onchange = e => {
  loadFile(e.target.files[0]);
};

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

  if (kind === "image") {
    image = new Image();

    image.onload = () => {
      $("convertBtn").disabled = false;
    };

    image.onerror = () => {
      alert("Could not load this image.");
    };

    image.src = fileURL;

  } else {
    video.src = fileURL;
    video.load();

    video.onloadedmetadata = () => {
      $("convertBtn").disabled = false;
    };

    video.onerror = () => {
      alert("Could not load this video.");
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

  if (fileURL) {
    URL.revokeObjectURL(fileURL);
  }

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

  drawKakashi();
}

$("clearBtn").onclick = clearMedia;


/* ==========================================
   IMAGE AND VIDEO DIMENSIONS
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
   HIGH DETAIL MONOCHROME ENGINE
   ========================================== */

function makeRows(source) {
  const size = dimensions(source);

  if (!size.width || !size.height) return [];

  const maxWidth = kind === "video" ? 155 : 205;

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

      // Improve contrast without destroying details.
      const contrast = Math.max(
        0,
        Math.min(255, (luminance - 128) * 1.22 + 128)
      );

      const index = Math.min(
        ramp.length - 1,
        Math.floor(
          (255 - contrast) / 256 * ramp.length
        )
      );

      line += ramp[index];
    }

    result.push(line);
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

  // Fit the output to the available preview width.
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

    const end = Math.min(
      position + speed,
      lines.length
    );

    output.textContent +=
      lines.slice(position, end).join("\n") +
      (end < lines.length ? "\n" : "");

    position = end;

    if (position < lines.length) {
      setTimeout(() => requestAnimationFrame(step), 18);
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

  const lines = makeRows(image);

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

  $("timeLabel").textContent =
    formatTime(video.currentTime);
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
    new Blob([lastText], {
      type: "text/plain"
    }),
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

  // Include original video audio when the browser supports it.
  let audioStream = null;

  try {
    const capture =
      video.captureStream || video.mozCaptureStream;

    if (capture) {
      audioStream = capture.call(video);

      audioStream.getAudioTracks().forEach(track => {
        stream.addTrack(track);
      });
    }
  } catch (error) {
    console.warn("Audio capture unavailable:", error);
  }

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

  const wasPaused = video.paused;
  const oldTime = video.currentTime;
  const oldMuted = video.muted;

  recording = true;

  video.pause();

  try {
    video.currentTime = 0;

    await new Promise(resolve => {
      video.addEventListener("seeked", resolve, {
        once: true
      });
    });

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

      const longest = Math.max(
        1,
        ...lines.map(line => line.length)
      );

      const font = Math.min(
        8,
        width / (longest * 0.62)
      );

      ctx.font = font + "px monospace";
      ctx.fillStyle = "#eee";
      ctx.textBaseline = "top";

      const lineHeight = font * 1.2;
      const totalHeight = lines.length * lineHeight;
      const startY = Math.max(
        0,
        (height - totalHeight) / 2
      );

      lines.forEach((line, i) => {
        ctx.fillText(
          line,
          10,
          startY + i * lineHeight
        );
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

    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
    }

    if (parts.length) {
      download(
        new Blob(parts, { type: "video/webm" }),
        "daduana-ascii.webm"
      );
    }

    video.muted = oldMuted;
    video.currentTime = oldTime;

    if (!wasPaused) {
      video.play().catch(() => {});
    }
  };

  paint();
}

$("saveVideoBtn").onclick = recordVideo;
$("exportVideoBtn").onclick = recordVideo;

/* END OF DADUANA STUDIO ENGINE */
 
