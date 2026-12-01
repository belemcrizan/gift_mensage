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

  function releaseGarden() {
    const bounds = envelope.getBoundingClientRect();
    const originX = bounds.left + bounds.width / 2;
    const originY = bounds.top + bounds.height * .35;
    const reach = Math.min(window.innerWidth * .44, 394);
    const height = Math.min(Math.max(originY - 35, 85), 255);
    const group = document.createDocumentFragment();

    function add(kind, trajectory) {
      const item = document.createElement("span");
      item.className = "traveler " + kind;
      const { x, y, arc, width, duration, delay, turn, flip = 1, hue = 0 } = trajectory;
      const properties = {
        "--start-x": originX + "px", "--start-y": originY + "px",
        "--mid-x": x * .62 + "px", "--mid-y": arc + "px",
        "--end-x": x + "px", "--end-y": y + "px",
        "--mid-turn": turn / 3 + "deg", "--end-turn": turn + "deg",
        "--size": width + "px", "--duration": duration + "ms",
        "--delay": delay + "ms", "--facing": flip, "--hue": hue + "deg"
      };
      for (const [name, value] of Object.entries(properties)) {
        item.style.setProperty(name, value);
      }
      if (kind !== "stardust") {
        const art = document.createElement("img");
        art.alt = "";
        art.src = kind === "fairy-flight" ? "./assets/fada.webp" : "./assets/cosmos.webp";
        item.append(art);
      }
      item.addEventListener("animationend", () => item.remove(), { once: true });
      group.append(item);
    }

    for (let i = 0; i < 11; i++) {
      const angle = Math.PI * (.06 + .88 * i / 10);
      const side = Math.cos(angle);
      const lift = Math.sin(angle);
      add("flower-flight", {
        x: side * reach, y: 38 - lift * height * .35, arc: -height * (.28 + lift * .7),
        width: 22 + (i % 4) * 6, duration: 1800 + (i % 4) * 170, delay: 440 + (i % 3) * 90,
        turn: side * 76, hue: [0, 300, 20, 270][i % 4]
      });
    }
    for (const side of [-1, 1]) {
      add("fairy-flight", {
        x: side * reach * .96, y: -height * (side < 0 ? .83 : .69), arc: -height * .73,
        width: Math.min(95, Math.max(54, reach * .25)), duration: 2350,
        delay: side < 0 ? 490 : 650, turn: side * 15, flip: side
      });
    }
    for (let i = 0; i < 12; i++) {
      const angle = Math.PI * (i + .5) / 12;
      add("stardust", {
        x: Math.cos(angle) * reach * .9, y: -Math.sin(angle) * height * .85,
        arc: -height * (.35 + Math.sin(angle) * .5), width: 6 + i % 5, duration: 1500,
        delay: 510 + (i % 5) * 90, turn: (i % 3 - 1) * 55
      });
    }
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
      revealTimer = window.setTimeout(revealLetter, 1530);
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
