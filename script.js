const file = document.getElementById("file"); // file uploader
const presetDropdown = document.getElementById("presetDropdown");

const audio = document.getElementById("audio"); // you play audio through this

const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const smoothingSlider = document.getElementById("smoothingSlider");
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

window.onresize = () => {
  canvas.width = Math.round(document.documentElement.clientWidth);
  canvas.height = Math.round(document.documentElement.clientHeight / 2);
};

audio.src = presetDropdown.value;

file.onchange = () => {
  // makes the function run whenever you upload a file
  if (!file.files.length) return; // only run if a file was selected

  audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

presetDropdown.onchange = () => {
  audio.src = presetDropdown.value;
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => {
  // upon playing the song
  if (!audioCtx) {
    // make sure everything is only initialized once
    audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

    const source = audioCtx.createMediaElementSource(audio); // audio source
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer); // connect analyzer to the audio
    analyzer.connect(audioCtx.destination); // send to your speakers

    analyzer.fftSize = 256; // scary fast fourier transform, the math that lets this happen

    data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

    draw();
  }

  audioCtx.resume();
};

function draw() {
  analyzer.smoothingTimeConstant = smoothingSlider.value;
  analyzer.getByteFrequencyData(data);

  ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

  const radiusChange = Math.min(canvas.width, canvas.height) / 2 / data.length;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  for (let i = data.length - 1; i >= 0; i--) {
    // loop through all frequencies in our data
    ctx.beginPath();
    ctx.arc(centerX, centerY, i * radiusChange, 0, 2 * Math.PI);

    const hue = ((data.length - i) / data.length) * 360 - 110; //shift 105 so bass starts at blue
    const alpha = (data[i] / 255) * 0.8; //multiply by .8 to make changes more visible (range 0 to 0.8)
    ctx.fillStyle = `hsla(${hue},100%,40%,${alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(draw);
}
