import { art, notes, clean } from './sign.js';

const $ = (id) => document.getElementById(id);
const input = $('name');
const canvas = $('wave');
const ctx = canvas.getContext('2d');
let audio, analyser, timers = [], voices = [];

function draw() {
  $('art').innerHTML = art(input.value);
  $('open').href = '/api/art?name=' + encodeURIComponent(clean(input.value));
}

function drawWave() {
  const data = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  data.forEach((v, i) => ctx.lineTo((i / (data.length - 1)) * canvas.width, (v / 255) * canvas.height));
  ctx.strokeStyle = '#a5b4fc';
  ctx.lineWidth = 3;
  ctx.stroke();
  requestAnimationFrame(drawWave);
}

function silence() {
  timers.forEach(clearTimeout);
  voices.forEach((osc) => osc.stop());
  timers = [];
  voices = [];
  document.querySelectorAll('circle.on').forEach((c) => c.classList.remove('on'));
}

function play() {
  if (!audio) {
    audio = new AudioContext();
    analyser = audio.createAnalyser();
    analyser.connect(audio.destination);
    drawWave();
  }
  audio.resume();
  silence();
  const step = Number($('speed').value);
  notes(input.value).forEach((freq, i) => {
    const start = audio.currentTime + i * step;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = $('voice').value;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
    osc.connect(gain).connect(analyser);
    osc.start(start);
    osc.stop(start + 0.5);
    voices.push(osc);
    const dot = () => $('art').querySelector('#n' + i);
    timers.push(setTimeout(() => dot()?.classList.add('on'), i * step * 1000));
    timers.push(setTimeout(() => dot()?.classList.remove('on'), (i + 0.9) * step * 1000));
  });
}

async function share() {
  const link = location.origin + '/?name=' + encodeURIComponent(clean(input.value));
  try {
    await navigator.clipboard.writeText(link);
    $('share').textContent = 'Copied!';
  } catch {
    prompt('Copy this link:', link);
  }
}

function savePng() {
  const img = new Image();
  img.onload = () => {
    const out = document.createElement('canvas');
    out.width = out.height = 1000;
    out.getContext('2d').drawImage(img, 0, 0, 1000, 1000);
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = clean(input.value) + '.png';
    a.click();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art(input.value));
}

$('play').onclick = play;
$('share').onclick = share;
$('save').onclick = savePng;
input.value = new URLSearchParams(location.search).get('name') || '';
input.oninput = () => { silence(); $('share').textContent = 'Copy link'; draw(); };
input.onkeydown = (e) => { if (e.key === 'Enter') play(); };
draw();
