
const USER_CODES = [
"DUA7-K9PX-4M2Q","X8TR-5NQ2-L7VA","M4KP-9W3D-R6TX","Q2VN-8J5C-H9LM","7FWD-3RKP-6XAZ",
"N9HC-2T8M-V5QB","P6LX-4KQ9-2WNR","3JVA-7M5X-Q8DP","T5QK-9B2N-4HWC","R8MD-6X3P-K7VA",
"W2CN-5L9Q-8TRJ","H7XP-3V4K-M9QD","4KRM-8N2T-X6VP","V9QJ-5D7C-3LXA","C6TW-2P8M-9RKN",
"8MZP-4H6V-Q2JD","L3XN-7K9R-5WQC","D5VA-8Q2M-6JTP","Y4RK-9C3W-7NMX","2PHT-6V8J-K5QD"
];
const ADMIN_CODE = "KHANDANI";

const $ = id => document.getElementById(id);
const gate=$("gate"), app=$("app");
const input=$("mediaFile"), output=$("asciiOutput");
const stage=$("stage"), video=$("sourceVideo");

let kind="image", image=null, fileURL=null;
let playing=false, loop=true, raf=0;
let lastText="", rows=[], renderId=0;
let lastVideoRender=0, recording=false;

const ramp="@#W$9876543210?!abc;:+=-,._ ";

function unlock(){
  const code=$("accessCode").value.trim().toUpperCase();

  if(code===ADMIN_CODE){
    sessionStorage.setItem("daduanaAdmin","yes");
    openStudio(true);
    return;
  }

  if(!USER_CODES.includes(code)){
    $("gateMessage").textContent="Invalid access code.";
    return;
  }

  const used=JSON.parse(localStorage.getItem("daduanaUsedCodes")||"[]");

  if(used.includes(code)){
    $("gateMessage").textContent="This code has already been used.";
    return;
  }

  used.push(code);
  localStorage.setItem("daduanaUsedCodes",JSON.stringify(used));
  sessionStorage.setItem("daduanaGuest","yes");
  openStudio(false);
}

function openStudio(admin){
  gate.classList.add("hidden");
  app.classList.remove("hidden");
  $("accessLabel").textContent=admin?"ADMIN":"GUEST";
  $("usageStatus").textContent=admin?"UNLIMITED SESSION":"SESSION ACTIVE";
}

$("unlockBtn").onclick=unlock;
$("accessCode").addEventListener("keydown",e=>{
  if(e.key==="Enter")unlock();
});

if(sessionStorage.getItem("daduanaAdmin")==="yes")openStudio(true);
else if(sessionStorage.getItem("daduanaGuest")==="yes")openStudio(false);

document.querySelectorAll(".tab").forEach(btn=>{
  btn.onclick=()=>{
    document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    kind=btn.dataset.kind;
    input.accept=kind==="image"?"image/*":"video/*";
    $("fileTypes").textContent=kind==="image"?"PNG · JPG · WEBP":"MP4 · WEBM";
  };
});

input.onchange=e=>loadFile(e.target.files[0]);

function loadFile(file){
  if(!file)return;

  if(kind==="image"&&!file.type.startsWith("image/")||
     kind==="video"&&!file.type.startsWith("video/")){
    alert("Choose a valid "+kind+" file.");
    return;
  }

  clearMedia();
  fileURL=URL.createObjectURL(file);
  $("fileInfo").textContent=file.name;
  $("placeholder").style.display="none";

  if(kind==="image"){
    image=new Image();
    image.onload=()=>{
      $("previewState");
      $("convertBtn").disabled=false;
      $("savePngBtn").disabled=false;
      $("saveTxtBtn").disabled=false;
      renderImage();
    };
    image.onerror=()=>alert("Could not load this image.");
    image.src=fileURL;
  } else {
    video.src=fileURL;
    video.load();

    video.onloadedmetadata=()=>{
      $("convertBtn").disabled=false;
      $("playBtn").disabled=false;
      $("restartBtn").disabled=false;
      $("saveVideoBtn").disabled=false;
      $("exportVideoBtn").disabled=false;
      drawVideoFrame(true);
    };
  }
}

