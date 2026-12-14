const USER_CODES = [
"DUA7-K9PX-4M2Q","X8TR-5NQ2-L7VA","M4KP-9W3D-R6TX","Q2VN-8J5C-H9LM","7FWD-3RKP-6XAZ",
"N9HC-2T8M-V5QB","P6LX-4KQ9-2WNR","3JVA-7M5X-Q8DP","T5QK-9B2N-4HWC","R8MD-6X3P-K7VA",
"W2CN-5L9Q-8TRJ","H7XP-3V4K-M9QD","4KRM-8N2T-X6VP","V9QJ-5D7C-3LXA","C6TW-2P8M-9RKN",
"8MZP-4H6V-Q2JD","L3XN-7K9R-5WQC","D5VA-8Q2M-6JTP","Y4RK-9C3W-7NMX","2PHT-6V8J-K5QD"
];
const ADMIN_CODE = "KHANDANI";
const $ = id => document.getElementById(id);
let kind="image", image=null, video=null, raf=0, playing=false, loop=true, showOriginal=false, lastText="", frameCanvas=null, recorder=null, chunks=[];

const gate=$("gate"), app=$("app"), fileInput=$("mediaFile"), output=$("asciiOutput"), stage=$("stage"), canvas=$("artCanvas"), ctx=canvas.getContext("2d");
function unlock(){
  const code=$("accessCode").value.trim().toUpperCase();
  if(code===ADMIN_CODE){sessionStorage.setItem("daduanaAdmin","yes");openStudio(true);return;}
  if(!USER_CODES.includes(code)){ $("gateMessage").textContent="That access code is not valid."; return; }
  const used=JSON.parse(localStorage.getItem("daduanaUsedCodes")||"[]");
  if(used.includes(code)){ $("gateMessage").textContent="This one-time code has already been redeemed."; return; }
  used.push(code); localStorage.setItem("daduanaUsedCodes",JSON.stringify(used));
  sessionStorage.setItem("daduanaGuest","yes"); openStudio(false);
}
function openStudio(admin){
  gate.classList.add("hidden");app.classList.remove("hidden");
  $("accessLabel").textContent=admin?"ADMIN ACCESS":"ONE-TIME GUEST";
  $("usageStatus").textContent=admin?"ADMIN — UNLIMITED":"GUEST CODE REDEEMED";
  $("usageDetail").textContent=admin?"Unlimited studio access for this session.":"This code has been redeemed on this browser.";
}
$("unlockBtn").addEventListener("click",unlock);
$("accessCode").addEventListener("keydown",e=>{if(e.key==="Enter")unlock();});
if(sessionStorage.getItem("daduanaAdmin")==="yes")openStudio(true);
else if(sessionStorage.getItem("daduanaGuest")==="yes"){gate.classList.add("hidden");app.classList.remove("hidden");$("accessLabel").textContent="GUEST SESSION";$("usageStatus").textContent="SESSION ACTIVE";}

