import { activeAt, parseLrc } from './lyrics.js';

const $ = selector => document.querySelector(selector);
let lines = parseLrc(await (await fetch('demo.lrc')).text());
let duration = 30;
let position = 0;
let playing = false;
let lastFrame = 0;
let offset = 0;
let style = 'impact';
let previousLine = -1;

function format(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function render() {
  const { lineIndex, wordIndex } = activeAt(lines, position + offset);
  const current = lines[Math.max(0, lineIndex)];
  const next = lines[Math.min(lines.length - 1, Math.max(0, lineIndex + 1))];
  const lyric = $('#previewLyrics');
  if (lineIndex !== previousLine) {
    previousLine = lineIndex;
    lyric.replaceChildren();
    const line = document.createElement('div');
    line.className = 'current-line';
    if (current?.words.length) {
      current.words.forEach((word, index) => {
        const span = document.createElement('span');
        span.className = 'word';
        span.dataset.index = index;
        span.textContent = word.text;
        line.append(span, document.createTextNode(' '));
      });
    } else line.textContent = current?.text || 'THE MUSIC STARTS HERE';
    const nextLine = document.createElement('div');
    nextLine.className = 'next-line';
    nextLine.textContent = next?.text !== current?.text ? next?.text : '';
    lyric.append(line, nextLine);
  }
  lyric.querySelectorAll('.word').forEach((word, index) => {
    word.classList.toggle('lit', index <= wordIndex);
    word.classList.toggle('current-word', index === wordIndex);
  });
  $('#currentTime').textContent = format(position);
  $('#previewTime').textContent = format(position);
  $('#duration').textContent = format(duration);
  $('#seek').max = duration;
  $('#seek').value = position;
  $('#seek').style.setProperty('--progress', `${position / duration * 100}%`);
}

function frame(now) {
  if (playing) {
    if (lastFrame) position = Math.min(duration, position + (now - lastFrame) / 1000);
    if (position >= duration) setPlaying(false);
    render();
  }
  lastFrame = now;
  requestAnimationFrame(frame);
}

function setPlaying(value) {
  playing = value;
  $('#playButton').textContent = value ? 'Ⅱ' : '▶';
  $('#playButton').setAttribute('aria-label', value ? 'Pause demo' : 'Play demo');
  $('#preview').classList.toggle('playing', value);
  lastFrame = 0;
}

$('#playButton').addEventListener('click', () => {
  if (position >= duration) position = 0;
  setPlaying(!playing);
});
$('#seek').addEventListener('input', event => { position = Number(event.target.value); render(); });
document.querySelectorAll('[data-device]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-device]').forEach(item => item.classList.toggle('selected', item === button));
  $('#preview').classList.toggle('phone', button.dataset.device === 'phone');
  $('#preview').classList.toggle('desktop', button.dataset.device === 'desktop');
}));
document.querySelectorAll('[data-style]').forEach(button => button.addEventListener('click', () => {
  style = button.dataset.style;
  document.querySelectorAll('[data-style]').forEach(item => item.classList.toggle('active', item === button));
  $('#preview').dataset.style = style;
  previousLine = -1;
  render();
}));
function setAccent(color) {
  document.documentElement.style.setProperty('--accent', color);
  document.querySelectorAll('[data-color]').forEach(item => item.classList.toggle('active', item.dataset.color === color));
  $('#customColor').value = color;
}
document.querySelectorAll('[data-color]').forEach(button => button.addEventListener('click', () => setAccent(button.dataset.color)));
$('#customColor').addEventListener('input', event => setAccent(event.target.value));
$('#size').addEventListener('input', event => {
  const value = Number(event.target.value);
  $('#sizeValue').textContent = `${value}%`;
  $('#preview').style.setProperty('--type-scale', value / 100);
});
$('#offset').addEventListener('input', event => {
  offset = Number(event.target.value);
  $('#offsetValue').textContent = `${offset >= 0 ? '+' : ''}${offset.toFixed(1)}s`;
  render();
});
$('#lrcFile').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const parsed = parseLrc(await file.text());
  if (!parsed.length) { alert('No timed lyric lines found in this file.'); return; }
  lines = parsed;
  duration = Math.max(30, parsed.at(-1).time + 4);
  position = 0;
  previousLine = -1;
  $('#trackTitle').textContent = file.name.replace(/\.lrc$/i, '');
  $('#trackArtist').textContent = 'Local lyric file';
  setPlaying(false);
  render();
});
$('#infoButton').addEventListener('click', () => $('#infoDialog').showModal());
$('#closeInfo').addEventListener('click', () => $('#infoDialog').close());
$('#infoDialog').addEventListener('click', event => { if (event.target.id === 'infoDialog') event.target.close(); });
render();
requestAnimationFrame(frame);
