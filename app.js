// =============================================================================
// KONFIGURASI RAMKU LANDING PAGE — Ubah nilai di bawah ini sebelum deploy
// =============================================================================
const WA_NUMBER = "628159910427"; // Tampilan: 0815-9910-427
const WA_DISPLAY = "0815-9910-427";
const VERSION = "v1.1.1";
const DOWNLOAD_URL = "https://github.com/ragelardiyan62-bot/ramku-releases/releases/download/v1.1.1/RAMku_1.1.1_x64-setup.exe";
const ANDROID_DOWNLOAD_URL = "https://github.com/ragelardiyan62-bot/ramku-releases/releases/download/v1.1.1/RAMku_Mobile_1.1.1_android.apk";

const PLANS = {
  mobile: {
    name: "RAMku Mobile (Android)",
    price: "Rp 200.000 (Sekali Bayar / 1 HP)",
    deviceHint: "Kode Perangkat / Machine ID",
    upcoming: false,
  },
  basic: {
    name: "RAMku Basic (Windows)",
    price: "Rp 500.000 (Sekali Bayar / 1 PC)",
    deviceHint: "Machine ID",
    upcoming: false,
  },
  pro: {
    name: "RAMku Pro (Windows)",
    price: "Rp 800.000 (Sekali Bayar / 1 PC)",
    deviceHint: "Machine ID",
    upcoming: false,
  },
};

const DEMO_PLATFORMS = {
  desktop: {
    src: "assets/ramku-demo-16x9.mp4",
    poster: "assets/poster.png",
    windowTitle: "RAMku Desktop: Live Timbangan RS-232",
    statusText: "COM3 9600",
    ariaLabel: "Video demo aplikasi RAMku Desktop",
    chapters: [
      { seek: 0, time: "0:00", label: "Live RS-232" },
      { seek: 22, time: "0:22", label: "Potong Hutang" },
      { seek: 29, time: "0:29", label: "Struk 58mm" },
    ],
  },
  mobile: {
    src: "assets/ramku-mobile-16x9.mp4",
    poster: null,
    windowTitle: "RAMku Mobile: Kasir Sawit Android",
    statusText: "Bluetooth 58mm",
    ariaLabel: "Video demo aplikasi RAMku Mobile Android",
    chapters: [
      { seek: 4, time: "0:04", label: "Tab Timbang & Sortir" },
      { seek: 12, time: "0:12", label: "Potong Hutang" },
      { seek: 19, time: "0:19", label: "Struk BT & WA" },
      { seek: 27, time: "0:27", label: "Kas 2 Buku" },
    ],
  },
};

