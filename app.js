// ============================================================================
//  OUR 2025 -> 2026 LOVE STORY — INTERACTIVE CONTROLLER, GALLERY, CINEMA & AUDIO
// ============================================================================

(function () {
  const cfg = window.STORY_CONFIG || {};
  const media = (window.STORY_MEDIA || []).slice();

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // ---- Gentle Web Audio Romantic Chime Engine (No external MP3 needed) ----
  const MusicPlayer = (function () {
    let ctx = null;
    let timer = null;
    let playing = false;
    let step = 0;

    // Romantic Dmaj9 -> Bm7 -> Gmaj7 -> A6 arpeggio frequencies (Hz)
    const progression = [
      [293.66, 369.99, 440.0, 554.37, 659.25],
      [246.94, 369.99, 440.0, 587.33, 659.25],
      [196.0, 293.66, 369.99, 493.88, 587.33],
      [220.0, 329.63, 440.0, 554.37, 659.25]
    ];

    function playNote(freq, duration = 2.4, gainVal = 0.045) {
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      sub.type = "triangle";
      sub.frequency.setValueAtTime(freq * 2, now);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.15, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      sub.connect(subGain);
      subGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + duration + 0.05);
      sub.stop(now + duration + 0.05);
    }

    function tick() {
      if (!playing) return;
      const chordIdx = Math.floor(step / 5) % progression.length;
      const noteIdx = step % 5;
      playNote(progression[chordIdx][noteIdx], 2.8, 0.038);
      if (noteIdx === 0) {
        playNote(progression[chordIdx][0] * 0.5, 4.2, 0.032);
      }
      step++;
    }

    function updateButton() {
      const btn = $("#btn-music");
      if (!btn) return;
      btn.textContent = playing ? "♪ Music: On" : "♪ Music: Off";
      btn.classList.toggle("active", playing);
    }

    return {
      start() {
        if (playing) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctx) ctx = new AudioCtx();
        if (ctx.state === "suspended") ctx.resume();
        playing = true;
        tick();
        timer = setInterval(tick, 680);
        updateButton();
      },
      stop() {
        playing = false;
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        updateButton();
      },
      toggle() {
        if (playing) this.stop();
        else this.start();
      },
      isPlaying() {
        return playing;
      }
    };
  })();

  // ---- Populate Hero, 143 Cards & Love Letter from Config ----
  if ($("#hero-subtitle")) $("#hero-subtitle").textContent = cfg.heroSubtitle || "INFINITY · 143 · FOREVER";
  if ($("#hero-quote")) $("#hero-quote").textContent = cfg.heroQuote || "";

  const cards143 = $("#cards-143");
  if (cards143 && Array.isArray(cfg.oneFourThree)) {
    cards143.innerHTML = cfg.oneFourThree
      .map(
        (c) => `
      <div class="card-143">
        <div class="digit">${c.digit}</div>
        <div class="word">${c.word}</div>
        <p>${c.desc}</p>
      </div>`
      )
      .join("");
  }

  if ($("#letter-eyebrow")) $("#letter-eyebrow").textContent = cfg.letterEyebrow || "∞ · 143 · YEAR-END WITH YOU · FOREVER";
  if ($("#letter-title")) $("#letter-title").textContent = cfg.letterTitle || "No One Can Match Your Love & Care, My Queen";
  if ($("#letter-subtitle")) $("#letter-subtitle").textContent = cfg.letterSubtitle || "";
  if ($("#letter-body") && Array.isArray(cfg.letterParagraphs)) {
    $("#letter-body").innerHTML = cfg.letterParagraphs
      .map((p, i) => `<p style="transition-delay:${i * 180}ms">${p}</p>`)
      .join("");
  }
  if ($("#letter-sign")) $("#letter-sign").textContent = cfg.letterSignOff || "Forever Yours ♥";

  // ---- Render 2025 & 2026 Photo Galleries ----
  let currentFilter = "ALL";
  let lbIndex = 0;
  let slideshowTimer = null;

  function createPhotoCard(item, globalIndex) {
    const card = document.createElement("div");
    card.className = "photo-card";
    const imgSrc = item.src || item.dataUrl;
    card.innerHTML = `
      <span class="photo-year-badge">${item.year}</span>
      <img loading="lazy" alt="${item.caption}" src="${imgSrc}" />
      <div class="photo-cap">${item.caption}</div>
      <div class="photo-sub">${item.subtitle || ""}</div>
    `;

    // Fallback to dataUrl if relative path fails
    const imgEl = card.querySelector("img");
    imgEl.onerror = () => {
      if (item.dataUrl && imgEl.src !== item.dataUrl) {
        imgEl.src = item.dataUrl;
      }
    };

    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.04)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
    card.addEventListener("click", () => openMemoryLightbox(globalIndex));
    return card;
  }

  function renderGalleries() {
    const g25 = $("#grid-2025");
    const g26 = $("#grid-2026");
    const h25 = $("#heading-2025");
    const h26 = $("#heading-2026");
    if (!g25 || !g26) return;

    g25.innerHTML = "";
    g26.innerHTML = "";

    let c25 = 0;
    let c26 = 0;

    media.forEach((item, idx) => {
      if (currentFilter === "2025" && item.year !== "2025") return;
      if (currentFilter === "2026" && item.year !== "2026") return;

      const card = createPhotoCard(item, idx);
      if (item.year === "2025") {
        g25.appendChild(card);
        c25++;
      } else {
        g26.appendChild(card);
        c26++;
      }
    });

    if (h25) h25.style.display = c25 > 0 ? "flex" : "none";
    g25.style.display = c25 > 0 ? "grid" : "none";
    if (h26) h26.style.display = c26 > 0 ? "flex" : "none";
    g26.style.display = c26 > 0 ? "grid" : "none";
  }

  renderGalleries();

  // Filter buttons
  $$("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      $$("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      renderGalleries();
    });
  });

  // ---- Lightbox & Slideshow ----
  function showLightboxItem(index) {
    if (!media.length) return;
    lbIndex = ((index % media.length) + media.length) % media.length;
    const item = media[lbIndex];
    const lbImg = $("#lb-img");
    lbImg.src = item.src || item.dataUrl;
    lbImg.onerror = () => {
      if (item.dataUrl && lbImg.src !== item.dataUrl) lbImg.src = item.dataUrl;
    };
    $("#lb-title").textContent = `${item.year} · ${item.caption}`;
    $("#lb-sub").textContent = `${item.subtitle || ""} (${lbIndex + 1} / ${media.length})`;
  }

  window.openMemoryLightbox = function (index) {
    showLightboxItem(index);
    $("#lightbox").classList.add("open");
  };

  function closeLightbox() {
    $("#lightbox").classList.remove("open");
    stopSlideshow();
  }

  function updateSlideToggleBtn() {
    const btn = $("#lb-slide-toggle");
    if (!btn) return;
    btn.textContent = slideshowTimer ? "⏸ Pause" : "▶ Slideshow";
    btn.classList.toggle("active", Boolean(slideshowTimer));
  }

  function startSlideshow(startIdx = 0) {
    stopSlideshow();
    openMemoryLightbox(startIdx);
    slideshowTimer = setInterval(() => {
      showLightboxItem(lbIndex + 1);
    }, 3200);
    updateSlideToggleBtn();
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    updateSlideToggleBtn();
  }

  $("#lb-close")?.addEventListener("click", closeLightbox);
  $("#lb-prev")?.addEventListener("click", () => {
    stopSlideshow();
    showLightboxItem(lbIndex - 1);
  });
  $("#lb-next")?.addEventListener("click", () => {
    stopSlideshow();
    showLightboxItem(lbIndex + 1);
  });
  $("#lb-slide-toggle")?.addEventListener("click", () => {
    if (slideshowTimer) stopSlideshow();
    else startSlideshow(lbIndex);
  });
  $("#lightbox")?.addEventListener("click", (e) => {
    if (e.target === $("#lightbox")) closeLightbox();
  });
  $("#btn-slideshow")?.addEventListener("click", () => startSlideshow(0));

  window.addEventListener("keydown", (e) => {
    if (!$("#lightbox").classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      stopSlideshow();
      showLightboxItem(lbIndex - 1);
    }
    if (e.key === "ArrowRight") {
      stopSlideshow();
      showLightboxItem(lbIndex + 1);
    }
  });

  // ---- Cinema Video Showcase ----
  const cinemaGrid = $("#cinema-grid");
  let resumeMusicAfterVideo = false;

  function renderVideoCard(v) {
    const card = document.createElement("div");
    card.className = "cinema-card";
    card.innerHTML = `
      <video controls playsinline preload="metadata" src="${v.src}"></video>
      <div class="cinema-title">${v.title || "Our Memory Video"}</div>
      <div class="cinema-caption">${v.caption || ""}</div>
    `;
    const vid = card.querySelector("video");
    vid.addEventListener("play", () => {
      if (MusicPlayer.isPlaying()) {
        resumeMusicAfterVideo = true;
        MusicPlayer.stop();
      }
    });
    const maybeResume = () => {
      if (resumeMusicAfterVideo) {
        resumeMusicAfterVideo = false;
        MusicPlayer.start();
      }
    };
    vid.addEventListener("pause", maybeResume);
    vid.addEventListener("ended", maybeResume);
    return card;
  }

  if (cinemaGrid && Array.isArray(cfg.videos)) {
    cfg.videos.forEach((v) => cinemaGrid.appendChild(renderVideoCard(v)));
  }

  // Optional live local photo/video adder for instant extra memories
  $("#extra-photo-input")?.addEventListener("change", (e) => {
    Array.from(e.target.files || []).forEach((file) => {
      const url = URL.createObjectURL(file);
      media.push({
        src: url,
        dataUrl: url,
        caption: file.name.replace(/\.[^.]+$/, ""),
        subtitle: "Added with love",
        year: "2026"
      });
    });
    renderGalleries();
  });

  $("#extra-video-input")?.addEventListener("change", (e) => {
    Array.from(e.target.files || []).forEach((file) => {
      if (!cinemaGrid) return;
      const url = URL.createObjectURL(file);
      cinemaGrid.appendChild(
        renderVideoCard({
          src: url,
          title: file.name.replace(/\.[^.]+$/, ""),
          caption: "Our Special Clip ♥"
        })
      );
    });
  });

  // ---- Interactive 3D Name Morphing & Auto-Cycle ----
  const nameOrder = ["NAVYA", "CHINNU", "BANGARU", "MY QUEEN", "CROWN"];
  let nameIdx = 0;
  let nameAutoTimer = null;

  function selectName(key) {
    $$("[data-name-morph]").forEach((b) =>
      b.classList.toggle("active", b.dataset.nameMorph === key)
    );
    if ($("#active-name-display")) {
      const labelMap = {
        NAVYA: "My Navya",
        CHINNU: "My Chinnu",
        BANGARU: "My Bangaru",
        "MY QUEEN": "My Queen",
        CROWN: "Crown ♛ N"
      };
      $("#active-name-display").textContent = labelMap[key] || key;
    }
    window.Love3D?.setNameTarget(key);
  }

  $$("[data-name-morph]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (nameAutoTimer) {
        clearInterval(nameAutoTimer);
        nameAutoTimer = null;
      }
      selectName(btn.dataset.nameMorph);
    });
  });

  function startNameCycle() {
    if (nameAutoTimer) return;
    nameAutoTimer = setInterval(() => {
      nameIdx = (nameIdx + 1) % nameOrder.length;
      selectName(nameOrder[nameIdx]);
    }, 3400);
  }

  function stopNameCycle() {
    if (nameAutoTimer) {
      clearInterval(nameAutoTimer);
      nameAutoTimer = null;
    }
  }

  // ---- Bouquet & Carousel & Finale Buttons ----
  $("#btn-rebloom")?.addEventListener("click", () => {
    if ($("#bloom-slider")) $("#bloom-slider").value = "100";
    window.Love3D?.rebloom();
  });

  $("#bloom-slider")?.addEventListener("input", (e) => {
    window.Love3D?.setBloomAmount(Number(e.target.value) / 100);
  });

  $("#btn-bouquet-sparkle")?.addEventListener("click", () => {
    window.Love3D?.burst(0, 0.8, 1.5);
  });

  $("#btn-spin-left")?.addEventListener("click", () => window.Love3D?.spinCarousel(-0.75));
  $("#btn-spin-right")?.addEventListener("click", () => window.Love3D?.spinCarousel(0.75));

  $("#btn-fireworks")?.addEventListener("click", () => {
    window.Love3D?.burst((Math.random() - 0.5) * 4, 0.8 + Math.random() * 1.5, 1.5);
  });

  $("#btn-replay-story")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.Love3D?.burst(0, 0.5, 1.5);
  });

  // ---- Section Observer & Side Navigation Dots ----
  const sections = $$("main section[data-scene]");
  const dotsWrap = $("#nav-dots");
  let started = false;

  if (dotsWrap) {
    sections.forEach((sec, idx) => {
      const dot = document.createElement("button");
      dot.className = "nav-dot";
      dot.title = sec.dataset.title || `Chapter ${idx + 1}`;
      dot.setAttribute("aria-label", dot.title);
      dot.addEventListener("click", () => sec.scrollIntoView({ behavior: "smooth" }));
      dotsWrap.appendChild(dot);
    });
  }

  const dots = $$(".nav-dot");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const sc = entry.target.dataset.scene;
        const idx = sections.indexOf(entry.target);
        dots.forEach((d, i) => d.classList.toggle("active", i === idx));

        if (started) {
          window.Love3D?.setScene(sc);
          if (sc === "names") startNameCycle();
          else stopNameCycle();
          if (sc === "finale") {
            $(".letter-box")?.classList.add("reveal");
          }
        }
      });
    },
    { rootMargin: "-38% 0px -38% 0px", threshold: 0 }
  );
  sections.forEach((s) => observer.observe(s));

  // ---- Auto-Tour ("Cinematic Play") ----
  let tourTimer = null;
  let tourIdx = 0;

  function stopAutoTour() {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
    }
    const btn = $("#btn-tour");
    if (btn) {
      btn.textContent = "▶ Auto Tour";
      btn.classList.remove("active");
    }
  }

  $("#btn-tour")?.addEventListener("click", () => {
    if (tourTimer) {
      stopAutoTour();
      return;
    }
    const btn = $("#btn-tour");
    if (btn) {
      btn.textContent = "⏸ Pause Tour";
      btn.classList.add("active");
    }
    tourIdx = 0;
    tourTimer = setInterval(() => {
      tourIdx++;
      if (tourIdx >= sections.length) {
        stopAutoTour();
        return;
      }
      sections[tourIdx].scrollIntoView({ behavior: "smooth" });
    }, 6500);
  });

  // ---- HUD Music & Quick Jump ----
  $("#btn-music")?.addEventListener("click", () => MusicPlayer.toggle());
  $("#btn-jump-gallery")?.addEventListener("click", () => {
    if (started) window.Love3D?.setScene("gallery");
    $("#sec-gallery")?.scrollIntoView({ behavior: "smooth" });
  });
  $("#btn-jump-video")?.addEventListener("click", () => {
    if (started) window.Love3D?.setScene("cinema");
    $("#sec-cinema")?.scrollIntoView({ behavior: "smooth" });
  });

  // ---- Open Gift Entrance ----
  $("#btn-open-gift")?.addEventListener("click", () => {
    started = true;
    $("#gate")?.classList.add("opened");
    window.Love3D?.start();
    window.Love3D?.setScene("infinity");
    MusicPlayer.start();
  });
})();
