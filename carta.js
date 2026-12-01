(() => {
  "use strict";

  const page = document.querySelector(".page");
  const invitation = document.querySelector("#invitation");
  const letter = document.querySelector("#letter");
  const envelope = document.querySelector("#envelope");
  const openButton = document.querySelector("#open-letter");
  const closeButton = document.querySelector("#close-letter");
  const soundButton = document.querySelector("#sound-control");
  const soundLabel = document.querySelector("#sound-label");
  const soundIcon = document.querySelector("#sound-icon");
  const song = document.querySelector("#music-box");
  const flight = document.querySelector("#flight");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let opener = openButton;
  let soundEnabled = true;
  let playRequest = 0;
  let revealTimer;

  function updateSoundControl() {
    const open = page.dataset.state !== "closed";
    soundLabel.textContent = soundEnabled ? (open ? "Som ligado" : "Som ao abrir") : "Sem som";
    soundIcon.setAttribute("href", soundEnabled ? "#speaker" : "#muted");
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
  }

  function syncMusic() {
    const request = ++playRequest;
    updateSoundControl();
    if (!soundEnabled || page.dataset.state === "closed" || document.hidden) {
      song.pause();
      return;
    }
    // Start playback in the opening gesture, before waiting for the flap animation.
    song.play().catch((error) => {
      if (request !== playRequest || error.name === "AbortError") return;
      soundEnabled = false;
      updateSoundControl();
      soundLabel.textContent = "Tentar som";
      soundButton.title = "Tentar reproduzir a música";
    });
  }

  function paperFirework(originX, originY, { x, y, radius, launchAt, rays, phase }) {
    const burst = document.createElement("span");
    burst.className = "paper-burst";
    burst.style.left = originX + x + "px";
    burst.style.top = originY + y + "px";
    burst.style.setProperty("--launch-x", -x + "px");
    burst.style.setProperty("--launch-y", -y + "px");
    burst.style.setProperty("--launch-turn", Math.atan2(x, -y) + "rad");
    burst.style.setProperty("--launch-at", launchAt + "ms");

    const comet = document.createElement("span");
    comet.className = "paper-comet";
    burst.append(comet);

    for (let i = 0; i < rays; i++) {
      const angle = phase + i * 2 * Math.PI / rays;
      const length = radius * (.76 + (i * 3 % 7) * .045);
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;
      const scrap = document.createElement("i");
      scrap.className = "paper-spark";
      scrap.style.setProperty("--angle", angle + "rad");
      scrap.style.setProperty("--length", length + "px");
      scrap.style.setProperty("--dx", dx + "px");
      scrap.style.setProperty("--dy", dy + "px");
      scrap.style.setProperty("--land-x", dx * 1.23 + "px");
      scrap.style.setProperty("--land-y", dy + radius * .9 + 20 + "px");
      scrap.style.setProperty("--spin", (i % 2 ? 1 : -1) * (60 + i * 13) + "deg");
      burst.append(scrap);
    }
    return burst;
  }

  function releaseGarden() {
    const bounds = envelope.getBoundingClientRect();
    const originX = bounds.left + bounds.width / 2;
    const originY = bounds.top + bounds.height * .35;
    const reach = Math.min(window.innerWidth * .44, 394);
    const height = Math.min(Math.max(originY - 48, 85), 270);
    const group = document.createDocumentFragment();
    flight.style.setProperty("--start-x", originX + "px");
    flight.style.setProperty("--start-y", originY + "px");

    function add(kind, trajectory, artwork) {
      const item = document.createElement("span");
      item.className = "traveler " + kind;
      const { x, y, arc, midX = x * .62, width, duration, delay, turn, flip = 1 } = trajectory;
      const properties = {
        "--mid-x": midX + "px", "--mid-y": arc + "px",
        "--end-x": x + "px", "--end-y": y + "px",
        "--mid-turn": turn / 3 + "deg", "--end-turn": turn + "deg",
        "--size": width + "px", "--duration": duration + "ms",
        "--delay": delay + "ms", "--facing": flip, "--beat": Math.round(duration / 5) + "ms"
      };
      for (const [name, value] of Object.entries(properties)) {
        item.style.setProperty(name, value);
      }
      if (artwork) {
        const art = document.createElement("img");
        art.alt = "";
        art.src = artwork;
        item.append(art);
      }
      group.append(item);
    }

    const flowers = ["./assets/cosmos.webp", "./assets/margarida.webp", "./assets/miosotis.webp"];
    for (let i = 0; i < 24; i++) {
      const wave = i % 2;
      const angle = Math.PI * (.04 + .92 * (Math.floor(i / 2) + .4 * wave) / 11.5);
      const side = Math.cos(angle);
      const lift = Math.sin(angle);
      add("flower-flight", {
        x: side * reach * (1 - wave * .18), y: 45 - lift * height * .21,
        arc: -height * (.29 + lift * .62 - wave * .16),
        width: 22 + (i * 7 % 20), duration: 2010 + (i % 4) * 175,
        delay: 400 + wave * 295 + (i % 3) * 73, turn: side * (74 + wave * 44)
      }, flowers[i % flowers.length]);
    }
    const fairies = [
      { art: "./assets/fada-azul.webp", x: -.98, y: -.64, midX: -.38, peak: -.88, facing: 1 },
      { art: "./assets/fada.webp",      x:  .96, y: -.78, midX:  .58, peak: -.60, facing: 1 },
      { art: "./assets/fada-rosa.webp", x: -.62, y: -1.02, midX: -.54, peak: -.59, facing: -1 },
      { art: "./assets/fada-azul.webp", x:  .54, y: -1.04, midX:  .18, peak: -.83, facing: -1 },
      { art: "./assets/fada.webp",      x: -.88, y: -.19, midX: -.67, peak: -.50, facing: -1 },
      { art: "./assets/fada-rosa.webp", x:  .89, y: -.28, midX:  .38, peak: -.51, facing: 1 }
    ];
    fairies.forEach((route, i) => {
      add("fairy-flight", {
        x: route.x * reach, y: route.y * height, midX: route.midX * reach, arc: route.peak * height,
        width: Math.min(85, Math.max(49, reach * .27)) * (1 - i % 3 * .12),
        duration: 2380 + i * 90, delay: 425 + i * 112, turn: route.x * 17, flip: route.facing
      }, route.art);
    });
    for (let i = 0; i < 12; i++) {
      const angle = Math.PI * (i + .5) / 12;
      add("stardust", {
        x: Math.cos(angle) * reach * .9, y: -Math.sin(angle) * height * .85,
        arc: -height * (.35 + Math.sin(angle) * .5), width: 6 + i % 5, duration: 1500,
        delay: 510 + (i % 5) * 90, turn: (i % 3 - 1) * 55
      });
    }
    const radius = Math.min(window.innerWidth * .116, height * .33, 90);
    const bursts = [
      { x: -reach * .74, y: -height * .66, radius, launchAt: 320, rays: 15, phase: -.3 },
      { x:  reach * .73, y: -height * .80, radius: radius * .92, launchAt: 600, rays: 14, phase: .15 },
      { x: -reach * .04, y: -height * .97, radius: radius * .82, launchAt: 880, rays: 13, phase: -.18 }
    ];
    for (const burst of bursts) group.append(paperFirework(originX, originY, burst));
    flight.replaceChildren(group);
  }

  function revealLetter() {
    window.clearTimeout(revealTimer);
    invitation.hidden = true;
    letter.hidden = false;
    page.dataset.state = "open";
    letter.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function openLetter(event) {
    if (page.dataset.state !== "closed") return;
    opener = event.currentTarget;
    page.dataset.state = "opening";
    invitation.inert = true;
    syncMusic();
    if (reducedMotion.matches) {
      revealLetter();
    } else {
      releaseGarden();
      revealTimer = window.setTimeout(revealLetter, 2180);
    }
  }

  function closeLetter() {
    page.dataset.state = "closed";
    flight.replaceChildren();
    letter.hidden = true;
    invitation.hidden = false;
    invitation.inert = false;
    syncMusic();
    if (song.readyState > 0) song.currentTime = 0;
    opener.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.removeAttribute("title");
    syncMusic();
  });
  envelope.addEventListener("click", openLetter);
  openButton.addEventListener("click", openLetter);
  closeButton.addEventListener("click", closeLetter);
  flight.addEventListener("animationend", (event) => {
    // Each flight or firework owns its children, including their shorter flutter and trail animations.
    if (event.target.parentElement === flight && !event.pseudoElement) event.target.remove();
  });
  document.addEventListener("visibilitychange", syncMusic);
  reducedMotion.addEventListener?.("change", () => {
    if (!reducedMotion.matches) return;
    flight.replaceChildren();
    if (page.dataset.state === "opening") revealLetter();
  });

  song.volume = .59;
  letter.hidden = true;
  soundButton.hidden = false;
  closeButton.hidden = false;
})();
