const microphone = document.querySelector('#microphone');
const video = document.querySelector('.video-section video');
const bars = document.querySelectorAll('.bar');
const eyeball = document.querySelector('#eyeball');
let audioCtx = new AudioContext();
let micAnalyser = audioCtx.createAnalyser();
micAnalyser.fftSize = 1024;
let micBuffer = new Float32Array(micAnalyser.fftSize);
let hotMic = false;
const maxlevel = 0.3;
let videoAnalyser = audioCtx.createAnalyser();
videoAnalyser.fftSize = 1024;
let videoBuffer = new Float32Array(videoAnalyser.fftSize);
const videoSpeakTimes = [
    [10,13],
    [19,25],
    [32,34],
    [73,77],
    [85,88],
    [94,96],
    [101,103],
    [108,112],
];
let isHolding = false;

microphone.addEventListener('mousedown', getMicrophoneAudio);
microphone.addEventListener('mouseup', stopMicrophoneAudio);
video.addEventListener('play', setUpVideo);

async function setUpMic() {
  try {
    audioCtx.resume();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    let source = audioCtx.createMediaStreamSource(stream);
    source.connect(micAnalyser);
    hotMic = true;

    console.log(micAnalyser);
    mainLoop();

  } catch (error) {
    console.error("Error accessing microphone:", error);
  }
}

function getMicrophoneAudio() {
    if (hotMic == false){
        setUpMic();
    }
    isHolding = true;
}

function stopMicrophoneAudio() {
    isHolding = false;
}

function rmsCalc(analyser,buffer){
    analyser.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (const num of buffer) {
        sum += (num * num);
    }
    let mean = sum/buffer.length;
    return Math.sqrt(mean)
}

function updateMeter(analyser, buffer){
    const level = rmsCalc(analyser, buffer);
    console.log(level); 
    let litCount = Math.round(Math.min(1,level/maxlevel)*bars.length);
    bars.forEach((bar,i) =>{bar.classList.toggle('active', i < litCount)});
}

function setUpVideo() {
  try {
    audioCtx.resume();
    let source = audioCtx.createMediaElementSource(video);
    source.connect(videoAnalyser);
    source.connect(audioCtx.destination);

    console.log(videoAnalyser);

  } catch (error) {
    console.error("Error accessing microphone:", error);
  }
}

function mainLoop(){
    if(isVideoSpeaking()){
        microphone.disabled = true;
        updateMeter(videoAnalyser,videoBuffer);
    }
    else if(isHolding==true){
        microphone.disabled = false;
        updateMeter(micAnalyser,micBuffer)
    }
    else {
        microphone.disabled = false;
        bars.forEach(bar => bar.classList.remove('active'));
    }

    requestAnimationFrame(mainLoop);
}

function isVideoSpeaking(){
    return videoSpeakTimes.some(window => video.currentTime >= window[0] && video.currentTime <= window[1]);
}

eyeball.addEventListener('click', () => {
    video.controls = !video.controls;
});
