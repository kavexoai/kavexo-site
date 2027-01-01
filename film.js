// The film sits on top of a still with the Tap mark. If the film or its
// poster is missing, the still shows through instead of an empty player.
const film = document.querySelector(".film");
const video = film.querySelector("video");
const hold = film.querySelector(".hold");

const missing = () => {
  const poster = new Image();
  poster.onerror = () => video.remove();
  poster.src = video.poster;
  hold.hidden = true;
};
video.addEventListener("error", missing);
if (video.error) missing();

// Take the film's own shape, so a tall film is not cropped into a wide box.
const ready = () => {
  film.style.setProperty("--shape", video.videoWidth / video.videoHeight);
  film.classList.toggle("tall", video.videoHeight > video.videoWidth);
  hold.hidden = false;
};
video.addEventListener("loadedmetadata", ready);
if (video.readyState > 0) ready();

const label = () => { hold.textContent = video.paused ? "Play" : "Pause"; };
video.addEventListener("play", label);
video.addEventListener("pause", label);
hold.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  video.autoplay = false;
  video.pause();
}
label();