document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  kind=btn.dataset.kind; fileInput.accept=kind==="image"?"image/*":"video/*";
  $("fileTypes").textContent=kind==="image"?"PNG · JPG · WEBP":"MP4 · WEBM · MOV";
}));
fileInput.addEventListener("change",e=>loadFile(e.target.files[0]));
const drop=document.querySelector(".dropzone");
drop.addEventListener("dragover",e=>{e.preventDefault();drop.style.borderColor="#e879f9";});
drop.addEventListener("dragleave",()=>drop.style.borderColor="");
drop.addEventListener("drop",e=>{e.preventDefault();drop.style.borderColor="";const f=e.dataTransfer.files[0];if(f)loadFile(f);});
function loadFile(file){
  if(!file)return;
  if(kind==="image"&&!file.type.startsWith("image/")||kind==="video"&&!file.type.startsWith("video/")){alert("Please choose a "+kind+" file.");return;}
  stopVideo(); image=null;video=null; $("fileInfo").textContent=file.name;
  const url=URL.createObjectURL(file);
  if(kind==="image"){
    image=new Image();image.onload=()=>{ $("previewState").textContent="IMAGE LOADED";$("convertBtn").disabled=false;renderImage();URL.revokeObjectURL(url);};image.src=url;
  }else{
    video=$("sourceVideo");video.src=url;video.loop=loop;video.muted=!$("audioToggle").checked;
    video.onloadedmetadata=()=>{$("previewState").textContent="VIDEO READY";$("convertBtn").disabled=false;$("playBtn").disabled=false;$("restartBtn").disabled=false;$("saveVideoBtn").disabled=false;$("exportVideoBtn").disabled=false;renderVideoFrame();};
  }
}
function settings(){return {width:+$("density").value,font:+$("fontSize").value,contrast:+$("contrast").value,brightness:+$("brightness").value,color:$("colorMode").value};}
function colorFor(mode){return mode==="purple"?"#d58aff":mode==="white"?"#f0edff":mode==="original"?"#c9c9d0":"#74f5bd";}
function drawAscii(source){
  const s=settings(), w=s.width, h=Math.max(1,Math.round(w*source.height/source.width*0.48));
  const off=document.createElement("canvas");off.width=w;off.height=h;const o=off.getContext("2d",{willReadFrequently:true});
  o.drawImage(source,0,0,w,h);const data=o.getImageData(0,0,w,h).data;
  const ramp="@#W$9876543210?!abc;:+=-,._ ";
  let lines=[];
  for(let y=0;y<h;y++){let line="";for(let x=0;x<w;x++){let i=(y*w+x)*4;let lum=(data[i]*.299+data[i+1]*.587+data[i+2]*.114-128)*s.contrast+128+s.brightness;lum=Math.max(0,Math.min(255,lum));line+=ramp[Math.min(ramp.length-1,Math.floor((255-lum)/256*ramp.length))];}lines.push(line);}
  lastText=lines.join("\n");output.textContent=lastText;output.style.display="block";$("stage").querySelector(".placeholder").style.display="none";
  output.style.fontSize=s.font+"px";output.style.color=colorFor(s.color);output.style.lineHeight="1";output.style.textShadow=s.color==="original"?"none":"0 0 5px currentColor";
  canvas.hidden=true;output.hidden=false;$("savePngBtn").disabled=false;$("saveTxtBtn").disabled=false;$("exportImageBtn").disabled=false;$("previewState").textContent="ASCII RENDERED";
}
function renderImage(){if(image)drawAscii(image);}
function renderVideoFrame(){if(!video||video.readyState<2)return;drawAscii(video);$("progress").style.width=(video.currentTime/video.duration*100||0)+"%";$("timeLabel").textContent=formatTime(video.currentTime);}
function formatTime(t){if(!isFinite(t))return"00:00";return String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.floor(t%60)).padStart(2,"0");}
function animate(){if(!video||video.paused)return;renderVideoFrame();raf=requestAnimationFrame(animate);}
function stopVideo(){cancelAnimationFrame(raf);playing=false;if(video){video.pause();video.removeAttribute("src");video.load();}}
$("convertBtn").addEventListener("click",()=>{if(image)renderImage();else if(video){renderVideoFrame();$("playBtn").disabled=false;}});
$("playBtn").addEventListener("click",()=>{if(!video)return;if(video.paused){video.muted=!$("audioToggle").checked;video.play();playing=true;$("playBtn").textContent="Ⅱ";animate();}else{video.pause();playing=false;cancelAnimationFrame(raf);$("playBtn").textContent="▶";}});
video=$("sourceVideo");
video.addEventListener("ended",()=>{$("playBtn").textContent="▶";playing=false;if(loop){video.currentTime=0;video.play();animate();}});
$("restartBtn").addEventListener("click",()=>{if(video){video.currentTime=0;renderVideoFrame();}});
$("audioToggle").addEventListener("change",()=>{if(video)video.muted=!$("audioToggle").checked;});
$("loopBtn").addEventListener("click",()=>{loop=!loop;video.loop=loop;$("loopBtn").querySelector(".switch").classList.toggle("on",loop);});
["density","contrast","brightness","fontSize"].forEach(id=>$(id).addEventListener("input",()=>{$(id+"Out").textContent=$(id).value;if(image)renderImage();else if(video)renderVideoFrame();}));
$("colorMode").addEventListener("change",()=>{if(image)renderImage();else if(video)renderVideoFrame();});
$("clearBtn").addEventListener("click",()=>{stopVideo();image=null;lastText="";output.textContent="";output.style.display="none";$("stage").querySelector(".placeholder").style.display="flex";$("fileInfo").textContent="No media selected";$("previewState").textContent="AWAITING MEDIA";["savePngBtn","saveTxtBtn","saveVideoBtn","exportImageBtn","exportVideoBtn","playBtn","restartBtn"].forEach(id=>$(id).disabled=true);});
$("fullscreenBtn").addEventListener("click",()=>{if(stage.requestFullscreen)stage.requestFullscreen();});
$("fitBtn").addEventListener("click",()=>{output.style.maxWidth="100%";output.style.maxHeight="100%";});
$("compareBtn").addEventListener("click",()=>{showOriginal=!showOriginal;if(image){if(showOriginal){output.style.display="none";$("sourceImage").src=image.src;$("sourceImage").hidden=false;$("sourceImage").style.maxWidth="100%";$("sourceImage").style.maxHeight="100%";}else{$("sourceImage").hidden=true;output.style.display="block";}}});
function download(blob,name){const a=document.createElement("a");const u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function canvasFromText(){
  const lines=lastText.split("\n"),font=settings().font, c=document.createElement("canvas"),cx=c.getContext("2d");
  cx.font=font+"px monospace";const cw=font*.62,ch=font*1.15;c.width=Math.ceil((lines[0]?.length||1)*cw)+20;c.height=Math.ceil(lines.length*ch)+20;
  cx.fillStyle="#080710";cx.fillRect(0,0,c.width,c.height);cx.fillStyle=colorFor(settings().color);cx.font=font+"px monospace";cx.textBaseline="top";
  lines.forEach((line,i)=>cx.fillText(line,10,10+i*ch));return c;
}
function savePng(){if(!lastText)return;canvasFromText().toBlob(b=>download(b,"daduana-ascii.png"));}
$("savePngBtn").addEventListener("click",savePng);$("exportImageBtn").addEventListener("click",savePng);
$("saveTxtBtn").addEventListener("click",()=>download(new Blob([lastText],{type:"text/plain"}),"daduana-ascii.txt"));
$("saveVideoBtn").addEventListener("click",recordVideo);$("exportVideoBtn").addEventListener("click",recordVideo);
function recordVideo(){
  if(!video||!video.src){alert("Load a video first.");return;}
  const c=document.createElement("canvas"),cx=c.getContext("2d");c.width=1280;c.height=720;
  const stream=c.captureStream(24);let rec;
  try{rec=new MediaRecorder(stream,{mimeType:"video/webm"});}catch(e){alert("Video recording is not supported in this browser.");return;}
  const parts=[];rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};rec.onstop=()=>download(new Blob(parts,{type:"video/webm"}),"daduana-ascii.webm");
  const wasPaused=video.paused;video.currentTime=0;rec.start();video.play();
  const paint=()=>{if(video.ended||rec.state!=="recording"){rec.stop();stream.getTracks().forEach(t=>t.stop());if(wasPaused)video.pause();return;}
    cx.fillStyle="#080710";cx.fillRect(0,0,c.width,c.height);if(video.readyState>=2){const temp=document.createElement("canvas");temp.width=115;temp.height=Math.max(1,Math.round(115*video.videoHeight/video.videoWidth*.48));const tx=temp.getContext("2d");tx.drawImage(video,0,0,temp.width,temp.height);const d=tx.getImageData(0,0,temp.width,temp.height).data;const ramp="@#W$9876543210?!abc;:+=-,._ ";cx.fillStyle=colorFor(settings().color);cx.font="10px monospace";for(let y=0;y<temp.height;y++)for(let x=0;x<temp.width;x++){let i=(y*temp.width+x)*4,l=d[i]*.299+d[i+1]*.587+d[i+2]*.114;cx.fillText(ramp[Math.min(ramp.length-1,Math.floor((255-l)/256*ramp.length))],x*7+20,y*10+20);}}
    requestAnimationFrame(paint);
  };paint();
}