(function initRamkuLanding() {
  "use strict";

  function buildWaUrl(message) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);
  }

  // 1. Hydrate config-driven links & labels
  const defaultWaText =
    "Halo RAMku, saya ingin tanya mengenai aplikasi kasir & timbangan sawit RAMku (" +
    VERSION +
    ").";

  document.querySelectorAll("[data-download-link]").forEach(function (el) {
    el.setAttribute("href", DOWNLOAD_URL);
  });

  document.querySelectorAll("[data-android-download-link]").forEach(function (el) {
    el.setAttribute("href", ANDROID_DOWNLOAD_URL);
  });

  document.querySelectorAll("[data-wa-direct]").forEach(function (el) {
    el.setAttribute("href", buildWaUrl(defaultWaText));
  });

  document.querySelectorAll("[data-version]").forEach(function (el) {
    el.textContent = VERSION;
  });

  document.querySelectorAll("[data-wa-display]").forEach(function (el) {
    el.textContent = WA_DISPLAY;
  });

  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function setMobileMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
    );
    mobileMenu.hidden = !isOpen;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenuOpen(false);
      });
    });
  }

  // 3. Demo Platform Switcher & Video Chapter Controls
  const demoStage = document.getElementById("demo");
  const demoVideo = document.getElementById("demo-video");
  const demoWindowTitle = document.getElementById("demo-window-title");
  const demoStatusText = document.getElementById("demo-window-status-text");
  const demoChaptersContainer = document.getElementById("demo-chapters");
  const platformTabs = Array.from(
    document.querySelectorAll(".platform-tab[data-platform]")
  );

  let currentPlatform = "desktop";
  let chapterButtons = Array.from(
    document.querySelectorAll(".chapter-pill[data-seek]")
  );

  function setActiveChapter(seconds) {
    if (chapterButtons.length === 0) return;
    let activeIdx = 0;
    chapterButtons.forEach(function (btn, idx) {
      const target = Number(btn.getAttribute("data-seek") || 0);
      if (seconds >= target) {
        activeIdx = idx;
      }
    });
    chapterButtons.forEach(function (btn, idx) {
      btn.classList.toggle("is-active", idx === activeIdx);
    });
  }

  function seekAndPlay(seconds) {
    if (!demoVideo) return;
    demoVideo.currentTime = seconds;
    setActiveChapter(seconds);
    const playPromise = demoVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        // Autoplay fallback handled silently by native controls
      });
    }
  }

  function renderChapters(chapters) {
    if (!demoChaptersContainer) return;
    demoChaptersContainer.innerHTML = "";

    const label = document.createElement("span");
    label.className = "chapters-label";
    label.textContent = "Cuplikan cepat:";
    demoChaptersContainer.appendChild(label);

    chapterButtons = chapters.map(function (ch, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "chapter-pill is-active" : "chapter-pill";
      btn.setAttribute("data-seek", String(ch.seek));

      const timeSpan = document.createElement("span");
      timeSpan.className = "mono tabular-nums";
      timeSpan.textContent = ch.time;

      btn.appendChild(timeSpan);
      btn.appendChild(document.createTextNode(" " + ch.label));

      btn.addEventListener("click", function () {
        seekAndPlay(ch.seek);
      });

      demoChaptersContainer.appendChild(btn);
      return btn;
    });
  }

  function switchDemoPlatform(platformKey, shouldUpdateSource) {
    const config = DEMO_PLATFORMS[platformKey] || DEMO_PLATFORMS.desktop;
    const normalizedKey = DEMO_PLATFORMS[platformKey] ? platformKey : "desktop";
    currentPlatform = normalizedKey;

    platformTabs.forEach(function (tab) {
      const isSelected = tab.getAttribute("data-platform") === normalizedKey;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    if (demoWindowTitle) {
      demoWindowTitle.textContent = config.windowTitle;
    }

    if (demoStatusText) {
      demoStatusText.textContent = config.statusText;
    }

    renderChapters(config.chapters);

    if (demoVideo && shouldUpdateSource !== false) {
      demoVideo.pause();
      demoVideo.setAttribute("aria-label", config.ariaLabel);

      if (config.poster) {
        demoVideo.setAttribute("poster", config.poster);
      } else {
        demoVideo.removeAttribute("poster");
      }

      const sourceEl = demoVideo.querySelector("source");
      if (sourceEl) {
        sourceEl.setAttribute("src", config.src);
      } else {
        demoVideo.setAttribute("src", config.src);
      }
      demoVideo.load();
    }
  }

  if (demoVideo && chapterButtons.length > 0) {
    chapterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const seekTo = Number(btn.getAttribute("data-seek") || 0);
        seekAndPlay(seekTo);
      });
    });

    demoVideo.addEventListener("timeupdate", function () {
      setActiveChapter(demoVideo.currentTime);
    });
  }

  platformTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const targetPlatform = tab.getAttribute("data-platform") || "desktop";
      if (targetPlatform !== currentPlatform) {
        switchDemoPlatform(targetPlatform, true);
      }
    });
  });

  // Smart URL Parameter (?produk=mobile) or Hash (#mobile)
  function checkMobileDeepLink(scrollIntoView) {
    const params = new URLSearchParams(window.location.search);
    const produkParam = (params.get("produk") || "").trim().toLowerCase();
    const hashValue = (window.location.hash || "").trim().toLowerCase();

    if (produkParam === "mobile" || hashValue === "#mobile") {
      switchDemoPlatform("mobile", true);
      if (scrollIntoView && hashValue === "#mobile" && demoStage) {
        demoStage.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  checkMobileDeepLink(true);
  window.addEventListener("hashchange", function () {
    checkMobileDeepLink(true);
  });

  // 4. Interactive Order Modal (WhatsApp Transfer Flow)
  const modal = document.getElementById("order-modal");
  const modalCloseBtn = document.getElementById("order-modal-close");
  const inputPeron = document.getElementById("input-peron");
  const inputMachineId = document.getElementById("input-machine-id");
  const waPreviewText = document.getElementById("wa-preview-text");
  const waOrderSubmit = document.getElementById("wa-order-submit");
  const planOptionButtons = Array.from(
    document.querySelectorAll("[data-select-plan]")
  );

  let selectedPlan = "basic";
  let lastTriggerEl = null;

  function buildOrderMessage() {
    const plan = PLANS[selectedPlan] || PLANS.basic;
    const peronName = inputPeron ? inputPeron.value.trim() : "";
    const machineId = inputMachineId ? inputMachineId.value.trim().toUpperCase() : "";

    const lines = [
      "Halo RAMku, saya ingin pesan lisensi permanen:",
      "",
      "- Paket: " + plan.name + " (" + plan.price + ")",
      "- Nama Peron: " + (peronName || "(belum diisi)"),
      "- " + plan.deviceHint + ": " + (machineId || "(menyusul setelah install)"),
      "",
      "Mohon info nomor rekening untuk transfer bank. Terima kasih.",
    ];

    return lines.join("\n");
  }

  function syncOrderPreview() {
    const message = buildOrderMessage();
    if (waPreviewText) {
      waPreviewText.textContent = message;
    }
    if (waOrderSubmit) {
      waOrderSubmit.setAttribute("href", buildWaUrl(message));
    }
  }

  function selectPlan(planKey) {
    selectedPlan = PLANS[planKey] ? planKey : "pro";
    planOptionButtons.forEach(function (btn) {
      const isSelected = btn.getAttribute("data-select-plan") === selectedPlan;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });
    syncOrderPreview();
  }

  function openOrderModal(planKey, triggerEl) {
    if (!modal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    selectPlan(planKey);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (inputPeron) {
      inputPeron.focus();
    }
  }

  function closeOrderModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll("[data-order-plan]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const planKey = trigger.getAttribute("data-order-plan") || "pro";
      openOrderModal(planKey, trigger);
    });
  });

  planOptionButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectPlan(btn.getAttribute("data-select-plan") || "pro");
    });
  });

  if (inputPeron) {
    inputPeron.addEventListener("input", syncOrderPreview);
  }

  if (inputMachineId) {
    inputMachineId.addEventListener("input", syncOrderPreview);
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeOrderModal);
  }

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeOrderModal();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (modal && !modal.hidden) {
        closeOrderModal();
      } else if (navToggle && navToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        navToggle.focus();
      }
    }
  });

  // Initial sync
  syncOrderPreview();
})();
