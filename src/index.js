import "./styles.css";
import fwArrow from "./img/icons/fw.png";
import backArrow from "./img/icons/back.png";
import { fetchPaintings, urlFor } from "./sanity";

const WHATSAPP_NUMBER = "528113872495";
const SITE_URL = "https://lucyarascon.com";
const WHATSAPP_SVG =
  '<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.88 1.64 5.51L2 22l4.64-1.57A10 10 0 0 0 12.03 22C17.56 22 22 17.52 22 12S17.56 2 12.03 2zm5.82 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.95-4.3-5.1-4.5-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.75.82 2.05.97.3.15.5.22.57.35.08.12.08.72-.17 1.4z"/></svg>';

const webApp = document.getElementById("web-app");
const contactoSection = document.getElementById("contacto");
const homeSection = document.getElementById("home-screen");
const gallerySection = document.getElementById("full-gallery");
const galleryInner = document.getElementById("gallery-inner");
const navButtons = document.querySelectorAll("[data-view]");

const VIEWS = {
  home: { el: homeSection, display: "flex", animate: false, hash: "" },
  gallery: { el: gallerySection, display: "grid", animate: true, hash: "#galeria" },
  contact: { el: contactoSection, display: "flex", animate: true, hash: "#contacto" },
};

let currentPaintings = [];
let resetTimer = null;
let scrollTimer = null;
let activeLightboxClose = null;

