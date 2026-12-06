/* CV de Noël — Emma Temporel
   Enveloppe d’arrivée, sons au clic, mute mémorisé.
*/

const cvNoel = {
  ready: false,
  sections: {},
  envelopeOpened: false,
  muted: false,
  audios: {},

  init() {
    this.sections = {
      intro: document.getElementById("intro"),
      header: document.getElementById("header"),
      experiences: document.getElementById("experiences"),
      formations: document.getElementById("formations"),
      langues: document.getElementById("langues"),
      competences: document.getElementById("competences"),
      outils: document.getElementById("outils"),
      interets: document.getElementById("interets"),
    };
    this.initEnvelope();
    this.initPhotoBubble();
    this.ready = true;
  },

  initSounds() {
    const names = {
      crack: "seal-crack",
      flap: "flap-open",
      slide: "letter-slide",
      sparkle: "sparkle",
    };
    const canOgg = (() => {
      try {
        const a = document.createElement("audio");
        return !!a.canPlayType && a.canPlayType("audio/ogg; codecs=vorbis") !== "";
      } catch (e) {
        return false;
      }
    })();
    const ext = canOgg ? "ogg" : "mp3";
    Object.keys(names).forEach((id) => {
      const a = new Audio(`assets/sounds/${names[id]}.${ext}`);
      a.preload = "auto";
      this.audios[id] = a;
    });
    try {
      this.muted = localStorage.getItem("cvEnvMute") === "1";
    } catch (e) {
      this.muted = false;
    }
  },

  applyMute() {
    const btn = document.querySelector(".env-mute");
    if (btn) {
      btn.setAttribute("aria-pressed", this.muted ? "true" : "false");
      btn.setAttribute("aria-label", this.muted ? "Activer le son" : "Couper le son");
      btn.setAttribute("title", this.muted ? "Son coupé" : "Son activé");
    }
    if (this.muted) {
      Object.keys(this.audios).forEach((id) => {
        const a = this.audios[id];
        try { a.pause(); a.currentTime = 0; } catch (e) {}
      });
    }
  },

  initEnvelope() {
    const root = document.documentElement;
    const overlay = document.getElementById("intro-envelope");
    const trigger = overlay ? overlay.querySelector(".env-trigger") : null;
    const muteBtn = overlay ? overlay.querySelector(".env-mute") : null;
    if (!overlay || !trigger) {
      root.classList.add("envelope-done");
      return;
    }

    this.initSounds();
    this.applyMute();

    if (muteBtn) {
      muteBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        this.muted = !this.muted;
        try { localStorage.setItem("cvEnvMute", this.muted ? "1" : "0"); } catch (e) {}
        this.applyMute();
      });
    }

    if (!root.classList.contains("js-envelope")) {
      // Already opened this session, or no-js path.
      this.hideEnvelope(overlay, false);
      return;
    }

    // Keyboard users can tab to the button; avoid a focus ring on first paint.
    trigger.addEventListener("click", (ev) => {
      ev.preventDefault();
      this.openEnvelope();
    });
  },

  openEnvelope() {
    if (this.envelopeOpened) return;
    this.envelopeOpened = true;

    const overlay = document.getElementById("intro-envelope");
    const trigger = overlay.querySelector(".env-trigger");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    overlay.classList.add("is-opening");
    trigger.setAttribute("disabled", "true");

    if (!reduce) {
      this.playSound("crack", 0);
      this.playSound("flap", 180);
      this.playSound("slide", 1180);
      this.playSound("sparkle", 2280);
      window.setTimeout(() => overlay.classList.add("is-letter-out"), 1100);
    }

    const doneIn = reduce ? 500 : 3050;
    window.setTimeout(() => this.hideEnvelope(overlay, true), doneIn);
  },

  hideEnvelope(overlay, store) {
    const root = document.documentElement;
    const name = document.querySelector("h1.name");
    overlay.classList.add("is-gone");
    overlay.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    root.classList.remove("js-envelope");
    root.classList.add("envelope-done");
    if (store) {
      try { sessionStorage.setItem("cvEnveloppeOuverte", "1"); } catch (e) {}
    }
    if (name) name.focus({ preventScroll: true });
  },

  playSound(id, delay) {
    if (this.muted) return;
    const a = this.audios[id];
    if (!a) return;
    const play = () => {
      try {
        a.currentTime = 0;
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch (e) {}
    };
    if (delay) window.setTimeout(play, delay);
    else play();
  },

  initPhotoBubble() {
    const btn = document.getElementById("photo-bubble-btn");
    const bubble = document.getElementById("photo-bubble");
    const closeBtn = bubble ? bubble.querySelector(".photo-bubble-close") : null;
    if (!btn || !bubble) return;

    this.photoBubble = { btn, bubble, closeBtn, open: false };

    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      this.togglePhotoBubble();
    });
    if (closeBtn) {
      closeBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        this.closePhotoBubble(true);
      });
    }
    document.addEventListener("click", (ev) => {
      if (!this.photoBubble.open) return;
      const t = ev.target;
      if (btn.contains(t) || bubble.contains(t)) return;
      this.closePhotoBubble(false);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && this.photoBubble.open) {
        ev.preventDefault();
        this.closePhotoBubble(true);
      }
    });
  },

  togglePhotoBubble() {
    if (this.photoBubble && this.photoBubble.open) this.closePhotoBubble(false);
    else this.openPhotoBubble();
  },

  openPhotoBubble() {
    const ui = this.photoBubble;
    if (!ui || ui.open) return;
    ui.open = true;
    ui.bubble.hidden = false;
    ui.btn.setAttribute("aria-expanded", "true");
    ui.bubble.focus({ preventScroll: true });
  },

  closePhotoBubble(restoreFocus) {
    const ui = this.photoBubble;
    if (!ui || !ui.open) return;
    ui.open = false;
    ui.bubble.hidden = true;
    ui.btn.setAttribute("aria-expanded", "false");
    if (restoreFocus) ui.btn.focus({ preventScroll: true });
  },

  /* Hook : animer une section (à brancher plus tard). */
  animateSection(_id) {},

  /* Hook : rendre une partie cliquable (à brancher plus tard). */
  bindInteractive(_id, _handler) {},
};

document.addEventListener("DOMContentLoaded", () => cvNoel.init());
