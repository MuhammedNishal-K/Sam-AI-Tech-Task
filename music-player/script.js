// Sample tracks (royalty-free, hosted by SoundHelix). Replace with your own files in /songs if you like.
const songs = [
  { title: "Sunrise Drive",  artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "Night Circuit",  artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "Paper Lanterns", artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { title: "Low Tide",       artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { title: "Glass City",     artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" }
];

const $ = id => document.getElementById(id);
const audio = $("audio"), player = $("player"), playBtn = $("play");
const progress = $("progress"), volume = $("volume");
let index = 0;

const fmt = s => isNaN(s) ? "0:00" : Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const fill = el => el.style.setProperty("--fill", ((el.value - el.min) / (el.max - el.min) * 100) + "%");

// Build playlist
const ol = $("playlist");
songs.forEach((s, i) => {
  const li = document.createElement("li");
  li.innerHTML = '<button type="button"><span><span class="t"></span><span class="a"></span></span><span class="d">–:––</span></button>';
  li.querySelector(".t").textContent = s.title;
  li.querySelector(".a").textContent = s.artist;
  li.querySelector("button").addEventListener("click", () => { load(i); play(); });
  ol.appendChild(li);
  // read each track's length for the playlist
  const probe = new Audio();
  probe.preload = "metadata";
  probe.src = s.src;
  probe.addEventListener("loadedmetadata", () => { li.querySelector(".d").textContent = fmt(probe.duration); });
});

function load(i) {
  index = (i + songs.length) % songs.length;
  const s = songs[index];
  audio.src = s.src;
  $("title").textContent = s.title;
  $("artist").textContent = s.artist;
  $("current").textContent = "0:00";
  $("duration").textContent = "0:00";
  progress.value = 0; fill(progress);
  [...ol.children].forEach((li, n) => li.classList.toggle("active", n === index));
}
function play()  { audio.play().catch(() => {}); }
function pause() { audio.pause(); }

function setPlaying(on) {
  player.classList.toggle("playing", on);
  $("icon-play").hidden = on;
  $("icon-pause").hidden = !on;
  playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
}

playBtn.addEventListener("click", () => audio.paused ? play() : pause());
$("next").addEventListener("click", () => { const was = !audio.paused; load(index + 1); if (was) play(); });
$("prev").addEventListener("click", () => {
  // restart the song if it has played more than 3 seconds, otherwise go back
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  const was = !audio.paused; load(index - 1); if (was) play();
});

audio.addEventListener("play",  () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("loadedmetadata", () => { $("duration").textContent = fmt(audio.duration); });
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  progress.value = (audio.currentTime / audio.duration) * 100;
  fill(progress);
  $("current").textContent = fmt(audio.currentTime);
});
audio.addEventListener("ended", () => {
  if ($("autoplay").checked) { load(index + 1); play(); } else { setPlaying(false); }
});
audio.addEventListener("error", () => { $("artist").textContent = "Couldn’t load this song. Check your internet connection."; });

progress.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (progress.value / 100) * audio.duration;
  fill(progress);
});
volume.addEventListener("input", () => { audio.volume = volume.value; fill(volume); });

document.addEventListener("keydown", e => {
  if (e.code === "Space" && !["INPUT", "BUTTON"].includes(document.activeElement.tagName)) {
    e.preventDefault(); playBtn.click();
  }
});

audio.volume = volume.value; fill(volume);
load(0);
