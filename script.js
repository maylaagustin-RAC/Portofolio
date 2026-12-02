"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const primaryMenu = document.querySelector("#primary-menu");
const navigationLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const copyStatus = document.querySelector(".copy-status");

function setMenuOpen(isOpen) {
  if (!menuToggle || !primaryMenu) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  primaryMenu.classList.toggle("is-open", isOpen);
}

if (menuToggle && primaryMenu) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) setMenuOpen(false);
  });
}

document.querySelectorAll("[data-image-frame] img").forEach((image) => {
  const frame = image.closest("[data-image-frame]");
  if (!frame) return;

  image.addEventListener("load", () => frame.classList.remove("is-missing"));
  image.addEventListener("error", () => frame.classList.add("is-missing"));

  if (image.complete) {
    frame.classList.toggle("is-missing", image.naturalWidth === 0);
  }
});

function setActiveNavigation(sectionId) {
  navigationLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window) {
  const visibleSections = new Map();
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSections.set(entry.target.id, entry.intersectionRatio);
        } else {
          visibleSections.delete(entry.target.id);
        }
      });

      const mostVisible = Array.from(visibleSections.entries()).sort((a, b) => b[1] - a[1])[0];
      if (mostVisible) setActiveNavigation(mostVisible[0]);
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.15, 0.35, 0.6] }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

function fallbackCopy(text) {
  const temporaryField = document.createElement("textarea");
  temporaryField.value = text;
  temporaryField.setAttribute("readonly", "");
  temporaryField.style.position = "fixed";
  temporaryField.style.opacity = "0";
  document.body.append(temporaryField);
  temporaryField.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    temporaryField.remove();
  }

  return copied;
}

async function copyDiscordUsername(username) {
  let copied = false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(username);
      copied = true;
    } catch {
      copied = fallbackCopy(username);
    }
  } else {
    copied = fallbackCopy(username);
  }

  if (copyStatus) {
    copyStatus.textContent = copied
      ? `Username Discord ${username} berhasil disalin.`
      : `Username Discord: ${username}. Gagal menyalin otomatis; silakan salin teks ini.`;
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", () => {
    const username = button.getAttribute("data-copy");
    if (username) void copyDiscordUsername(username);
  });
});
