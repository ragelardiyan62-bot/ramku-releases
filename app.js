// =============================================================================
// KONFIGURASI RAMKU LANDING PAGE — Ubah nilai di bawah ini sebelum deploy
// =============================================================================
const WA_NUMBER = "628159910427"; // Tampilan: 0815-9910-427
const WA_DISPLAY = "0815-9910-427";
// Tempel URL rilis GitHub Releases (.exe atau /releases/latest) Anda di bawah ini:
const DOWNLOAD_URL = "https://github.com/ragelardiyan62-bot/ramku-releases/releases/download/v1.0.0/RAMku_1.0.0_x64-setup.exe";
const VERSION = "v1.0.0";

const PLANS = {
  basic: {
    name: "RAMku Basic",
    price: "Rp 500.000 (Sekali Bayar)",
    upcoming: false,
  },
  pro: {
    name: "RAMku Pro",
    price: "Segera Hadir (Upcoming · Estimasi Rp 800.000)",
    upcoming: true,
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

  // 3. Demo Video Chapter Controls
  const demoVideo = document.getElementById("demo-video");
  const chapterButtons = Array.from(
    document.querySelectorAll(".chapter-pill[data-seek]")
  );

  function setActiveChapter(seconds) {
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

  if (demoVideo && chapterButtons.length > 0) {
    chapterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const seekTo = Number(btn.getAttribute("data-seek") || 0);
        demoVideo.currentTime = seekTo;
        setActiveChapter(seekTo);
        const playPromise = demoVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {
            // Autoplay fallback handled silently by native controls
          });
        }
      });
    });

    demoVideo.addEventListener("timeupdate", function () {
      setActiveChapter(demoVideo.currentTime);
    });
  }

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

    if (plan.upcoming) {
      return [
        "Halo RAMku, saya tertarik masuk daftar info rilis RAMku Pro:",
        "",
        "- Paket: " + plan.name + " (" + plan.price + ")",
        "- Nama Peron: " + (peronName || "(belum diisi)"),
        "- Machine ID: " + (machineId || "(belum ada)"),
        "",
        "Mohon kabari jika versi Pro sudah rilis (atau info upgrade dari Basic). Terima kasih.",
      ].join("\n");
    }

    const lines = [
      "Halo RAMku, saya ingin pesan lisensi permanen:",
      "",
      "- Paket: " + plan.name + " (" + plan.price + ")",
      "- Nama Peron: " + (peronName || "(belum diisi)"),
      "- Machine ID: " + (machineId || "(menyusul setelah install)"),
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