function clearMedia(){
  cancelAnimationFrame(raf);
  renderId++;
  playing=false;
  image=null;

  video.pause();
  video.removeAttribute("src");
  video.load();

  if(fileURL)URL.revokeObjectURL(fileURL);
  fileURL=null;

  output.textContent="";
  output.style.display="none";
  lastText="";
  rows=[];
  $("progress").style.width="0%";
  $("timeLabel").textContent="00:00";
  $("playBtn").textContent="▶";
  $("playBtn").disabled=true;
  $("restartBtn").disabled=true;
  $("savePngBtn").disabled=true;
  $("saveTxtBtn").disabled=true;
  $("saveVideoBtn").disabled=true;
  $("exportImageBtn").disabled=true;
  $("exportVideoBtn").disabled=true;
  $("convertBtn").disabled=true;
  $("fileInfo").textContent="No file selected";
  $("placeholder").style.display="block";
}

function dimensions(source){
  const width=kind==="video"?video.videoWidth:source.naturalWidth;
  const height=kind==="video"?video.videoHeight:source.naturalHeight;
  return {width,height};
}

function makeRows(source){
  const size=dimensions(source);
  if(!size.width||!size.height)return [];

  // Keep detail high while avoiding excessive phone processing.
  const width=Math.min(135,Math.max(75,Math.round(size.width/7)));
  const height=Math.max(1,Math.round(width*size.height/size.width*0.48));

  const c=document.createElement("canvas");
  c.width=width;
  c.height=height;

  const cx=c.getContext("2d",{willReadFrequently:true});
  cx.drawImage(source,0,0,width,height);

  const pixels=cx.getImageData(0,0,width,height).data;
  const result=[];

  for(let y=0;y<height;y++){
    let line="";
    for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      const luminance=
        pixels[i]*0.299+
        pixels[i+1]*0.587+
        pixels[i+2]*0.114;

      const index=Math.min(
        ramp.length-1,
        Math.floor((255-luminance)/256*ramp.length)
      );

      line+=ramp[index];
    }
    result.push(line);
  }
  return result;
}

function showRows(lines){
  rows=lines;
  lastText=lines.join("\n");
  output.textContent="";
  output.style.display="block";
  output.style.width="max-content";
  output.style.color="#f1f1f1";
  output.style.textShadow="0 0 3px #ffffff55";
  $("placeholder").style.display="none";

  $("savePngBtn").disabled=false;
  $("saveTxtBtn").disabled=false;
  $("exportImageBtn").disabled=false;
}

function renderProgressively(lines){
  const id=++renderId;
  showRows(lines);

  let position=0;
  const speed=4;

  function step(){
    if(id!==renderId)return;

    const end=Math.min(position+speed,lines.length);
    const fragment=lines.slice(position,end).join("\n");
    output.textContent+=fragment+(end<lines.length?"\n":"");
    position=end;

    if(position<lines.length){
      setTimeout(()=>requestAnimationFrame(step),12);
    }
  }

  step();
}

function renderImage(){
  if(!image)return;
  renderProgressively(makeRows(image));
}

$("convertBtn").onclick=()=>{
  if(image)renderImage();
  else if(video)drawVideoFrame(true);
};

function drawVideoFrame(force=false){
  if(!video||video.readyState<2||!video.videoWidth)return;

  const now=performance.now();
  if(!force&&now-lastVideoRender<85)return;
  lastVideoRender=now;

  const lines=makeRows(video);
  showRows(lines);
  output.textContent=lastText;

  $("progress").style.width=
    (video.currentTime/video.duration*100||0)+"%";

  $("timeLabel").textContent=formatTime(video.currentTime);
}

function formatTime(seconds){
  if(!isFinite(seconds))return"00:00";
  return String(Math.floor(seconds/60)).padStart(2,"0")+":"+
         String(Math.floor(seconds%60)).padStart(2,"0");
}

function animateVideo(){
  if(!playing)return;
  drawVideoFrame();
  raf=requestAnimationFrame(animateVideo);
}

$("playBtn").onclick=async()=>{
  if(!video.src)return;

  if(video.paused){
    video.muted=!$("audioToggle").checked;
    try{
      await video.play();
      playing=true;
      $("playBtn").textContent="Ⅱ";
      animateVideo();
    }catch(error){
      alert("Video playback could not start.");
    }
  }else{
    video.pause();
    playing=false;
    cancelAnimationFrame(raf);
    $("playBtn").textContent="▶";
  }
};