function buildWhatsAppUrl(title) {
  const message = title
    ? `Hola Luz, me interesa la obra "${title}" que vi en ${SITE_URL}`
    : `Hola Luz, me interesa una obra que vi en ${SITE_URL}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getFullImageUrl(painting) {
  return urlFor(painting.image).width(1400).auto("format").quality(80).url();
}

function createPaintingCaption(painting, { prefix, actionFirst = false }) {
  const caption = document.createElement("figcaption");
  caption.classList.add(prefix === "overlay" ? "overlay-footer" : "cuadro-caption");

  const titleText = (painting.title || "").trim();

  const info = document.createElement("div");
  info.classList.add(`${prefix}-info`);

  if (titleText) {
    const titleEl = document.createElement("div");
    titleEl.classList.add(`${prefix}-title`);
    titleEl.textContent = titleText;
    info.appendChild(titleEl);
  }

  const metaParts = [painting.technique, painting.dimensions, painting.price]
    .map((v) => (v || "").trim())
    .filter(Boolean);

  if (metaParts.length > 0) {
    const metaEl = document.createElement("div");
    metaEl.classList.add(`${prefix}-meta`);
    metaEl.textContent = metaParts.join(" · ");
    info.appendChild(metaEl);
  }

  let actionEl;
  if (painting.sold) {
    actionEl = document.createElement("span");
    actionEl.classList.add(`${prefix}-sold`);
    actionEl.textContent = "Vendido";
  } else {
    actionEl = document.createElement("a");
    actionEl.classList.add(`${prefix}-inquire`);
    actionEl.href = buildWhatsAppUrl(titleText);
    actionEl.target = "_blank";
    actionEl.rel = "noopener noreferrer";
    actionEl.innerHTML = `${WHATSAPP_SVG}<span>Me interesa</span>`;
  }

  if (actionFirst) {
    caption.append(actionEl, info);
  } else {
    caption.append(info, actionEl);
  }

  return caption;
}

function clearCarouselSelection() {
  clearTimeout(resetTimer);
  clearTimeout(scrollTimer);
  resetTimer = null;
  scrollTimer = null;

  galleryInner.querySelectorAll(".cuadro-item.selected").forEach((el) => {
    el.classList.remove("selected");
  });
  galleryInner.classList.remove("is-paused");
}

function viewFromHash(hash) {
  if (hash === "#galeria") return "gallery";
  if (hash === "#contacto") return "contact";
  return "home";
}

function showView(viewName, { updateHash = true } = {}) {
  const targetName = VIEWS[viewName] ? viewName : "home";
  const targetView = VIEWS[targetName];

  if (activeLightboxClose) {
    activeLightboxClose();
  }
  if (targetName !== "home") {
    clearCarouselSelection();
  }

  Object.entries(VIEWS).forEach(([name, view]) => {
    view.el.style.display = name === targetName ? view.display : "none";
  });

  navButtons.forEach((btn) => {
    if (btn.dataset.view === targetName) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (targetView.animate) {
    targetView.el.style.transform = "scale(0.98)";
    // Force reflow so display change and starting scale commit before transitioning
    void targetView.el.offsetWidth;
    targetView.el.style.transform = "scale(1)";
  }

  if (updateHash) {
    const nextUrl = targetView.hash || window.location.pathname + window.location.search;
    if (window.location.hash !== targetView.hash) {
      try {
        window.history.pushState(null, "", nextUrl);
      } catch {
        // Ignore history restrictions on non-HTTP origins (e.g., file://)
      }
    }
  }
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    showView(btn.dataset.view);
  });
});

window.addEventListener("popstate", () => {
  showView(viewFromHash(window.location.hash), { updateHash: false });
});

window.addEventListener("hashchange", () => {
  showView(viewFromHash(window.location.hash), { updateHash: false });
});

function clearStatus(container) {
  container.querySelectorAll(":scope > .status-message").forEach((el) => el.remove());
}

function renderStatus(container, message, { actionLabel, onAction } = {}) {
  clearStatus(container);

  const wrapper = document.createElement("div");
  wrapper.classList.add("status-message");
  wrapper.setAttribute("role", "status");

  const text = document.createElement("p");
  text.textContent = message;
  wrapper.appendChild(text);

  if (actionLabel && typeof onAction === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.classList.add("status-retry");
    btn.textContent = actionLabel;
    btn.addEventListener("click", onAction);
    wrapper.appendChild(btn);
  }

  container.appendChild(wrapper);
}

function setPortfolioStatus(message, actionOptions) {
  clearCarouselSelection();
  homeSection.removeAttribute("data-animated");
  galleryInner.innerHTML = "";
  galleryInner.hidden = true;
  gallerySection.innerHTML = "";

  renderStatus(homeSection, message, actionOptions);
  renderStatus(gallerySection, message, actionOptions);
}

async function initPortfolio() {
  setPortfolioStatus("Cargando obras…");

  try {
    const paintings = await fetchPaintings();
    if (!Array.isArray(paintings)) {
      throw new Error("Unexpected response format from Sanity");
    }
    renderPaintings(paintings);
  } catch (error) {
    console.error("Error loading paintings from Sanity:", error);
    setPortfolioStatus("No se pudieron cargar las obras.", {
      actionLabel: "Reintentar",
      onAction: initPortfolio,
    });
  }
}

function renderPaintings(paintings) {
  clearCarouselSelection();
  clearStatus(homeSection);
  clearStatus(gallerySection);
  homeSection.removeAttribute("data-animated");
  galleryInner.style.animationDuration = "";
  galleryInner.innerHTML = "";
  gallerySection.innerHTML = "";
  currentPaintings = paintings;

  if (paintings.length === 0) {
    setPortfolioStatus("No hay obras disponibles por el momento.");
    return;
  }

  const homePaintings = paintings.filter((p) => p.showOnHome !== false);

  if (homePaintings.length === 0) {
    galleryInner.hidden = true;
    renderStatus(homeSection, "Explora la colección completa en la galería.", {
      actionLabel: "Ver galería",
      onAction: () => showView("gallery"),
    });
  } else {
    galleryInner.hidden = false;
    homePaintings.forEach((painting, index) => {
      const figure = document.createElement("figure");
      figure.classList.add("cuadro-item");

      const img = document.createElement("img");
      img.classList.add("cuadro");
      img.decoding = "async";
      if (index < 3) {
        img.fetchPriority = "high";
      }
      img.src = urlFor(painting.image).height(750).auto("format").quality(78).url();
      img.alt = (painting.title || "").trim();
      figure.appendChild(img);

      figure.appendChild(
        createPaintingCaption(painting, { prefix: "cuadro", actionFirst: true })
      );

      galleryInner.appendChild(figure);
    });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      addAnimation();
    }
  }

  paintings.forEach((painting, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.classList.add("cuadro-full-btn");
    btn.dataset.index = String(index);
    const labelTitle = (painting.title || "").trim();
    btn.setAttribute(
      "aria-label",
      labelTitle ? `Ver obra: ${labelTitle}` : `Ver obra ${index + 1}`
    );

    const img = document.createElement("img");
    img.classList.add("cuadro-full");
    img.width = 600;
    img.height = 600;
    img.loading = "lazy";
    img.decoding = "async";
    img.src = urlFor(painting.image)
      .width(600)
      .height(600)
      .fit("crop")
      .auto("format")
      .quality(76)
      .url();
    img.alt = labelTitle;

    btn.appendChild(img);
    gallerySection.appendChild(btn);
  });
}

function addAnimation() {
  homeSection.setAttribute("data-animated", "true");

  const scrollerContent = Array.from(galleryInner.children);
  const secondsPerPainting = 5.2;
  const duration = Math.max(20, Math.round(scrollerContent.length * secondsPerPainting));
  galleryInner.style.animationDuration = `${duration}s`;

  scrollerContent.forEach((item) => {
    const duplicatedItem = item.cloneNode(true);
    duplicatedItem.setAttribute("aria-hidden", "true");
    duplicatedItem.querySelectorAll("a, button").forEach((el) => {
      el.tabIndex = -1;
    });
    galleryInner.appendChild(duplicatedItem);
  });
}

homeSection.addEventListener("click", (e) => {
  const clickedImg = e.target.closest(".cuadro");
  if (!clickedImg) {
    if (e.target === homeSection || e.target === galleryInner) {
      clearCarouselSelection();
    }
    return;
  }

  const item = clickedImg.closest(".cuadro-item");
  if (!item) return;

  clearCarouselSelection();
  galleryInner.classList.add("is-paused");
  item.classList.add("selected");

  scrollTimer = setTimeout(() => {
    item.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "center",
    });
  }, 250);

  resetTimer = setTimeout(() => {
    clearCarouselSelection();
  }, 8000);
});

gallerySection.addEventListener("click", (e) => {
  const btn = e.target.closest(".cuadro-full-btn");
  if (!btn) return;
  const index = Number(btn.dataset.index);
  if (Number.isInteger(index) && index >= 0 && index < currentPaintings.length) {
    openLightbox(currentPaintings, index, btn);
  }
});

function openLightbox(paintings, startIndex, triggerEl) {
  if (activeLightboxClose || paintings.length === 0) return;

  const totalImages = paintings.length;
  const wrapIndex = (idx) => ((idx % totalImages) + totalImages) % totalImages;
  let currentIndex = wrapIndex(startIndex);

  const overlay = document.createElement("div");
  overlay.classList.add("overlay");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Vista ampliada de la obra");

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.classList.add("overlay-close");
  closeBtn.setAttribute("aria-label", "Cerrar");
  closeBtn.innerHTML = "&times;";

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.classList.add("overlay-nav");
  backBtn.setAttribute("aria-label", "Obra anterior");
  const backImg = document.createElement("img");
  backImg.src = backArrow;
  backImg.alt = "";
  backImg.setAttribute("aria-hidden", "true");
  backImg.classList.add("icons");
  backBtn.appendChild(backImg);

  const forwardBtn = document.createElement("button");
  forwardBtn.type = "button";
  forwardBtn.classList.add("overlay-nav");
  forwardBtn.setAttribute("aria-label", "Siguiente obra");
  const forwardImg = document.createElement("img");
  forwardImg.src = fwArrow;
  forwardImg.alt = "";
  forwardImg.setAttribute("aria-hidden", "true");
  forwardImg.classList.add("icons");
  forwardBtn.appendChild(forwardImg);

  if (totalImages <= 1) {
    backBtn.hidden = true;
    forwardBtn.hidden = true;
  }

  const stage = document.createElement("div");
  stage.classList.add("overlay-stage");

  function createSlide(painting) {
    const content = document.createElement("figure");
    content.classList.add("overlay-content");

    const displayImg = document.createElement("img");
    displayImg.classList.add("overlay-img");
    displayImg.decoding = "async";
    displayImg.src = getFullImageUrl(painting);
    displayImg.alt = (painting.title || "").trim();

    content.appendChild(displayImg);
    content.appendChild(
      createPaintingCaption(painting, { prefix: "overlay", actionFirst: false })
    );
    return content;
  }

  let currentSlide = createSlide(paintings[currentIndex]);
  stage.appendChild(currentSlide);

  overlay.append(closeBtn, backBtn, stage, forwardBtn);
  webApp.appendChild(overlay);

  const preloaded = new Set([getFullImageUrl(paintings[currentIndex])]);

  function preloadIndex(idx) {
    if (totalImages <= 1) return;
    const painting = paintings[wrapIndex(idx)];
    const src = painting && getFullImageUrl(painting);
    if (src && !preloaded.has(src)) {
      preloaded.add(src);
      const loader = new Image();
      loader.src = src;
    }
  }

  function preloadNeighbors(idx) {
    preloadIndex(idx + 1);
    preloadIndex(idx - 1);
    preloadIndex(idx + 2);
  }

  function showImage(newIndex, direction) {
    if (totalImages <= 1) return;
    currentIndex = wrapIndex(newIndex);
    const painting = paintings[currentIndex];
    if (!painting) return;

    const outgoing = currentSlide;
    const incoming = createSlide(painting);
    const enterClass = direction >= 0 ? "slide-enter-right" : "slide-enter-left";
    const exitClass = direction >= 0 ? "slide-exit-left" : "slide-exit-right";

    incoming.classList.add(enterClass);
    stage.appendChild(incoming);

    // Force reflow so the browser registers the starting position before animating
    void incoming.offsetWidth;

    incoming.classList.remove(enterClass);
    outgoing.classList.add(exitClass);
    currentSlide = incoming;

    setTimeout(() => {
      outgoing.remove();
    }, 320);

    preloadNeighbors(currentIndex);
  }

  preloadNeighbors(currentIndex);

  function getFocusableElements() {
    return Array.from(
      overlay.querySelectorAll(
        'button:not([hidden]):not([disabled]), a[href]:not([hidden])'
      )
    );
  }

  function closeOverlay() {
    document.removeEventListener("keydown", handleKeydown);
    overlay.remove();
    activeLightboxClose = null;
    if (triggerEl && triggerEl.isConnected) {
      triggerEl.focus();
    }
  }

  function handleKeydown(e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      showImage(currentIndex - 1, -1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      showImage(currentIndex + 1, 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeOverlay();
    } else if (e.key === "Tab") {
      const focusables = getFocusableElements();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  activeLightboxClose = closeOverlay;

  closeBtn.addEventListener("click", closeOverlay);
  backBtn.addEventListener("click", () => showImage(currentIndex - 1, -1));
  forwardBtn.addEventListener("click", () => showImage(currentIndex + 1, 1));
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay || e.target === stage) closeOverlay();
  });
  document.addEventListener("keydown", handleKeydown);

  closeBtn.focus();
}

showView(viewFromHash(window.location.hash), { updateHash: false });
initPortfolio();
