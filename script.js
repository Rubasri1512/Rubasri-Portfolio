/* ============================================================
   RUBASRI S — Portfolio Orchestration
   01 Hydrate copy from content.js
   02 Start the cinematic sequence once assets are ready
   03 Settle → enable micro-interactions (cursor parallax)
   04 Notification dismiss · theme button pulse
   ============================================================ */
(() => {
  "use strict";

  const docEl = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  let worksApi = null; // set by module 07; About's "What I Do" routes here

  /* ---- 01 · Content hydration ---- */
  const setSlot = (name, text) => {
    const el = document.querySelector(`[data-slot="${name}"]`);
    if (el && typeof text === "string") el.textContent = text;
  };

  if (typeof heroContent === "object" && heroContent) {
    setSlot("headline", heroContent.headline);
    setSlot("role-1", heroContent.role && heroContent.role[0]);
    setSlot("role-2", heroContent.role && heroContent.role[1]);
    setSlot("cta", heroContent.cta && heroContent.cta.label);
    setSlot("notif-name", heroContent.notification.name);
    setSlot("notif-time", heroContent.notification.time);
    setSlot("notif-lead", heroContent.notification.lead);
    setSlot("notif-message", heroContent.notification.message);

    if (heroContent.section2) {
      setSlot("s2-side-l1", heroContent.section2.sideLeft[0]);
      setSlot("s2-side-l2", heroContent.section2.sideLeft[1]);
      setSlot("s2-side-r1", heroContent.section2.sideRight[0]);
      setSlot("s2-side-r2", heroContent.section2.sideRight[1]);
    }

    if (heroContent.about) {
      Object.entries(heroContent.about.boxes || {}).forEach(([k, v]) => {
        setSlot(`ab-${k}-sub`, v.sub);
      });
      Object.entries(heroContent.about.views || {}).forEach(([k, v]) => {
        setSlot(`ab-${k}-eyebrow`, v.eyebrow);
        setSlot(`ab-${k}-head`, v.head);
        setSlot(`ab-${k}-text`, v.text);
      });
    }

    const ctaLink = document.querySelector(".cta");
    if (ctaLink && heroContent.cta) ctaLink.setAttribute("href", heroContent.cta.href);

    (heroContent.nav || []).forEach((item, i) => {
      const link = document.querySelector(`[data-slot="nav-${i}"]`);
      if (!link) return;
      link.setAttribute("href", item.href);
      const textNode = [...link.childNodes].find(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
      );
      if (textNode) textNode.textContent = item.label;
    });

    const metaList = document.querySelector('[data-slot="meta"]');
    if (metaList && Array.isArray(heroContent.meta)) {
      metaList.replaceChildren(
        ...heroContent.meta.map((t) => {
          const li = document.createElement("li");
          li.textContent = t;
          return li;
        })
      );
    }
  }



  /* ---- Certifications 3D Carousel & Sticky Scroll Controller ---- */
  const certPin = document.getElementById("certifications");
  const certTrack = document.getElementById("cert3dTrack");
  const cert3dCards = document.querySelectorAll(".cert-3d-card");
  const certCurrentNum = document.getElementById("certCurrentNum");
  const certPrevBtn = document.getElementById("certPrevBtn");
  const certNextBtn = document.getElementById("certNextBtn");
  const certDotsContainer = document.getElementById("certDots");
  const certStage3D = document.querySelector(".cert-3d-stage");

  if (certPin && certTrack && cert3dCards.length) {
    const totalCerts = cert3dCards.length;
    let activeIndex = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let animationFrameId = null;
    let dots = [];
    let isTransitioning = false;

    // Cache Layout Metrics to prevent Layout Thrashing during Scroll
    let cachedPinTop = 0;
    let cachedMaxScroll = 1;

    const updateMetrics = () => {
      cachedPinTop = certPin.offsetTop;
      const pinHeight = certPin.offsetHeight;
      const windowH = window.innerHeight;
      cachedMaxScroll = Math.max(1, pinHeight - windowH);
    };

    updateMetrics();

    // Create Dot Indicators
    if (certDotsContainer) {
      certDotsContainer.innerHTML = "";
      for (let i = 0; i < totalCerts; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `cert-dot ${i === 0 ? "is-active" : ""}`;
        dot.setAttribute("aria-label", `Go to certificate ${i + 1}`);
        dot.addEventListener("click", () => scrollToCertificate(i));
        certDotsContainer.appendChild(dot);
        dots.push(dot);
      }
    }

    const getSpacing = () => {
      const w = window.innerWidth;
      if (w > 1024) return 470; // 540px wide card with 3D overlap = 470px step
      if (w > 768) return 390;
      return 290;
    };

    const update3DCarousel = () => {
      const activeFloat = currentProgress * (totalCerts - 1);
      const spacing = getSpacing();

      cert3dCards.forEach((card, idx) => {
        const delta = idx - activeFloat;
        const absDelta = Math.abs(delta);

        // PERFORMANCE OPTIMIZATION: Complete render bypass for cards far off-screen
        if (absDelta > 2.2) {
          card.style.visibility = "hidden";
          card.style.pointerEvents = "none";
          return;
        }

        card.style.visibility = "visible";
        card.style.pointerEvents = "auto";

        // Continuous horizontal physical position of each card
        const translateX = delta * spacing;
        
        // 3D Rotation: center is 0deg, left is rotated +10deg, right is rotated -10deg
        let rotateY = 0;
        if (delta < 0) {
          rotateY = Math.min(10, absDelta * 10);
        } else if (delta > 0) {
          rotateY = -Math.min(10, absDelta * 10);
        }

        // Scale: CENTER card is largest (scale 1.0), side cards noticeably smaller (scale 0.78)
        const scale = Math.max(0.6, 1.0 - Math.min(absDelta, 2) * 0.22);

        // TranslateZ: CENTER card is 0, side cards pushed backward (-80px)
        const translateZ = -80 * Math.min(absDelta, 2);

        // Opacity: CENTER card is 1.0, side cards ~0.65, farther cards fade out
        let opacity = 1;
        if (absDelta <= 0.4) {
          opacity = 1;
        } else if (absDelta <= 1.4) {
          opacity = Math.max(0.25, 1 - (absDelta - 0.4) * 0.45);
        } else {
          opacity = Math.max(0, 0.55 - (absDelta - 1.4) * 0.95);
        }

        const zIndex = Math.round(100 - absDelta * 10);

        // Apply 3D transform using GPU-accelerated translate3d
        card.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = zIndex;

        // Toggle active border glow on the current center card
        const isCurrent = Math.round(activeFloat) === idx;
        card.classList.toggle("is-active", isCurrent);
      });

      // Synchronize counter text and active dot
      const newActiveIndex = Math.min(totalCerts - 1, Math.max(0, Math.round(activeFloat)));
      if (newActiveIndex !== activeIndex) {
        activeIndex = newActiveIndex;
        if (certCurrentNum) {
          certCurrentNum.textContent = String(activeIndex + 1).padStart(2, "0");
        }
        dots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeIndex));
      }
    };

    const render = () => {
      // Snappy lerp (0.35) for instant, fluid card movement during scroll
      currentProgress += (targetProgress - currentProgress) * 0.35;
      if (Math.abs(targetProgress - currentProgress) < 0.0001) {
        currentProgress = targetProgress;
      }
      update3DCarousel();
      if (currentProgress !== targetProgress) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        animationFrameId = null;
      }
    };

    const onScroll = () => {
      const scrolled = window.scrollY - cachedPinTop;
      const progress = Math.min(1, Math.max(0, scrolled / cachedMaxScroll));
      
      targetProgress = progress;
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const scrollToCertificate = (index) => {
      const targetRatio = index / (totalCerts - 1);
      const targetY = cachedPinTop + targetRatio * cachedMaxScroll;

      window.scrollTo({
        top: Math.round(targetY),
        behavior: "smooth"
      });
    };

    // Wheel Event handling for discrete smooth step transitions
    certPin.addEventListener("wheel", (e) => {
      const modal = document.getElementById("certModal");
      if (modal && modal.classList.contains("is-active")) return;

      const scrollY = window.scrollY;
      const inSection = scrollY >= cachedPinTop - 10 && scrollY <= cachedPinTop + cachedMaxScroll + 10;
      
      if (!inSection) return;

      // Allow natural scroll out of section at bounds
      if (activeIndex === 0 && e.deltaY < 0) return;
      if (activeIndex === totalCerts - 1 && e.deltaY > 0) return;

      e.preventDefault();

      if (isTransitioning) return; // Prevent multiple carousel transitions running simultaneously

      if (Math.abs(e.deltaY) > 10) {
        isTransitioning = true;
        const direction = e.deltaY > 0 ? 1 : -1;
        const targetIdx = Math.min(totalCerts - 1, Math.max(0, activeIndex + direction));
        scrollToCertificate(targetIdx);

        setTimeout(() => {
          isTransitioning = false;
        }, 550);
      }
    }, { passive: false });

    // Button Listeners
    if (certPrevBtn) {
      certPrevBtn.addEventListener("click", () => {
        const prevIdx = Math.max(0, activeIndex - 1);
        scrollToCertificate(prevIdx);
      });
    }

    if (certNextBtn) {
      certNextBtn.addEventListener("click", () => {
        const nextIdx = Math.min(totalCerts - 1, activeIndex + 1);
        scrollToCertificate(nextIdx);
      });
    }

    // Keyboard Arrow Keys support
    window.addEventListener("keydown", (e) => {
      const certModal = document.getElementById("certModal");
      if (certModal && certModal.classList.contains("is-active")) return;

      const pinTop = cachedPinTop;
      const pinBottom = pinTop + certPin.offsetHeight;
      const scrollY = window.scrollY;

      if (scrollY >= pinTop - window.innerHeight * 0.5 && scrollY <= pinBottom + window.innerHeight * 0.5) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const nextIdx = Math.min(totalCerts - 1, activeIndex + 1);
          scrollToCertificate(nextIdx);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prevIdx = Math.max(0, activeIndex - 1);
          scrollToCertificate(prevIdx);
        }
      }
    });

    // Touch Swipe support on stage
    if (certStage3D) {
      let isDragging = false;
      let startX = 0;
      let startScrollY = 0;

      const handleStart = (clientX) => {
        isDragging = true;
        startX = clientX;
        startScrollY = window.scrollY;
      };

      const handleMove = (clientX) => {
        if (!isDragging) return;
        const deltaX = startX - clientX;
        const scrollDelta = (deltaX / window.innerWidth) * (cachedMaxScroll / (totalCerts - 1));
        window.scrollTo({
          top: startScrollY + scrollDelta,
          behavior: "instant"
        });
      };

      const handleEnd = () => {
        isDragging = false;
      };

      certStage3D.addEventListener("mousedown", (e) => {
        if (e.target.closest("button") || e.target.closest("a")) return;
        handleStart(e.clientX);
      });
      window.addEventListener("mousemove", (e) => handleMove(e.clientX));
      window.addEventListener("mouseup", handleEnd);

      certStage3D.addEventListener("touchstart", (e) => {
        if (e.target.closest("button") || e.target.closest("a")) return;
        if (e.touches.length === 1) handleStart(e.touches[0].clientX);
      }, { passive: true });

      window.addEventListener("touchmove", (e) => {
        if (isDragging && e.touches.length === 1) handleMove(e.touches[0].clientX);
      }, { passive: true });

      window.addEventListener("touchend", handleEnd);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      updateMetrics();
      onScroll();
      update3DCarousel();
    });

    // Initial positioning
    updateMetrics();
    onScroll();
    update3DCarousel();
  }

  /* ---- Fullscreen Lightbox Modal ---- */
  const certModal = document.getElementById("certModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalDownloadBtn = document.getElementById("certModalDownloadBtn");
  const certModalClose = document.querySelector(".cert-modal-close");
  const certModalBackdrop = document.querySelector(".cert-modal-backdrop");

  const openCertModal = (imgSrc, titleText) => {
    if (!certModal || !certModalImg) return;
    certModalImg.src = imgSrc;
    if (certModalTitle) certModalTitle.textContent = titleText || "Certificate Preview";
    if (certModalDownloadBtn) {
      certModalDownloadBtn.href = imgSrc;
      const fileName = imgSrc.split('/').pop() || 'certificate.jpg';
      certModalDownloadBtn.setAttribute("download", fileName);
    }
    certModalImg.classList.remove("is-zoomed");
    certModal.classList.add("is-active");
    certModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeCertModal = () => {
    if (!certModal) return;
    certModal.classList.remove("is-active");
    certModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (certModalImg) {
      certModalImg.classList.remove("is-zoomed");
      certModalImg.src = "";
    }
  };

  // Robust Event Delegation for "View Certificate" buttons & image previews across ALL cards
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-cert-img]");
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      const imgSrc = trigger.getAttribute("data-cert-img");
      const titleText = trigger.getAttribute("data-cert-title");
      if (imgSrc) openCertModal(imgSrc, titleText);
    }
  });

  if (certModalClose) {
    certModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeCertModal();
    });
  }

  if (certModalBackdrop) {
    certModalBackdrop.addEventListener("click", closeCertModal);
  }

  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal || e.target.classList.contains("cert-modal-dialog") || e.target.classList.contains("cert-modal-body")) {
        closeCertModal();
      }
    });
  }

  if (certModalImg) {
    certModalImg.addEventListener("click", (e) => {
      e.stopPropagation();
      certModalImg.classList.toggle("is-zoomed");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && certModal && certModal.classList.contains("is-active")) {
      closeCertModal();
    }
  });

  /* ---- 03 · Micro-interactions (armed after the sequence settles) ---- */
  const portraitLayer = document.querySelector(".portrait-parallax");
  const atmoLayer = document.querySelector(".atmo-parallax");
  const cursorLight = document.querySelector(".cursor-light");

  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  let lightTX = window.innerWidth / 2, lightTY = window.innerHeight * 0.42;
  let lightX = lightTX, lightY = lightTY;
  let rafId = null;
  let interactionsOn = false;

  if (cursorLight) {
    cursorLight.style.transform = `translate3d(${lightX}px, ${lightY}px, 0)`;
  }

  const tick = () => {
    curX += (targetX - curX) * 0.055;
    curY += (targetY - curY) * 0.055;
    lightX += (lightTX - lightX) * 0.045;
    lightY += (lightTY - lightY) * 0.045;

    if (portraitLayer) {
      portraitLayer.style.transform =
        `translate3d(${(curX * 10).toFixed(2)}px, ${(curY * 6).toFixed(2)}px, 0)`;
    }
    if (atmoLayer) {
      atmoLayer.style.transform =
        `translate3d(${(curX * -16).toFixed(2)}px, ${(curY * -9).toFixed(2)}px, 0)`;
    }
    if (cursorLight) {
      cursorLight.style.transform =
        `translate3d(${lightX.toFixed(1)}px, ${lightY.toFixed(1)}px, 0)`;
    }

    const still =
      Math.abs(targetX - curX) < 0.001 &&
      Math.abs(targetY - curY) < 0.001 &&
      Math.abs(lightTX - lightX) < 0.1 &&
      Math.abs(lightTY - lightY) < 0.1;

    rafId = still ? null : requestAnimationFrame(tick);
  };

  const onPointerMove = (e) => {
    if (docEl.classList.contains("beyond-hero")) return; // hero off-screen
    targetX = e.clientX / window.innerWidth - 0.5;
    targetY = e.clientY / window.innerHeight - 0.5;
    lightTX = e.clientX;
    lightTY = e.clientY;
    if (interactionsOn && rafId === null) rafId = requestAnimationFrame(tick);
  };

  const enableInteractions = () => {
    if (reduceMotion.matches || !finePointer.matches) return;
    interactionsOn = true;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  };

  const disableInteractions = () => {
    interactionsOn = false;
    window.removeEventListener("pointermove", onPointerMove);
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    [portraitLayer, atmoLayer].forEach((el) => { if (el) el.style.transform = ""; });
  };

  reduceMotion.addEventListener?.("change", () => {
    if (reduceMotion.matches) disableInteractions();
    else if (docEl.classList.contains("is-settled")) enableInteractions();
  });

  /* ---- 02 · The sequence ---- */
  const SETTLE_AT_MS = 6000; // just after the notification lands

  const startSequence = () => {
    docEl.classList.add("is-ready");
    const delay = reduceMotion.matches ? 0 : SETTLE_AT_MS;
    window.setTimeout(() => {
      docEl.classList.add("is-settled");
      enableInteractions();
    }, delay);
  };

  /* Dev/QA hooks: ?at=<ms> freezes the hero choreography at that moment;
     ?s2p=<0..1> jumps to a Section-02 scrub progress; ?s3t=<0..1> jumps to
     a puzzle-transition progress. No effect otherwise. */
  const qs = new URLSearchParams(window.location.search);
  const atParam = qs.get("at");
  const s2pParam = qs.get("s2p");
  const s3tParam = qs.get("s3t");
  const wkParam = qs.get("wk");

  if (atParam !== null || s2pParam !== null || s3tParam !== null || wkParam !== null) {
    const freezeAt = atParam !== null ? Math.max(0, Number(atParam) || 0) : SETTLE_AT_MS;
    docEl.classList.add("is-ready");
    if (freezeAt >= SETTLE_AT_MS) {
      docEl.classList.add("is-settled");
      enableInteractions();
    } else {
      document.getAnimations().forEach((a) => {
        a.currentTime = freezeAt;
        a.pause();
      });
    }
  } else {
    const portraitImg = document.querySelector(".portrait-img");
    const imageReady =
      portraitImg && portraitImg.decode
        ? portraitImg.decode().catch(() => {})
        : Promise.resolve();
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const patience = new Promise((r) => window.setTimeout(r, 2500));

    Promise.race([Promise.all([imageReady, fontsReady]), patience]).then(() => {
      // two frames so the fully hidden state paints before the timeline begins
      requestAnimationFrame(() => requestAnimationFrame(startSequence));
    });
  }

  /* ---- 04 · Notification dismiss ---- */
  const notification = document.querySelector(".notification");
  const closeBtn = document.querySelector(".notif-close");

  if (notification && closeBtn) {
    closeBtn.addEventListener("click", () => {
      if (reduceMotion.matches) { notification.hidden = true; return; }
      notification.classList.add("is-dismissed");
      notification.addEventListener("animationend", function onEnd(e) {
        if (e.animationName !== "notif-out") return;
        notification.hidden = true;
        notification.removeEventListener("animationend", onEnd);
      });
    });
  }

  /* ---- 04b · Theme button — refined feedback pulse ---- */
  const themeBtn = document.querySelector(".theme-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      themeBtn.classList.remove("is-pulse");
      void themeBtn.offsetWidth; // restart the pulse animation
      themeBtn.classList.add("is-pulse");
    });
  }

  /* ---- 05 · Section 02 scrub + puzzle transition into Section 03 ----
     One pinned stage, one scroll range, two phases:
       phase A (s2Range px)  — the approved Section-02 timeline, unchanged;
       phase B (trRange px)  — the composition fragments into clipped
                               clones inside a "player window" on the red
                               void, revealing the Section-03 entry surface.
     Scroll maps 1:1 to progress, so both phases scrub and reverse. */
  const s2pin = document.querySelector(".s2-pin");
  const s2 = { jump: null, jumpTr: null };

  if (s2pin && !reduceMotion.matches) {
    const stage = document.querySelector(".s2-stage");
    const comp = document.querySelector(".s2-comp");
    const rails = [...document.querySelectorAll(".s2-rail")];
    const lines = [1, 2, 3].map((n) => document.querySelector(`.s2-line-${n}`));
    const metas = [...document.querySelectorAll(".s2-meta")];
    const labelWraps = [...document.querySelectorAll(".s2-label-pos")];
    const labels = labelWraps.map((w) => w.querySelector(".s2-label"));
    const finalRot = [-6, -3, -4, 3, -2];  // matches --r per label
    const extraRot = [10, -8, 9, -10, 7];  // added twist while compressed

    // Section-02 timeline (fractions of phase A)
    const LINE_RANGES = [[0.08, 0.36], [0.20, 0.50], [0.32, 0.64]];
    const META_RANGE = [0.02, 0.22];
    const LABEL_START = 0.66, LABEL_STEP = 0.045, LABEL_SPAN = 0.16;

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const sub = (p, a, b) => clamp01((p - a) / (b - a));
    const isMobileLayout = () => window.innerWidth <= 720;

    /* — transition + Section-03 layers — */
    const trAtmo = stage.querySelector(".s3-atmo");
    const trWindow = stage.querySelector(".s3-window");
    const trGhost = stage.querySelector(".s3-ghost");
    const trFragsBox = stage.querySelector(".s3-frags");
    const trCluster = stage.querySelector(".s3-cluster");
    const trFrame = stage.querySelector(".s3-window-frame");
    const p3Dim = stage.querySelector(".p3-dim");
    const p3Corners = [...stage.querySelectorAll(".p3-corner")];
    const atmoCredits = [...stage.querySelectorAll(".s3-credit")];
    const abTitle = stage.querySelector(".ab-title");
    const abBoxes = [...stage.querySelectorAll(".ab-box")];
    const abFoot = stage.querySelector(".ab-foot");
    const hasTr = !!(trWindow && trFragsBox && trAtmo);

    /* tile grid: rects as fractions of the composition box; d = travel as
       fractions of the stage; s = phase-B start of this tile's motion.
       Edges leave first, the center releases last — dismantled, not random. */
    const TR_SPAN = 0.34;
    const TILES_DESKTOP = [
      { r: [0,    0,    0.34, 0.21], d: [-0.50, -0.15], rot: -2.5, s: 0.30, inv: 0 },
      { r: [0.34, 0,    0.32, 0.21], d: [ 0.04, -0.50], rot:  0.5, s: 0.36, inv: 1 },
      { r: [0.66, 0,    0.34, 0.21], d: [ 0.55, -0.20], rot:  2,   s: 0.33, inv: 0 },
      { r: [0,    0.21, 0.26, 0.26], d: [-0.60,  0.05], rot: -2,   s: 0.40, inv: 0 },
      { r: [0.26, 0.21, 0.24, 0.26], d: [-0.22,  0.45], rot: -1.5, s: 0.52, inv: 1 },
      { r: [0.50, 0.21, 0.22, 0.26], d: [ 0.24, -0.40], rot:  1.5, s: 0.50, inv: 0 },
      { r: [0.72, 0.21, 0.28, 0.26], d: [ 0.62, -0.08], rot:  2.5, s: 0.37, inv: 0 },
      { r: [0,    0.47, 0.30, 0.29], d: [-0.55,  0.28], rot: -2,   s: 0.44, inv: 0 },
      { r: [0.30, 0.47, 0.33, 0.29], d: [ 0.05,  0.55], rot:  1,   s: 0.58, inv: 0 },
      { r: [0.63, 0.47, 0.37, 0.29], d: [ 0.60,  0.22], rot:  2,   s: 0.42, inv: 1 },
      { r: [0,    0.76, 0.55, 0.24], d: [-0.32,  0.50], rot: -1,   s: 0.47, inv: 0 },
      { r: [0.55, 0.76, 0.45, 0.24], d: [ 0.38,  0.50], rot:  1.5, s: 0.49, inv: 0 },
    ];
    const TILES_MOBILE = [
      { r: [0,    0,    0.50, 0.33], d: [-0.34, -0.20], rot: -1.5, s: 0.30, inv: 0 },
      { r: [0.50, 0,    0.50, 0.33], d: [ 0.34, -0.25], rot:  1,   s: 0.36, inv: 1 },
      { r: [0,    0.33, 0.55, 0.35], d: [-0.36,  0.15], rot: -1,   s: 0.42, inv: 0 },
      { r: [0.55, 0.33, 0.45, 0.35], d: [ 0.36,  0.10], rot:  1.5, s: 0.50, inv: 0 },
      { r: [0,    0.68, 0.50, 0.32], d: [-0.30,  0.35], rot: -1,   s: 0.46, inv: 1 },
      { r: [0.50, 0.68, 0.50, 0.32], d: [ 0.30,  0.40], rot:  1,   s: 0.56, inv: 0 },
    ];

    let tiles = [];
    let clusterInner = null;
    let compRect = null;
    let stageW = 0, stageH = 0;
    let builtMobile = null;

    const buildFragments = () => {
      if (!hasTr || !comp) return;
      builtMobile = isMobileLayout();
      trFragsBox.replaceChildren();
      trCluster.replaceChildren();
      tiles = [];

      (builtMobile ? TILES_MOBILE : TILES_DESKTOP).forEach((cfg) => {
        const el = document.createElement("div");
        el.className = "s3-frag";
        const content = comp.cloneNode(true);
        content.classList.remove("s2-comp");
        content.classList.add("s3-frag-content");
        const lbl = content.querySelector(".s2-labels");
        if (lbl) lbl.remove(); // labels live on the cluster layer instead
        content.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
        const seam = document.createElement("div");
        seam.className = "s3-frag-seam";
        el.append(content, seam);
        trFragsBox.append(el);
        tiles.push({ el, content, seam, cfg });
      });

      const srcLabels = document.querySelector(".s2-labels");
      if (srcLabels) {
        clusterInner = document.createElement("div");
        clusterInner.className = "s3-cluster-inner";
        const clone = srcLabels.cloneNode(true);
        clone.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
        clusterInner.append(clone);
        trCluster.append(clusterInner);
      }
      layoutFragments();
    };

    const layoutFragments = () => {
      if (!hasTr || !tiles.length) return;
      const s = stage.getBoundingClientRect();
      const c = comp.getBoundingClientRect();
      stageW = s.width;
      stageH = s.height;
      compRect = { left: c.left - s.left, top: c.top - s.top, w: c.width, h: c.height };
      tiles.forEach(({ el, content, cfg }) => {
        const [rx, ry, rw, rh] = cfg.r;
        // integer edges shared between neighbours -> no hairline seams
        const x0 = Math.round(compRect.left + rx * compRect.w);
        const y0 = Math.round(compRect.top + ry * compRect.h);
        const x1 = Math.round(compRect.left + (rx + rw) * compRect.w);
        const y1 = Math.round(compRect.top + (ry + rh) * compRect.h);
        el.style.left = x0 + "px";
        el.style.top = y0 + "px";
        el.style.width = (x1 - x0) + "px";
        el.style.height = (y1 - y0) + "px";
        content.style.left = (compRect.left - x0).toFixed(2) + "px";
        content.style.top = (compRect.top - y0).toFixed(2) + "px";
        content.style.width = compRect.w.toFixed(2) + "px";
        content.style.height = compRect.h.toFixed(2) + "px";
      });
      if (clusterInner) {
        clusterInner.style.left = compRect.left.toFixed(1) + "px";
        clusterInner.style.top = compRect.top.toFixed(1) + "px";
        clusterInner.style.width = compRect.w.toFixed(1) + "px";
        clusterInner.style.height = compRect.h.toFixed(1) + "px";
      }
    };

    let pinTop = 0, range = 1, s2Range = 1, trRange = 1;
    let centers = [], centroid = { x: 0, y: 0 };
    let target = 0, cur = -1, rafS2 = null;

    const measure = () => {
      pinTop = s2pin.offsetTop;
      range = Math.max(1, s2pin.offsetHeight - window.innerHeight);
      s2Range = window.innerHeight * (isMobileLayout() ? 1.8 : 2.4);
      /* fixed transition scrub; any extra pin height is a "dwell" where
         the About screen rests at pt = 1 before Works begins */
      trRange = window.innerHeight * (isMobileLayout() ? 2.8 : 3.4);
      centers = labelWraps.map((w) => {
        const r = w.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const n = centers.length || 1;
      centroid = centers.reduce(
        (acc, c) => ({ x: acc.x + c.x / n, y: acc.y + c.y / n }),
        { x: 0, y: 0 }
      );
      layoutFragments();
    };

    /* — phase A: the approved Section-02 timeline (unchanged) — */
    const applyS2 = (p) => {
      lines.forEach((line, i) => {
        if (!line) return;
        const e = easeOut(sub(p, LINE_RANGES[i][0], LINE_RANGES[i][1]));
        line.style.transform = `translate3d(0, ${((1 - e) * 112).toFixed(3)}%, 0)`;
      });

      const m = easeOut(sub(p, META_RANGE[0], META_RANGE[1]));
      metas.forEach((el) => {
        el.style.opacity = m.toFixed(3);
        el.style.transform = m < 0.999 ? `translate3d(0, ${((1 - m) * 14).toFixed(2)}px, 0)` : "";
      });

      labels.forEach((label, i) => {
        if (!label) return;
        const a = LABEL_START + i * LABEL_STEP;
        const s = sub(p, a, a + LABEL_SPAN);
        const e = easeOut(s);
        const dx = (centroid.x - centers[i].x) * (1 - e);
        const dy = (centroid.y - centers[i].y) * (1 - e);
        const rot = finalRot[i] + extraRot[i] * (1 - e);
        const scale = 0.32 + 0.68 * e;
        label.style.opacity = Math.min(1, s * 3.2).toFixed(3);
        label.style.transform =
          `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) ` +
          `rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        label.style.filter = e < 0.985 ? `blur(${((1 - e) * 5).toFixed(2)}px)` : "";
      });
    };

    /* — phase B: the puzzle transition — */
    let trActive = false;
    const siteHeader = document.querySelector(".site-header");

    const applyTr = (pt) => {
      if (!hasTr) return;
      const active = pt > 0.0005;
      if (active !== trActive) {
        trActive = active;
        stage.classList.toggle("is-transitioning", active);
        if (!active) {
          rails.forEach((r) => { r.style.opacity = ""; r.style.transform = ""; });
          stage.classList.remove("is-s3-locked");
          if (siteHeader) {
            siteHeader.style.opacity = "";
            siteHeader.style.pointerEvents = "";
          }
        }
      }
      if (!active) return;

      // chrome-less cinematic moment: the site header steps aside
      if (siteHeader) {
        const hOut = easeOut(sub(pt, 0, 0.14));
        siteHeader.style.opacity = (1 - hOut).toFixed(3);
        siteHeader.style.pointerEvents = hOut > 0.5 ? "none" : "";
      }

      // the side rails detach first
      const railOut = easeOut(sub(pt, 0, 0.12));
      rails.forEach((r, i) => {
        r.style.opacity = (1 - railOut).toFixed(3);
        r.style.transform = `translate3d(${((i === 0 ? -1 : 1) * railOut * 24).toFixed(1)}px, 0, 0)`;
      });

      // void + dim type behind the window
      trAtmo.style.opacity = easeOut(sub(pt, 0.02, 0.16)).toFixed(3);
      if (p3Dim) p3Dim.style.opacity = (0.55 * easeOut(sub(pt, 0.06, 0.2))).toFixed(3);

      // transition credits hand over to the Section-03 corner texts
      const creditsOut = easeOut(sub(pt, 0.8, 0.9));
      atmoCredits.forEach((c) => { c.style.opacity = (1 - creditsOut).toFixed(3); });
      const cornersIn = easeOut(sub(pt, 0.86, 0.97));
      p3Corners.forEach((c) => { c.style.opacity = cornersIn.toFixed(3); });

      // the About Me composition assembles behind the departing pieces
      const locked = pt > 0.985;
      if (!locked) {
        if (abTitle) {
          const te = easeInOut(sub(pt, 0.55, 0.8));
          abTitle.style.transform = `translate3d(0, ${((1 - te) * 108).toFixed(2)}%, 0)`;
        }
        abBoxes.forEach((box, i) => {
          const a = 0.6 + i * 0.06;
          const e = easeInOut(sub(pt, a, a + 0.25));
          box.style.transform = `translate3d(0, ${((1 - e) * 0.14 * stageH).toFixed(1)}px, 0)`;
          box.style.opacity = easeOut(sub(pt, a, a + 0.16)).toFixed(3);
        });
        if (abFoot) abFoot.style.opacity = easeOut(sub(pt, 0.85, 0.97)).toFixed(3);
      }

      // lock: About Me becomes interactive (inline styles hand over to CSS)
      if (locked !== stage.classList.contains("is-s3-locked")) {
        stage.classList.toggle("is-s3-locked", locked);
        if (locked) {
          if (abTitle) abTitle.style.transform = "";
          abBoxes.forEach((b) => { b.style.transform = ""; b.style.opacity = ""; });
          if (abFoot) abFoot.style.opacity = "";
        } else if (typeof s2.closeAbout === "function") {
          s2.closeAbout();
        }
      }

      // the stage becomes a player window
      const framed = easeInOut(sub(pt, 0.02, 0.17));
      const windowFade = easeOut(sub(pt, 0.92, 1));
      const wScale = 1 - (isMobileLayout() ? 0.1 : 0.2) * framed;
      trWindow.style.transform = `scale(${wScale.toFixed(4)})`;
      trWindow.style.setProperty("--s3r", (framed * 20).toFixed(1) + "px");
      trWindow.style.opacity = (1 - windowFade).toFixed(3);
      if (trFrame) trFrame.style.opacity = (framed * (1 - windowFade)).toFixed(3);
      if (trGhost) trGhost.style.opacity = (1 - easeInOut(sub(pt, 0.5, 0.85))).toFixed(3);

      // the puzzle pieces
      const seamGlobal = easeOut(sub(pt, 0.05, 0.18));
      tiles.forEach(({ el, seam, cfg }) => {
        const e = easeInOut(sub(pt, cfg.s, cfg.s + TR_SPAN));
        const dx = cfg.d[0] * stageW * e;
        const dy = cfg.d[1] * stageH * e;
        const sc = 1 + (cfg.d[0] < 0 ? -0.035 : 0.03) * e;
        el.style.transform =
          `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) ` +
          `rotate(${(cfg.rot * e).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = (1 - easeOut(sub(e, 0.62, 1))).toFixed(3);
        if (cfg.inv) {
          const k = sub(pt, cfg.s * 0.7, cfg.s * 0.95);
          el.style.filter = k > 0.002 ? `grayscale(${k.toFixed(2)}) invert(${k.toFixed(2)})` : "";
        }
        seam.style.opacity = (seamGlobal * (1 - e)).toFixed(3);
      });

      // the label cluster survives the longest, then releases
      if (trCluster) {
        const drift = easeInOut(sub(pt, 0.3, 0.85));
        const cfade = easeOut(sub(pt, 0.8, 0.92));
        trCluster.style.transform =
          `translate3d(0, ${(-0.16 * stageH * drift).toFixed(1)}px, 0) ` +
          `scale(${(1 - 0.06 * drift).toFixed(3)})`;
        trCluster.style.opacity = (1 - cfade).toFixed(3);
      }

    };

    let lastP2 = -1, lastPt = -1;
    const apply = (p) => {
      const scrolled = p * range;
      const p2 = clamp01(scrolled / s2Range);
      const pt = clamp01((scrolled - s2Range) / trRange);
      if (p2 !== lastP2) { lastP2 = p2; applyS2(p2); }
      if (pt !== lastPt) { lastPt = pt; applyTr(pt); }
    };

    const step = () => {
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      apply(cur);
      rafS2 = cur === target ? null : requestAnimationFrame(step);
    };

    const onS2Scroll = () => {
      target = clamp01((window.scrollY - pinTop) / range);
      docEl.classList.toggle("beyond-hero", window.scrollY > window.innerHeight * 0.85);
      if (rafS2 === null) rafS2 = requestAnimationFrame(step);
    };

    const refresh = () => {
      if (builtMobile !== null && builtMobile !== isMobileLayout()) buildFragments();
      measure();
      target = clamp01((window.scrollY - pinTop) / range);
      cur = target;
      lastP2 = -1;
      lastPt = -1;
      apply(cur);
    };

    window.addEventListener("scroll", onS2Scroll, { passive: true });
    window.addEventListener("resize", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    buildFragments();
    refresh();

    const jumpTo = (y, overall) => {
      window.scrollTo({ top: Math.round(y), left: 0, behavior: "instant" });
      target = cur = clamp01(overall);
      lastP2 = -1;
      lastPt = -1;
      docEl.classList.toggle("beyond-hero", window.scrollY > window.innerHeight * 0.85);
      apply(cur);
    };

    s2.jump = (p) => {
      measure();
      jumpTo(pinTop + clamp01(p) * s2Range, (clamp01(p) * s2Range) / range);
    };

    s2.jumpTr = (p) => {
      measure();
      jumpTo(pinTop + s2Range + clamp01(p) * trRange, (s2Range + clamp01(p) * trRange) / range);
    };
  }

  /* ---- 06 · About Me — three doors (works under reduced motion too) ---- */
  const aboutRoot = document.querySelector(".p3");
  if (aboutRoot) {
    const detail = aboutRoot.querySelector(".ab-detail");
    const closeBtn = aboutRoot.querySelector(".ab-close");
    const doorBtns = [...aboutRoot.querySelectorAll(".ab-box")];
    const views = [...aboutRoot.querySelectorAll(".ab-view")];
    let openBtn = null;

    const openAbout = (btn) => {
      if (!detail || openBtn) return;
      openBtn = btn;
      const key = btn.dataset.ab;

      // the detail layer grows out of the clicked box
      const dRect = detail.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      detail.style.transformOrigin =
        `${Math.round(bRect.left + bRect.width / 2 - dRect.left)}px ` +
        `${Math.round(bRect.top + bRect.height / 2 - dRect.top)}px`;

      detail.classList.remove("ab-detail--who", "ab-detail--what", "ab-detail--think");
      detail.classList.add(`ab-detail--${key}`);
      views.forEach((v) => v.classList.toggle("is-active", v.dataset.ab === key));
      btn.classList.add("is-active");
      btn.setAttribute("aria-expanded", "true");
      aboutRoot.classList.add("is-expanded");
      requestAnimationFrame(() => detail.classList.add("is-open"));
      if (closeBtn) window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 400);
    };

    const closeAbout = () => {
      if (!detail || !openBtn) return;
      const btn = openBtn;
      openBtn = null;
      detail.classList.remove("is-open");
      aboutRoot.classList.remove("is-expanded");
      btn.classList.remove("is-active");
      btn.setAttribute("aria-expanded", "false");
      btn.focus({ preventScroll: true });
    };

    s2.closeAbout = closeAbout;

    doorBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        // WHAT I DO is the Section-4 trigger, never an About card.
        if (btn.dataset.ab === "what") {
          if (worksApi) worksApi.enter();
          return;
        }
        openAbout(btn);
      })
    );
    if (closeBtn) closeBtn.addEventListener("click", closeAbout);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAbout();
    });
  }

  /* ---- 07 · MY SELECTED WORKS — hidden 3D chapter ----
     Not part of the scroll flow. "What I Do" (or nav "Projects")
     opens this fixed overlay through the black flash; its internal
     scroller dollies the camera through full-screen glass stages
     (intro → projects → outro), scrubbed and fully reversible. */
  const wk = document.querySelector(".wk");
  const flashEl = document.querySelector(".flash");

  const flashTo = (midFn, done) => {
    if (!flashEl) { midFn(); if (done) done(); return; }
    const fast = reduceMotion.matches;
    flashEl.classList.add("is-on");
    window.setTimeout(() => {
      midFn();
      window.setTimeout(() => {
        flashEl.classList.remove("is-on");
        if (done) window.setTimeout(done, fast ? 20 : 240);
      }, fast ? 40 : 170);
    }, fast ? 50 : 270);
  };

  if (wk && typeof heroContent === "object" && heroContent.works) {
    const space = wk.querySelector(".wk-space");
    const scroller = wk.querySelector(".wk-scroll");
    const track = wk.querySelector(".wk-track");
    const backBtn = wk.querySelector(".wk-back");
    const idxEl = wk.querySelector("[data-wk-idx]");
    const totalEl = wk.querySelector("[data-wk-total]");
    const detail = wk.querySelector(".wk-detail");
    const detailClose = wk.querySelector(".wk-detail-close");
    const detailImg = wk.querySelector(".wk-detail-media img");
    const detailTitle = wk.querySelector(".wk-detail-title");
    const mainEl = document.querySelector("main");

    const projects = (heroContent.works.projects || []).filter((p) => !p.teaser);
    const pad2 = (n) => String(n).padStart(2, "0");
    const ARROW =
      '<svg viewBox="0 0 18 12" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M1 6h15M11 1l5 5-5 5"/></svg>';

    /* — build the stages: intro, one per project, outro — */
    const screens = [];
    const addScreen = (el, side) => {
      el.classList.add("wk-scr");
      space.append(el);
      screens.push({ el, side });
    };

    {
      const intro = document.createElement("div");
      intro.innerHTML =
        '<div class="wk-intro">' +
        '<h2 class="wk-title">My <i>Selected</i> <b>Works</b><sup>&reg;</sup></h2>' +
        `<p class="wk-sub">${pad2(projects.length)} Projects &middot; Scroll to travel</p>` +
        '<span class="wk-hint"><svg viewBox="0 0 12 14" fill="none" stroke="currentColor" ' +
        'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 1v11M1.5 8 6 12.5 10.5 8"/></svg></span></div>';
      addScreen(intro, 0);
    }

    projects.forEach((p, i) => {
      const scr = document.createElement("div");
      const ghost = document.createElement("span");
      ghost.className = "wk-ghost";
      ghost.textContent = pad2(i + 1);
      const glass = document.createElement("article");
      glass.className = "wk-glass";
      if (p.accent) glass.style.setProperty("--wa", p.accent);
      glass.innerHTML =
        '<div class="wk-copy">' +
        `<p class="wk-num">${pad2(i + 1)} / ${pad2(projects.length)}</p>` +
        `<h3 class="wk-name">${p.name || p.key}</h3>` +
        `<p class="wk-titleline">${p.title || ""}</p>` +
        `<p class="wk-meta"><i></i>${p.cat || ""} &middot; ${p.year || ""}</p>` +
        `<button class="wk-view" type="button">View Project ${ARROW}</button>` +
        "</div>" +
        `<figure class="wk-media"><img src="${p.img}" alt="${p.name || ""}" ` +
        `width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></figure>`;
      scr.append(ghost, glass);
      addScreen(scr, i % 2 === 0 ? -1 : 1);
      const viewBtn = glass.querySelector(".wk-view");
      if (viewBtn) viewBtn.addEventListener("click", () => openDetail(p));
    });

    {
      const outro = document.createElement("div");
      outro.innerHTML =
        '<div class="wk-outro">' +
        '<p class="wk-outro-line">Built with <b>Passion.</b><br>Driven by <b>Creativity.</b></p>' +
        `<button class="wk-return" type="button">${ARROW} Back to About</button></div>`;
      addScreen(outro, 0);
      const ret = outro.querySelector(".wk-return");
      if (ret) ret.addEventListener("click", () => exit());
    }

    const N = screens.length;
    if (totalEl) totalEl.textContent = pad2(N);
    track.style.height = `${100 + (N - 1) * 120}vh`;

    /* — the camera — */
    const clampW = (v) => Math.min(1, Math.max(0, v));
    let wp = 0, wpTarget = 0, wkRaf = null, wkRange = 1;
    let lastIdxShown = "";

    const isMobileWk = () => window.innerWidth <= 720;

    const measureWk = () => {
      wkRange = Math.max(1, track.offsetHeight - scroller.clientHeight);
    };

    const applyWk = (p) => {
      const a = p * (N - 1);
      const depth = isMobileWk() ? 520 : 820;
      const lat = isMobileWk() ? 2.4 : 5.4;
      const mobile = isMobileWk();

      screens.forEach((s, i) => {
        const off = i - a;
        if (off < -0.85 || off > 1.85) {
          s.el.style.visibility = "hidden";
          return;
        }
        s.el.style.visibility = "visible";
        const x = s.side * lat * off;
        const y = off < 0 ? off * -5 : 0;
        const z = -off * depth;
        const rotY = Math.max(-4, Math.min(4, s.side * -2.2 * off));
        const rotX = Math.max(-2.4, Math.min(2.4, off * 1.1));
        s.el.style.transform =
          `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}svh, ${z.toFixed(1)}px) ` +
          `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
        s.el.style.opacity = (off >= 0
          ? Math.max(0, 1 - off * 0.82)
          : Math.max(0, 1 + off * 1.6)
        ).toFixed(3);
        s.el.style.zIndex = String(100 - Math.round(off * 10));
        s.el.style.setProperty("--o", off.toFixed(3));
        if (!mobile) {
          // anything off the focal plane softens — depth, not clutter
          const blur = off < 0 ? Math.min(-off * 7, 9) : Math.min(off * 4.2, 8);
          s.el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "";
        }
      });

      const shown = pad2(Math.min(N, Math.max(1, Math.round(a) + 1)));
      if (idxEl && shown !== lastIdxShown) { lastIdxShown = shown; idxEl.textContent = shown; }
    };

    const wkStep = () => {
      wp += (wpTarget - wp) * 0.16;
      if (Math.abs(wpTarget - wp) < 0.0006) wp = wpTarget;
      applyWk(wp);
      wkRaf = wp === wpTarget ? null : requestAnimationFrame(wkStep);
    };

    const onWkScroll = () => {
      if (reduceMotion.matches) return;
      wpTarget = clampW(scroller.scrollTop / wkRange);
      if (wkRaf === null) wkRaf = requestAnimationFrame(wkStep);
    };

    scroller.addEventListener("scroll", onWkScroll, { passive: true });
    window.addEventListener("resize", () => {
      if (docEl.classList.contains("works-open") && !reduceMotion.matches) {
        measureWk();
        applyWk(wp);
      }
    });

    /* — project detail shell — */
    const openDetail = (data) => {
      if (!detail) return;
      if (detailImg) { detailImg.src = data.img; detailImg.alt = data.name || data.title || ""; }
      if (detailTitle) detailTitle.textContent = data.title || data.name || "";
      flashTo(() => detail.classList.add("is-open"), () => {
        if (detailClose) detailClose.focus({ preventScroll: true });
      });
    };

    const closeDetail = (instant) => {
      if (!detail || !detail.classList.contains("is-open")) return;
      if (instant) { detail.classList.remove("is-open"); return; }
      flashTo(() => detail.classList.remove("is-open"));
    };

    /* — enter / exit the hidden chapter — */
    let lastFocus = null;

    const enter = () => {
      if (docEl.classList.contains("works-open")) return;
      lastFocus = document.activeElement;
      flashTo(() => {
        docEl.classList.add("works-open");
        wk.setAttribute("aria-hidden", "false");
        if (mainEl) mainEl.setAttribute("aria-hidden", "true");
        scroller.scrollTop = 0;
        wp = wpTarget = 0;
        lastIdxShown = "";
        if (!reduceMotion.matches) { measureWk(); applyWk(0); }
        requestAnimationFrame(() => wk.classList.add("is-in"));
      }, () => { if (backBtn) backBtn.focus({ preventScroll: true }); });
    };

    const exit = () => {
      if (!docEl.classList.contains("works-open")) return;
      flashTo(() => {
        closeDetail(true);
        wk.classList.remove("is-in");
        docEl.classList.remove("works-open");
        wk.setAttribute("aria-hidden", "true");
        if (mainEl) mainEl.removeAttribute("aria-hidden");
      }, () => {
        const target =
          (lastFocus && document.contains(lastFocus) && lastFocus) ||
          document.querySelector(".ab-box--what");
        if (target && target.focus) target.focus({ preventScroll: true });
      });
    };

    worksApi = { enter, exit };

    // the header nav "Projects" link opens the chapter from anywhere
    const projectsNav = document.querySelector('.nav-link[href="#projects"]');
    if (projectsNav) {
      projectsNav.addEventListener("click", (e) => {
        e.preventDefault();
        enter();
      });
    }

    if (backBtn) backBtn.addEventListener("click", exit);
    if (detailClose) detailClose.addEventListener("click", () => closeDetail(false));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !docEl.classList.contains("works-open")) return;
      if (detail && detail.classList.contains("is-open")) closeDetail(false);
      else exit();
    });
    // no initial paint here: the overlay is display:none until entered,
    // and enter() measures + renders the first frame.
  }


  /* ---- 08 · BIG ROBOT — the original large Nexbot experience ----
     The supplied scene keeps its own lighting, composition and scale.
     Its head answers to the MOUSE (the scene's own cursor-follow is a
     barely-there 4 degrees, so the supplied rig -- Head / Head 2 / Neck
     -- is driven here with damping and a controlled range). Scroll is
     the camera for the glass idea panels only: the two systems are
     completely independent of each other. */
  const RB = {
    scene: "https://prod.spline.design/9U1pA50upCe33lsu/scene.splinecode",
    runtime: "https://cdn.spline.design/@splinetool/runtime@2.0.13/build/runtime.js",
    zFar: -1500,         // where a panel starts, deep in the scene
    zPast: 760,          // where it ends, past the viewer
    lateral: 23,         // how far off-centre (vw) — panels pass beside the robot
    span: 0.62,          // how much of the timeline one panel occupies
    settle: 0.86,        // the journey ends here; the rest is breathing room
    look: 0.4,           // head yaw at the edge of the screen (rad, about 23deg)
    lookX: 0.07,         // a little chin lift as it turns
    tau: 0.34,           // damping: it follows, then catches up
  };

  const rbSection = document.querySelector(".rb");

  if (rbSection && typeof heroContent === "object" && heroContent.bigRobot) {
    const copy = heroContent.bigRobot;
    const canvas = rbSection.querySelector(".rb-canvas");
    const panelBox = rbSection.querySelector(".rb-panels");
    const pinEl = rbSection.querySelector(".rb-pin");
    const style = rbSection.style;

    /* — content (kept entirely out of the animation code) — */
    const fillList = (slot, items, tag) => {
      const el = document.querySelector(`[data-slot="${slot}"]`);
      if (!el || !Array.isArray(items)) return;
      el.replaceChildren(...items.map((t) => {
        const n = document.createElement(tag || "li");
        n.textContent = t;
        return n;
      }));
    };

    if (copy.labels) {
      setSlot("rb-label-l", copy.labels.left);
      setSlot("rb-label-r", copy.labels.right);
    }
    setSlot("rb-eyebrow", copy.eyebrow);
    setSlot("rb-title-1", copy.titleLines && copy.titleLines[0]);
    setSlot("rb-title-2", copy.titleLines && copy.titleLines[1]);
    setSlot("rb-sub", copy.description);
    setSlot("rb-hint", copy.hint);

    const cl = copy.closer;
    if (cl) {
      setSlot("rb-philo-1", cl.philosophy && cl.philosophy[0]);
      setSlot("rb-philo-2", cl.philosophy && cl.philosophy[1]);
      setSlot("rb-philo-note", cl.philosophyNote);
      setSlot("rb-mindset-title", cl.mindset && cl.mindset.title);
      fillList("rb-mindset-lines", cl.mindset && cl.mindset.lines);
      setSlot("rb-skills-title", cl.skills && cl.skills.title);
      setSlot("rb-exploring-title", cl.exploring && cl.exploring.title);
      fillList("rb-exploring-items", cl.exploring && cl.exploring.items);
      fillList("rb-end-lines", cl.ending && cl.ending.lines, "span");
      setSlot("rb-end-note", cl.ending && cl.ending.note);

      const groups = document.querySelector('[data-slot="rb-skill-groups"]');
      if (groups && cl.skills && Array.isArray(cl.skills.groups)) {
        groups.replaceChildren(...cl.skills.groups.map((g) => {
          const box = document.createElement("div");
          box.className = "rb-skill-group";
          const h = document.createElement("h4");
          h.textContent = g.name;
          const ul = document.createElement("ul");
          (g.items || []).forEach((it) => {
            const li = document.createElement("li");
            li.textContent = it;
            ul.append(li);
          });
          box.append(h, ul);
          return box;
        }));
      }
    }

    /* — the travelling panels — */
    const panels = (copy.techIdeas || []).map((idea, i) => {
      const el = document.createElement("article");
      el.className = "rb-panel";
      const no = document.createElement("p");
      no.className = "rb-panel-no";
      no.textContent = idea.no || String(i + 1).padStart(2, "0");
      const h = document.createElement("h3");
      h.className = "rb-panel-title";
      h.textContent = idea.title || "";
      const p = document.createElement("p");
      p.className = "rb-panel-text";
      p.textContent = idea.description || "";
      const ul = document.createElement("ul");
      ul.className = "rb-tags";
      (idea.tags || []).forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        ul.append(li);
      });
      el.append(no, h, p, ul);
      panelBox.append(el);
      return { el, side: i % 2 === 0 ? -1 : 1 };
    });

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const band = (v, a, b) => clamp01((v - a) / (b - a));
    const isMob = () => window.innerWidth <= 720;

    let pinTop = 0, pinRange = 1;
    let jp = 0, jpTarget = 0, lastJourney = null;

    const measureRb = () => {
      // document-absolute: offsetTop would be relative to the positioned section
      const r = (pinEl || rbSection).getBoundingClientRect();
      pinTop = r.top + window.scrollY;
      pinRange = Math.max(1, (pinEl || rbSection).offsetHeight - window.innerHeight);
    };

    const renderJourney = (raw) => {
      const key = raw.toFixed(4);
      if (key === lastJourney) return;
      lastJourney = key;

      const p = clamp01(raw / RB.settle);   // the tail is a settling beat
      const n = panels.length || 1;
      const step = n > 1 ? (1 - RB.span) / (n - 1) : 0;
      let intro = 1;

      panels.forEach((panel, i) => {
        const u = band(p, i * step, i * step + RB.span);   // this panel's own travel
        const z = RB.zFar + (RB.zPast - RB.zFar) * u;
        // the offset is held and widens as it nears: the panel sweeps past
        // the viewer on its own side instead of covering the robot
        const x = panel.side * RB.lateral * (0.52 + 0.48 * u) * (isMob() ? 0.42 : 1);
        const rotY = panel.side * -11 * (0.4 + 0.6 * u);
        const inFade = band(u, 0.04, 0.24);
        const outFade = 1 - band(u, 0.76, 0.97);

        panel.el.style.transform =
          `translate3d(calc(-50% + ${x.toFixed(2)}vw), -50%, ${z.toFixed(1)}px) ` +
          `rotateY(${rotY.toFixed(2)}deg)`;
        panel.el.style.opacity = (inFade * outFade).toFixed(3);
        // haze instead of an animated blur: cheap depth-of-field
        panel.el.style.setProperty("--haze", (0.62 * (1 - inFade)).toFixed(3));
        panel.el.style.zIndex = String(10 + Math.round(u * 10));

        intro = Math.min(intro, 1 - inFade);
      });

      style.setProperty("--rbP", p.toFixed(4));
      style.setProperty("--rbC", intro.toFixed(3));
    };

    /* — the scene, mounted lazily and paused off-screen — */
    let app = null, loading = false, running = false, rig = null;
    let raf = null, active = false, entry = 0, entryT = 0, lastT = 0;

    /* mouse -> head. Independent of scroll; damped, never snapping. */
    let mx = 0, mxTarget = 0;

    const step = (now) => {
      const dt = lastT ? Math.min((now - lastT) / 1000, 0.25) : 0.016;
      lastT = now;

      // the head follows the cursor with a little weight
      const before = mx;
      mx += (mxTarget - mx) * (1 - Math.exp(-dt / RB.tau));
      if (Math.abs(mxTarget - mx) < 0.0008) mx = mxTarget;
      if (rig && mx !== before) {
        const hy = -mx * RB.look;             // cursor left -> the robot looks left
        if (rig.head) { rig.head.rotation.y = hy; rig.head.rotation.x = Math.abs(mx) * RB.lookX; }
        if (rig.head2) rig.head2.rotation.y = hy * 0.18;
        if (rig.neck) rig.neck.rotation.y = hy * 0.3;
      }

      jp += (jpTarget - jp) * (1 - Math.exp(-dt / 0.11));
      if (Math.abs(jpTarget - jp) < 0.0004) jp = jpTarget;
      entry += (entryT - entry) * (1 - Math.exp(-dt / 0.5));
      if (Math.abs(entryT - entry) < 0.002) entry = entryT;
      style.setProperty("--rbIn", entry.toFixed(4));
      renderJourney(jp);

      const settled = jp === jpTarget && entry === entryT && mx === mxTarget;
      if (settled) { lastT = 0; raf = null; return; }   // park: nothing to animate
      raf = requestAnimationFrame(step);
    };

    const kick = () => { if (raf === null) raf = requestAnimationFrame(step); };

    const onScroll = () => {
      jpTarget = clamp01((window.scrollY - pinTop) / pinRange);
      kick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { measureRb(); onScroll(); });

    if (finePointer.matches) {
      window.addEventListener("pointermove", (e) => {
        if (!active) return;
        const r = rbSection.getBoundingClientRect();
        mxTarget = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        kick();
      }, { passive: true });
    }

    const mountRobot = () => {
      if (loading || app || reduceMotion.matches || !canvas) return;
      loading = true;
      import(RB.runtime)
        .then(({ Application }) => {
          app = new Application(canvas);
          return app.load(RB.scene);
        })
        .then(() => {
          // take the rig over so the look reads clearly, keeping the rest
          // (lighting, materials, composition, scale) exactly as supplied
          if (app.setGlobalEvents) app.setGlobalEvents(false);
          const find = (n) => (app.findObjectByName ? app.findObjectByName(n) : null);
          rig = { head: find("Head"), head2: find("Head 2"), neck: find("Neck") };
          running = true;
          rbSection.classList.add("is-robot-ready");
          window.__rbBig = { app, rig, panels };   // QA handle
          kick();
        })
        .catch(() => { loading = false; kick(); });
    };

    const near = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        mountRobot();
        near.disconnect();
      }
    }, { rootMargin: "120% 0px" });
    near.observe(rbSection);

    const vis = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        // a touching edge reports as intersecting — require real coverage
        active = en.isIntersecting && en.intersectionRatio > 0.02;
        if (active) {
          entryT = 1;
          if (app && !running) { app.play(); running = true; }
        } else if (app && running) {
          app.stop();                 // no rendering while off-screen
          running = false;
        }
        kick();
      });
    }, { threshold: [0, 0.12] });
    vis.observe(rbSection);

    measureRb();
    onScroll();

    if (reduceMotion.matches) {
      style.setProperty("--rbIn", "1");
      style.setProperty("--rbC", "1");
    }
  }

  /* ---- 09 · SMALL ROBOT — its own chapter ----
     The little robot watches the cursor: mouse left -> it looks left,
     centre -> it faces forward, right -> it looks right. The supplied
     scene's own `lookAt` is switched off so the movement can be damped
     and held inside a natural range. Scroll plays no part here. */
  const SR = {
    scene: "assets/robot.splinecode",   // extracted from the supplied Spline source
    runtime: "https://cdn.spline.design/@splinetool/runtime@2.0.13/build/runtime.js",
    turn: 0.44,        // head yaw at the edge of the screen (rad, about 25deg)
    tilt: 0.07,        // micro roll that rides along with the turn
    tau: 0.32,         // damping: it follows the cursor with a little weight
  };

  const srSection = document.querySelector(".sr");

  if (srSection && typeof heroContent === "object" && heroContent.smallRobot) {
    const copy = heroContent.smallRobot;
    const canvas = srSection.querySelector(".sr-canvas");
    const style = srSection.style;

    setSlot("sr-eyebrow", copy.eyebrow);
    setSlot("sr-title-1", copy.titleLines && copy.titleLines[0]);
    setSlot("sr-title-2", copy.titleLines && copy.titleLines[1]);
    setSlot("sr-sub", copy.description);
    setSlot("sr-note", copy.note);

    let app = null, head = null, loading = false, running = false;
    let raf = null, active = false, entry = 0, entryT = 0, lastT = 0;
    let mx = 0, mxTarget = 0;

    const step = (now) => {
      const dt = lastT ? Math.min((now - lastT) / 1000, 0.25) : 0.016;
      lastT = now;

      entry += (entryT - entry) * (1 - Math.exp(-dt / 0.5));
      if (Math.abs(entryT - entry) < 0.002) entry = entryT;
      style.setProperty("--srIn", entry.toFixed(4));

      mx += (mxTarget - mx) * (1 - Math.exp(-dt / SR.tau));
      if (Math.abs(mxTarget - mx) < 0.0008) mx = mxTarget;
      if (head) {
        head.rotation.y = -mx * SR.turn;         // cursor left -> it looks left
        head.rotation.z = mx * SR.turn * SR.tilt;
      }

      if (!active || (entry === entryT && mx === mxTarget)) { lastT = 0; raf = null; return; }
      raf = requestAnimationFrame(step);
    };

    const kick = () => { if (raf === null) raf = requestAnimationFrame(step); };

    if (finePointer.matches) {
      window.addEventListener("pointermove", (e) => {
        if (!active) return;
        const r = srSection.getBoundingClientRect();
        mxTarget = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        kick();
      }, { passive: true });
    }

    const mountRobot = () => {
      if (loading || app || reduceMotion.matches || !canvas) return;
      loading = true;
      import(SR.runtime)
        .then(({ Application }) => {
          app = new Application(canvas);
          return app.load(SR.scene);
        })
        .then(() => {
          // the supplied scene follows the cursor through a `lookAt` event:
          // switch its document listeners off so the head is ours alone.
          if (app.setGlobalEvents) app.setGlobalEvents(false);
          head = app.findObjectByName ? app.findObjectByName("Cabeza") : null;
          if (head) head.rotation.y = 0;   // it starts facing straight at us
          running = true;
          srSection.classList.add("is-robot-ready");
          window.__rbSmall = { app, head };   // QA handle
          kick();
        })
        .catch(() => { loading = false; kick(); });
    };

    const nearSr = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        mountRobot();
        nearSr.disconnect();
      }
    }, { rootMargin: "120% 0px" });
    nearSr.observe(srSection);

    const visSr = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        // a touching edge reports as intersecting — require real coverage
        active = en.isIntersecting && en.intersectionRatio > 0.02;
        if (active) {
          entryT = 1;
          if (app && !running) { app.play(); running = true; }
        } else if (app && running) {
          app.stop();                 // no rendering while off-screen
          running = false;
        }
        kick();
      });
    }, { threshold: [0, 0.15] });
    visSr.observe(srSection);

    if (reduceMotion.matches) style.setProperty("--srIn", "1");
  }

  /* ---- 10 · EDITORIAL / SKILLS — scroll choreography ----
     Scroll is the only input here (the robots answer to the mouse,
     these two systems never touch each other). The statement travels
     in from the left; the skills arrive from the right one at a time,
     the reel drifting so the newest item holds focus and the earlier
     ones recede. Everything is scrubbed and reversible. */
  const ED = {
    line1: [0.06, 0.24],      // "Code is my medium."
    line2: [0.20, 0.38],      // "Curiosity is my engine."
    note:  [0.32, 0.46],
    title: [0.40, 0.52],      // "I Work With", from the right
    reel:  [0.48, 0.94],      // the items, one by one
    enter: 120,               // how far an item travels in (px)
  };

  const edSection = document.querySelector(".ed");

  if (edSection && typeof heroContent === "object" && heroContent.editorial) {
    const copy = heroContent.editorial;
    const pinEl = edSection.querySelector(".ed-pin");
    const style = edSection.style;
    const reelIn = edSection.querySelector('[data-slot="ed-reel"]');
    const reelBox = edSection.querySelector(".ed-reel");
    const lines = [...edSection.querySelectorAll(".ed-line")];
    const note = edSection.querySelector(".ed-note");
    const skillsTitle = edSection.querySelector(".ed-skills-title");

    /* — content — */
    const fillList = (slot, items, tag) => {
      const el = document.querySelector(`[data-slot="${slot}"]`);
      if (!el || !Array.isArray(items)) return;
      el.replaceChildren(...items.map((t) => {
        const n = document.createElement(tag || "li");
        n.textContent = t;
        return n;
      }));
    };

    setSlot("ed-eyebrow", copy.eyebrow);
    setSlot("ed-line-1", copy.statement && copy.statement[0]);
    setSlot("ed-line-2", copy.statement && copy.statement[1]);
    setSlot("ed-note", copy.note);
    setSlot("ed-skills-title", copy.skills && copy.skills.title);
    setSlot("ed-mindset-title", copy.mindset && copy.mindset.title);
    fillList("ed-mindset-lines", copy.mindset && copy.mindset.lines);
    setSlot("ed-exploring-title", copy.exploring && copy.exploring.title);
    fillList("ed-exploring-items", copy.exploring && copy.exploring.items);
    fillList("ed-end-lines", copy.ending && copy.ending.lines, "span");
    setSlot("ed-end-note", copy.ending && copy.ending.note);

    /* the reel: a group header, then its items, then the next group */
    /* ---- Technical Skills Cards ---- */
const items = [];

(copy.skills && copy.skills.groups ? copy.skills.groups : []).forEach((g, index) => {

  const card = document.createElement("article");
  card.className = "ed-skill-card";

  const colors = [
    "orange",
    "blue",
    "purple",
    "green",
    "red"
  ];

  card.classList.add(`ed-skill-card--${colors[index % colors.length]}`);

  card.innerHTML = `
    <div class="ed-skill-card__top">
      <span class="ed-skill-card__dot"></span>
      <span class="ed-skill-card__category">${g.name || ""}</span>
    </div>

    <div class="ed-skill-card__body">

      <h3 class="ed-skill-card__title">
        ${g.name === "CORE JAVA" ? "Java Development" :
          g.name === "FRONTEND" ? "Web Development" :
          g.name === "DATABASE" ? "Database Management" :
          g.name === "DEVELOPER TOOLS" ? "Developer Tools" :
          "Professional Skills"}
      </h3>

      <p class="ed-skill-card__description">
        ${g.description || ""}
      </p>

      <div class="ed-skill-card__tags">
        ${(g.items || []).map(skill => `
          <span class="ed-skill-tag">${skill}</span>
        `).join("")}
      </div>

    </div>
  `;

  reelIn.append(card);
  items.push(card);
});

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const band = (v, a, b) => clamp01((v - a) / (b - a));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    let pinTop = 0, pinRange = 1;
    let p = 0, pTarget = 0, raf = null, lastT = 0;
    let offsets = [], centre = 0, lastKey = null;

    const measureEd = () => {
      const r = pinEl.getBoundingClientRect();
      pinTop = r.top + window.scrollY;
      pinRange = Math.max(1, pinEl.offsetHeight - window.innerHeight);
      offsets = items.map((el) => el.offsetTop + el.offsetHeight / 2);
      centre = reelBox ? reelBox.clientHeight * 0.5 : 0;
    };

    const render = (v) => {
      const key = v.toFixed(4);
      if (key === lastKey) return;
      lastKey = v.toFixed(4);

      // the statement is revealed by movement, not by fading
      lines.forEach((line, i) => {
        const win = i === 0 ? ED.line1 : ED.line2;
        const e = easeOut(band(v, win[0], win[1]));
        line.style.transform = `translate3d(${((e - 1) * 106).toFixed(2)}%, 0, 0)`;
      });

      if (note) {
        const e = easeOut(band(v, ED.note[0], ED.note[1]));
        note.style.transform = `translate3d(${((1 - e) * -40).toFixed(1)}px, 0, 0)`;
        note.style.opacity = e.toFixed(3);
      }

      if (skillsTitle) {
        const e = easeOut(band(v, ED.title[0], ED.title[1]));
        skillsTitle.style.transform = `translate3d(${((1 - e) * ED.enter).toFixed(1)}px, 0, 0)`;
        skillsTitle.style.opacity = e.toFixed(3);
      }

      // the reel: one item at a time, arriving from the right
      const n = items.length;
      const cur = band(v, ED.reel[0], ED.reel[1]) * (n - 1);
      if (offsets.length === n && n) {
        const i0 = Math.max(0, Math.min(n - 1, Math.floor(cur)));
        const i1 = Math.min(n - 1, i0 + 1);
        const y = offsets[i0] + (offsets[i1] - offsets[i0]) * (cur - i0);
        reelIn.style.transform = `translate3d(0, ${(centre - y).toFixed(1)}px, 0)`;
      }

      items.forEach((el, i) => {
        const d = cur - i;                       // <0 not yet here, >0 already passed
        const arrive = easeOut(clamp01(d + 1));  // travels in from the right
        const past = clamp01((d - 1.1) / 2.4);   // then recedes as the next arrives
        el.style.transform =
          `translate3d(${((1 - arrive) * ED.enter).toFixed(1)}px, 0, 0) ` +
          `scale(${(0.965 + 0.035 * arrive).toFixed(3)})`;
        el.style.opacity = (arrive * (1 - past * 0.72)).toFixed(3);
      });

      style.setProperty("--edP", clamp01(v).toFixed(4));
    };

    const step = (now) => {
      const dt = lastT ? Math.min((now - lastT) / 1000, 0.25) : 0.016;
      lastT = now;
      p += (pTarget - p) * (1 - Math.exp(-dt / 0.11));
      if (Math.abs(pTarget - p) < 0.0004) p = pTarget;
      render(p);
      if (p === pTarget) { lastT = 0; raf = null; return; }
      raf = requestAnimationFrame(step);
    };

    const kick = () => { if (raf === null) raf = requestAnimationFrame(step); };

    const onScroll = () => {
      pTarget = clamp01((window.scrollY - pinTop) / pinRange);
      kick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { measureEd(); onScroll(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { measureEd(); onScroll(); });
    }

    if (reduceMotion.matches) {
      style.setProperty("--edP", "1");
    } else {
      measureEd();
      onScroll();
    }
  }

  /* ---- 11 · FOOTER BASE HYDRATION ---- */
  const ftSection = document.querySelector(".ft");

  if (ftSection && typeof heroContent === "object" && heroContent.footer) {
    const copy = heroContent.footer;
    const cols = ftSection.querySelector('[data-slot="ft-cols"]');
    const topBtn = ftSection.querySelector(".ft-top");
    const mail = ftSection.querySelector(".ft-mail");

    setSlot("ft-eyebrow", copy.eyebrow);
    setSlot("ft-head-1", copy.headline && copy.headline[0]);
    setSlot("ft-head-2", copy.headline && copy.headline[1]);
    setSlot("ft-line", copy.line);
    setSlot("ft-mail-label", copy.emailLabel);
    setSlot("ft-mail-address", copy.email);
    setSlot("ft-legal", copy.legal);
    setSlot("ft-note", copy.note);
    setSlot("ft-top", copy.backToTop);

    if (mail) {
      if (copy.email) mail.setAttribute("href", `mailto:${copy.email}`);
      else mail.remove();
    }

    if (cols) {
      const groups = [...(copy.columns || [])];
      if (Array.isArray(copy.social) && copy.social.length) {
        groups.push({ title: "Elsewhere", items: copy.social });
      }
      cols.replaceChildren(...groups.map((g, i) => {
        const box = document.createElement("div");
        box.className = "ft-col";
        box.style.transitionDelay = `${i * 60}ms`;
        const h = document.createElement("p");
        h.className = "ft-col-title";
        h.textContent = g.title;
        const ul = document.createElement("ul");
        (g.items || []).forEach((it) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.textContent = it.label;
          a.href = it.href || "#";
          if (/^https?:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener"; }
          li.append(a);
          ul.append(li);
        });
        box.append(h, ul);
        return box;
      }));
    }

    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      });
    }
  }

  /* ---- 12 · CONTACT STICKY EDITORIAL GALLERY & LIGHTBOX ---- */
  const cgPin = document.getElementById("contactGallerySection");
  const cgTrack = document.getElementById("cgTrack");
  const cgCounter = document.getElementById("cgCounter");

  // 10 real portrait photos of Rubasri in navy-blue suit from assets/contact-gallery/
  const galleryImages = [
    { src: "assets/contact-gallery/gallery-01.png", title: "Editorial Portrait 01" },
    { src: "assets/contact-gallery/gallery-02.png", title: "Editorial Portrait 02" },
    { src: "assets/contact-gallery/gallery-03.png", title: "Editorial Portrait 03" },
    { src: "assets/contact-gallery/gallery-04.png", title: "Editorial Portrait 04" },
    { src: "assets/contact-gallery/gallery-05.png", title: "Editorial Portrait 05" },
    { src: "assets/contact-gallery/gallery-06.png", title: "Editorial Portrait 06" },
    { src: "assets/contact-gallery/gallery-07.png", title: "Editorial Portrait 07" },
    { src: "assets/contact-gallery/gallery-08.png", title: "Editorial Portrait 08" },
    { src: "assets/contact-gallery/gallery-09.png", title: "Editorial Portrait 09" },
    { src: "assets/contact-gallery/gallery-10.png", title: "Editorial Portrait 10" }
  ];

  /* Lightbox Modal Logic */
  const cgModal = document.getElementById("cgLightboxModal");
  const cgBackdrop = document.getElementById("cgLightboxBackdrop");
  const cgClose = document.getElementById("cgLightboxClose");
  const cgImg = document.getElementById("cgLightboxImg");
  const cgTitle = document.getElementById("cgLightboxTitle");
  const cgCount = document.getElementById("cgLightboxCount");

  let activePhotoIndex = 0;

  const openCgLightbox = (index) => {
    if (!cgModal || !galleryImages[index]) return;
    const data = galleryImages[index];
    if (cgImg) cgImg.src = data.src;
    if (cgTitle) cgTitle.textContent = data.title;
    if (cgCount) {
      cgCount.textContent = `${String(index + 1).padStart(2, "0")} / ${String(galleryImages.length).padStart(2, "0")}`;
    }
    cgModal.classList.add("is-open");
    cgModal.setAttribute("aria-hidden", "false");
    docEl.style.overflow = "hidden";
  };

  const closeCgLightbox = () => {
    if (!cgModal) return;
    cgModal.classList.remove("is-open");
    cgModal.setAttribute("aria-hidden", "true");
    docEl.style.overflow = "";
  };

  if (cgClose) cgClose.addEventListener("click", closeCgLightbox);
  if (cgBackdrop) cgBackdrop.addEventListener("click", closeCgLightbox);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cgModal && cgModal.classList.contains("is-open")) {
      closeCgLightbox();
    }
  });

  const cgViewport = document.getElementById("cgViewport");
  const cgLayerMain = document.getElementById("cgLayerMain");
  const cgLayerUnder = document.getElementById("cgLayerUnder");

  if (cgViewport) {
    cgViewport.addEventListener("click", () => openCgLightbox(activePhotoIndex));
  }

  if (cgPin && cgLayerMain && cgLayerUnder) {
    const totalPhotos = galleryImages.length;
    const COLS = 5;
    const ROWS = 6;

    // 30 Organic radial offset vectors for breaking piece transition (5 cols x 6 rows)
    const pieceOffsets = [
      { dx: -24, dy: -20, rot: -3.5 },
      { dx:  -8, dy: -28, rot:  2.2 },
      { dx:  10, dy: -32, rot: -1.8 },
      { dx:  24, dy: -26, rot:  3.8 },
      { dx:  34, dy: -18, rot: -4.2 },

      { dx: -30, dy: -12, rot: -4.0 },
      { dx: -12, dy: -18, rot:  2.5 },
      { dx:   8, dy: -15, rot: -2.0 },
      { dx:  22, dy: -10, rot:  3.0 },
      { dx:  36, dy:  -8, rot: -3.6 },

      { dx: -32, dy:  -2, rot: -3.8 },
      { dx: -14, dy:  -6, rot:  1.8 },
      { dx:  -4, dy:   8, rot: -1.5 },
      { dx:  18, dy:  -4, rot:  2.8 },
      { dx:  32, dy:   6, rot: -4.0 },

      { dx: -28, dy:   8, rot: -2.8 },
      { dx: -10, dy:  14, rot:  3.2 },
      { dx:   6, dy:  10, rot: -2.4 },
      { dx:  20, dy:  12, rot:  3.6 },
      { dx:  30, dy:  16, rot: -3.2 },

      { dx: -26, dy:  20, rot: -4.2 },
      { dx: -12, dy:  24, rot:  2.0 },
      { dx:  12, dy:  22, rot: -3.0 },
      { dx:  24, dy:  26, rot:  4.0 },
      { dx:  35, dy:  22, rot: -2.5 },

      { dx: -22, dy:  32, rot: -3.6 },
      { dx:  -6, dy:  35, rot:  2.6 },
      { dx:  14, dy:  30, rot: -2.2 },
      { dx:  26, dy:  34, rot:  3.5 },
      { dx:  32, dy:  38, rot: -4.0 }
    ];

    cgLayerMain.innerHTML = "";
    const pieces = [];

    // Create 30 piece elements (5x6 grid)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const piece = document.createElement("div");
        piece.className = "cg-piece";
        piece.style.width = `${100 / COLS}%`;
        piece.style.height = `${100 / ROWS}%`;
        piece.style.left = `${(c / COLS) * 100}%`;
        piece.style.top = `${(r / ROWS) * 100}%`;
        piece.style.backgroundSize = `${COLS * 100}% ${ROWS * 100}%`;
        
        const posX = COLS > 1 ? (c / (COLS - 1)) * 100 : 0;
        const posY = ROWS > 1 ? (r / (ROWS - 1)) * 100 : 0;
        piece.style.backgroundPosition = `${posX}% ${posY}%`;
        
        cgLayerMain.appendChild(piece);
        pieces.push(piece);
      }
    }

    let loadedMainIndex = -1;
    let loadedUnderIndex = -1;

    const setPieceImage = (src) => {
      pieces.forEach(p => { p.style.backgroundImage = `url("${src}")`; });
    };

    let cgTargetProgress = 0;
    let cgCurrentProgress = 0;
    let cgRaf = null;

    const clamp01 = (v) => Math.min(1, Math.max(0, v));

    const updateCgGallery = () => {
      const imagePosition = cgCurrentProgress * (totalPhotos - 1);
      const currIndex = Math.min(totalPhotos - 1, Math.floor(imagePosition));
      const nextIndex = Math.min(totalPhotos - 1, currIndex + 1);
      const transitionProgress = imagePosition - currIndex; // 0..1

      activePhotoIndex = currIndex;

      // Counter updates smoothly according to currently visible index
      if (cgCounter) {
        cgCounter.textContent = `${String(currIndex + 1).padStart(2, "0")} / ${String(totalPhotos).padStart(2, "0")}`;
      }

      // Preload / set background images for main layer and underlying layer
      if (loadedMainIndex !== currIndex) {
        setPieceImage(galleryImages[currIndex].src);
        loadedMainIndex = currIndex;
      }
      if (loadedUnderIndex !== nextIndex) {
        cgLayerUnder.style.backgroundImage = `url("${galleryImages[nextIndex].src}")`;
        loadedUnderIndex = nextIndex;
      }

      // Reduced motion fallback: simple fade
      if (reduceMotion.matches) {
        pieces.forEach(p => {
          p.style.transform = "none";
          p.style.opacity = 1 - transitionProgress;
        });
        cgLayerUnder.style.opacity = transitionProgress;
        cgLayerUnder.style.transform = "none";
        return;
      }

      /* =========================================================================
         MULTI-PHASE ANIMATION TIMELINE FOR EACH TRANSITION (t = 0..1)
         -------------------------------------------------------------------------
         0%   – 45% (t <= 0.45) : Current portrait remains 100% stable & intact
         45%  – 55% (t 0.45..0.55): Very subtle crack begins (micro offset)
         55%  – 70% (t 0.55..0.70): Pieces slowly separate
         70%  – 85% (t 0.70..0.85): Old image fragmented, next image appears underneath
         85%  – 100% (t 0.85..1.00): Next image pieces assemble to 100% visibility
         ========================================================================= */
      let breakRatio = 0;
      let pieceOpacity = 1.0;
      let underOpacity = 0.0;
      let underScale = 1.04;

      const t = transitionProgress;

      if (t <= 0.45) {
        // Phase 1: Fully stable & intact photo
        breakRatio = 0;
        pieceOpacity = 1.0;
        underOpacity = 0.0;
        underScale = 1.04;
      } else if (t > 0.45 && t <= 0.55) {
        // Phase 2: Hairline crack begins
        const phase2 = (t - 0.45) / 0.10;
        breakRatio = 0.06 * phase2;
        pieceOpacity = 1.0;
        underOpacity = 0.0;
        underScale = 1.04;
      } else if (t > 0.55 && t <= 0.70) {
        // Phase 3: Pieces slowly separate
        const phase3 = (t - 0.55) / 0.15;
        breakRatio = 0.06 + 0.44 * phase3;
        pieceOpacity = 1.0 - 0.15 * phase3;
        underOpacity = 0.2 * phase3;
        underScale = 1.04 - 0.02 * phase3;
      } else if (t > 0.70 && t <= 0.85) {
        // Phase 4: Image fragmented, next image reveals underneath
        const phase4 = (t - 0.70) / 0.15;
        breakRatio = 0.50 + 0.50 * phase4;
        pieceOpacity = 0.85 * (1.0 - phase4);
        underOpacity = 0.20 + 0.80 * phase4;
        underScale = 1.02 - 0.02 * phase4;
      } else {
        // Phase 5: Next image fully assembled & clear
        breakRatio = 1.0;
        pieceOpacity = 0.0;
        underOpacity = 1.0;
        underScale = 1.0;
      }

      // Animate 30 pieces
      pieces.forEach((piece, i) => {
        const offset = pieceOffsets[i % pieceOffsets.length];
        const tx = offset.dx * breakRatio;
        const ty = offset.dy * breakRatio;
        const rot = offset.rot * breakRatio;
        const scale = 1.0 - 0.06 * breakRatio;

        piece.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        piece.style.opacity = pieceOpacity.toFixed(3);
      });

      // Animate underlying photo reveal layer
      cgLayerUnder.style.opacity = underOpacity.toFixed(3);
      cgLayerUnder.style.transform = `scale(${underScale.toFixed(3)})`;
    };

    const cgStep = () => {
      cgCurrentProgress += (cgTargetProgress - cgCurrentProgress) * 0.35;
      if (Math.abs(cgTargetProgress - cgCurrentProgress) < 0.0002) {
        cgCurrentProgress = cgTargetProgress;
      }
      updateCgGallery();
      if (cgCurrentProgress !== cgTargetProgress) {
        cgRaf = requestAnimationFrame(cgStep);
      } else {
        cgRaf = null;
      }
    };

    const kickCg = () => {
      if (cgRaf === null) cgRaf = requestAnimationFrame(cgStep);
    };

    const onCgScroll = () => {
      const rect = cgPin.getBoundingClientRect();
      const pinHeight = cgPin.offsetHeight;
      const windowH = window.innerHeight;
      const scrollable = Math.max(1, pinHeight - windowH);
      cgTargetProgress = clamp01(-rect.top / scrollable);
      kickCg();
    };

    window.addEventListener("scroll", onCgScroll, { passive: true });
    window.addEventListener("resize", () => {
      onCgScroll();
    });

    onCgScroll();
  }

  if (s2pParam !== null && s2.jump) {
    // two frames so layout and fonts settle before the jump
    requestAnimationFrame(() =>
      requestAnimationFrame(() => s2.jump(Number(s2pParam) || 0))
    );
  }

  if (s3tParam !== null && s2.jumpTr) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => s2.jumpTr(Number(s3tParam) || 0))
    );
  }

  if (wkParam !== null && worksApi) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => worksApi.enter())
    );
  }
})();