video.addEventListener("ended",()=>{
  playing=false;
  cancelAnimationFrame(raf);
  $("playBtn").textContent="▶";
  if(loop){
    video.currentTime=0;
    drawVideoFrame(true);
    video.play().then(()=>{
      playing=true;
      $("playBtn").textContent="Ⅱ";
      animateVideo();
    }).catch(()=>{});
  }
});

video.addEventListener("pause",()=>{
  if(!recording){
    playing=false;
    cancelAnimationFrame(raf);
    $("playBtn").textContent="▶";
  }
});

$("restartBtn").onclick=()=>{
  if(!video.src)return;
  video.currentTime=0;
  drawVideoFrame(true);
};

$("audioToggle").onchange=()=>{
  video.muted=!$("audioToggle").checked;
};

$("clearBtn").onclick=clearMedia;

$("fullscreenBtn").onclick=()=>{
  if(stage.requestFullscreen)stage.requestFullscreen();
  else if(stage.webkitRequestFullscreen)stage.webkitRequestFullscreen();
};

function download(blob,name){
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}

$("saveTxtBtn").onclick=()=>{
  if(lastText)download(
    new Blob([lastText],{type:"text/plain"}),
    "daduana-ascii.txt"
  );
};

function makeImageCanvas(){
  if(!rows.length)return null;

  const font=9;
  const width=rows[0].length*font*.61+20;
  const height=rows.length*font*1.15+20;

  const c=document.createElement("canvas");
  c.width=width;
  c.height=height;

  const cx=c.getContext("2d");
  cx.fillStyle="#050505";
  cx.fillRect(0,0,width,height);
  cx.fillStyle="#f1f1f1";
  cx.font=font+"px monospace";
  cx.textBaseline="top";

  rows.forEach((line,i)=>{
    cx.fillText(line,10,10+i*font*1.15);
  });

  return c;
}

function savePng(){
  const c=makeImageCanvas();
  if(c)c.toBlob(blob=>download(blob,"daduana-ascii.png"));
}

$("savePngBtn").onclick=savePng;
$("exportImageBtn").onclick=savePng;

async function recordVideo(){
  if(!video.src||!video.duration){
    alert("Load a video first.");
    return;
  }

  if(!HTMLCanvasElement.prototype.captureStream||!window.MediaRecorder){
    alert("Video export is not supported by this browser.");
    return;
  }

  const width=960,height=600;
  const c=document.createElement("canvas");
  c.width=width;
  c.height=height;
  const cx=c.getContext("2d");

  const stream=c.captureStream(12);
  let recorder;

  try{
    recorder=new MediaRecorder(stream,{mimeType:"video/webm"});
  }catch(error){
    stream.getTracks().forEach(t=>t.stop());
    alert("WebM recording is not supported.");
    return;
  }

  const parts=[];
  recorder.ondataavailable=e=>{
    if(e.data.size)parts.push(e.data);
  };

  recorder.onstop=()=>{
    recording=false;
    stream.getTracks().forEach(t=>t.stop());
    if(parts.length)download(
      new Blob(parts,{type:"video/webm"}),
      "daduana-ascii.webm"
    );
  };

  const wasPaused=video.paused;
  const oldTime=video.currentTime;
  const oldMuted=video.muted;

  recording=true;
  video.pause();
  video.currentTime=0;

  await new Promise(resolve=>{
    video.addEventListener("seeked",resolve,{once:true});
  });

  video.muted=!$("audioToggle").checked;
  recorder.start();
  await video.play();

  function paint(){
    if(recorder.state!=="recording")return;

    cx.fillStyle="#050505";
    cx.fillRect(0,0,width,height);

    if(video.readyState>=2){
      const lines=makeRows(video);
      const font=Math.min(8,width/(lines[0]?.length||1)*.9);
      cx.font=font+"px monospace";
      cx.fillStyle="#eee";
      cx.textBaseline="top";

      const lineHeight=font*1.2;
      const totalHeight=lines.length*lineHeight;
      const startY=Math.max(0,(height-totalHeight)/2);

      lines.forEach((line,i)=>{
        cx.fillText(line,10,startY+i*lineHeight);
      });
    }

    if(video.ended){
      recorder.stop();
      video.pause();
      video.muted=oldMuted;
      video.currentTime=oldTime;
      if(!wasPaused)video.play();
      return;
    }

    requestAnimationFrame(paint);
  }

  paint();
}

$("saveVideoBtn").onclick=recordVideo;
$("exportVideoBtn").onclick=recordVideo;
  
