import "./styles.css";
import fwArrow from "./img/icons/fw.png";
import backArrow from "./img/icons/back.png";
import { fetchPaintings, urlFor } from "./sanity";

const WHATSAPP_NUMBER = "528113872495";
const SITE_URL = "https://lucyarascon.com";
const WHATSAPP_SVG =
  '<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.88 1.64 5.51L2 22l4.64-1.57A10 10 0 0 0 12.03 22C17.56 22 22 17.52 22 12S17.56 2 12.03 2zm5.82 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.95-4.3-5.1-4.5-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.75.82 2.05.97.3.15.5.22.57.35.08.12.08.72-.17 1.4z"/></svg>';

function buildWhatsAppUrl(title) {
  const message = title
    ? `Hola Luz, me interesa la obra "${title}" que vi en ${SITE_URL}`
    : `Hola Luz, me interesa una obra que vi en ${SITE_URL}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const scrollers = document.querySelectorAll(".gallery");
const contactoSection = document.getElementById("contacto");
const homeSection = document.getElementById("home-screen");
const gallerySection = document.getElementById("full-gallery");
const galleryInner = document.getElementById("gallery-inner");

const logo = document.getElementById("logo");
logo.addEventListener("click", () => {
  contactoSection.style.display = "none";
  gallerySection.style.display = "none";
  homeSection.style.display = "flex";
});

const contacto = document.getElementById("nav-link-2");
contacto.addEventListener("click", () => {
  homeSection.style.display = "none";
  gallerySection.style.display = "none";
  contactoSection.style.display = "flex";
  contactoSection.style.transform = "scale(0.98)";
  requestAnimationFrame(() => {
    contactoSection.style.transform = "scale(1)";
  });
});

const galeria = document.getElementById("nav-link-1");
galeria.addEventListener("click", () => {
  homeSection.style.display = "none";
  contactoSection.style.display = "none";
  gallerySection.style.display = "grid";
  gallerySection.style.transform = "scale(0.98)";
  requestAnimationFrame(() => {
    gallerySection.style.transform = "scale(1)";
  });
});

async function initPortfolio() {
  try {
    const paintings = await fetchPaintings();
    renderPaintings(paintings);
  } catch (error) {
    console.error("Error loading paintings from Sanity:", error);
  }
}

function renderPaintings(paintings) {
  galleryInner.innerHTML = "";
  gallerySection.innerHTML = "";

  const homePaintings = paintings.filter((p) => p.showOnHome !== false);

  homePaintings.forEach((painting) => {
    const figure = document.createElement("figure");
    figure.classList.add("cuadro-item");

    const img = document.createElement("img");
    img.classList.add("cuadro");
    img.src = urlFor(painting.image).height(750).auto("format").quality(78).url();
    img.alt = painting.title || "";
    figure.appendChild(img);

    const caption = document.createElement("figcaption");
    caption.classList.add("cuadro-caption");

    const titleText = (painting.title || "").trim();

    if (painting.sold) {
      const soldBadge = document.createElement("span");
      soldBadge.classList.add("cuadro-sold");
      soldBadge.textContent = "Vendido";
      caption.appendChild(soldBadge);
    } else {
      const inquireBtn = document.createElement("a");
      inquireBtn.classList.add("cuadro-inquire");
      inquireBtn.href = buildWhatsAppUrl(titleText);
      inquireBtn.target = "_blank";
      inquireBtn.rel = "noopener noreferrer";
      inquireBtn.innerHTML = `${WHATSAPP_SVG}<span>Me interesa</span>`;
      caption.appendChild(inquireBtn);
    }

    const info = document.createElement("div");
    info.classList.add("cuadro-info");

    if (titleText) {
      const titleEl = document.createElement("div");
      titleEl.classList.add("cuadro-title");
      titleEl.textContent = titleText;
      info.appendChild(titleEl);
    }

    const metaParts = [painting.technique, painting.dimensions, painting.price]
      .map((v) => (v || "").trim())
      .filter(Boolean);

    if (metaParts.length > 0) {
      const metaEl = document.createElement("div");
      metaEl.classList.add("cuadro-meta");
      metaEl.textContent = metaParts.join(" · ");
      info.appendChild(metaEl);
    }

    caption.appendChild(info);
    figure.appendChild(caption);

    galleryInner.appendChild(figure);
  });

  paintings.forEach((painting, index) => {
    const img = document.createElement("img");
    img.classList.add("cuadro-full");
    img.id = String(index + 1);
    img.loading = "lazy";
    img.src = urlFor(painting.image)
      .width(600)
      .height(600)
      .fit("crop")
      .auto("format")
      .quality(76)
      .url();
    img.dataset.fullSrc = urlFor(painting.image)
      .width(1400)
      .auto("format")
      .quality(80)
      .url();
    img.alt = painting.title || "";
    img.dataset.title = painting.title || "";
    img.dataset.technique = painting.technique || "";
    img.dataset.dimensions = painting.dimensions || "";
    img.dataset.price = painting.price || "";
    img.dataset.sold = painting.sold ? "true" : "false";
    gallerySection.appendChild(img);
  });

  if (
    homePaintings.length > 0 &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    addAnimation();
  }
  selectedImage();
  galleryFullImage();
}

function addAnimation() {
  scrollers.forEach((scroller) => {
    scroller.setAttribute("data-animated", true);

    const scrollerContent = Array.from(galleryInner.children);
    const secondsPerPainting = 5.2;
    const duration = Math.max(20, Math.round(scrollerContent.length * secondsPerPainting));
    galleryInner.style.animationDuration = `${duration}s`;

    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true);
      duplicatedItem.setAttribute("aria-hidden", true);
      galleryInner.appendChild(duplicatedItem);
    });
  });
}

function selectedImage() {
  const items = document.querySelectorAll(".cuadro-item");
  let resetTimer;

  homeSection.addEventListener("click", (e) => {
    if (e.target === homeSection || e.target === galleryInner) {
      clearTimeout(resetTimer);
      items.forEach((item) => item.classList.remove("selected"));
      galleryInner.style.animationPlayState = "running";
    }
  });

  items.forEach((item) => {
    const img = item.querySelector(".cuadro");
    img.addEventListener("click", () => {
      clearTimeout(resetTimer);
      items.forEach((other) => other.classList.remove("selected"));

      galleryInner.style.animationPlayState = "paused";
      item.classList.add("selected");

      setTimeout(() => {
        item.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "center",
        });
      }, 250);

      resetTimer = setTimeout(() => {
        item.classList.remove("selected");
        galleryInner.style.animationPlayState = "running";
      }, 8000);
    });
  });
}

function galleryFullImage() {
  const cuadrosFull = document.querySelectorAll(".cuadro-full");
  const totalImages = cuadrosFull.length;

  cuadrosFull.forEach((cuadro) => {
    cuadro.addEventListener("click", () => {
      let currentIndex = Number(cuadro.id);

      const overlay = document.createElement("div");
      overlay.classList.add("overlay");

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.classList.add("overlay-close");
      closeBtn.setAttribute("aria-label", "Cerrar");
      closeBtn.innerHTML = "&times;";

      const back = document.createElement("img");
      back.src = backArrow;
      back.classList.add("icons");

      const forward = document.createElement("img");
      forward.src = fwArrow;
      forward.classList.add("icons");

      const stage = document.createElement("div");
      stage.classList.add("overlay-stage");

      function createSlide(target) {
        const content = document.createElement("figure");
        content.classList.add("overlay-content");

        const displayImg = document.createElement("img");
        displayImg.classList.add("overlay-img");
        displayImg.src = target.dataset.fullSrc || target.src;
        displayImg.alt = target.alt;

        content.appendChild(displayImg);

        const footer = document.createElement("figcaption");
        footer.classList.add("overlay-footer");

        const info = document.createElement("div");
        info.classList.add("overlay-info");

        const titleText = (target.dataset.title || target.alt || "").trim();
        if (titleText) {
          const titleEl = document.createElement("div");
          titleEl.classList.add("overlay-title");
          titleEl.textContent = titleText;
          info.appendChild(titleEl);
        }

        const metaParts = [
          target.dataset.technique,
          target.dataset.dimensions,
          target.dataset.price,
        ]
          .map((v) => (v || "").trim())
          .filter(Boolean);

        if (metaParts.length > 0) {
          const metaEl = document.createElement("div");
          metaEl.classList.add("overlay-meta");
          metaEl.textContent = metaParts.join(" · ");
          info.appendChild(metaEl);
        }

        footer.appendChild(info);

        if (target.dataset.sold === "true") {
          const soldBadge = document.createElement("span");
          soldBadge.classList.add("overlay-sold");
          soldBadge.textContent = "Vendido";
          footer.appendChild(soldBadge);
        } else {
          const inquireBtn = document.createElement("a");
          inquireBtn.classList.add("overlay-inquire");
          inquireBtn.href = buildWhatsAppUrl(titleText);
          inquireBtn.target = "_blank";
          inquireBtn.rel = "noopener noreferrer";
          inquireBtn.innerHTML = `${WHATSAPP_SVG}<span>Me interesa</span>`;
          footer.appendChild(inquireBtn);
        }

        content.appendChild(footer);
        return content;
      }

      let currentSlide = createSlide(cuadro);
      stage.appendChild(currentSlide);

      overlay.append(closeBtn, back, stage, forward);
      document.getElementById("web-app").appendChild(overlay);

      const preloaded = new Set();
      function preloadIndex(idx) {
        let wrapped = idx;
        if (wrapped < 1) wrapped = totalImages;
        if (wrapped > totalImages) wrapped = 1;
        const target = document.getElementById(String(wrapped));
        const src = target && (target.dataset.fullSrc || target.src);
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
        if (newIndex < 1) newIndex = totalImages;
        if (newIndex > totalImages) newIndex = 1;
        currentIndex = newIndex;
        const target = document.getElementById(String(currentIndex));
        if (!target) return;

        const outgoing = currentSlide;
        const incoming = createSlide(target);
        const enterClass =
          direction >= 0 ? "slide-enter-right" : "slide-enter-left";
        const exitClass =
          direction >= 0 ? "slide-exit-left" : "slide-exit-right";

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

      function closeOverlay() {
        document.removeEventListener("keydown", handleKeydown);
        overlay.remove();
      }

      function handleKeydown(e) {
        if (e.key === "ArrowLeft") showImage(currentIndex - 1, -1);
        if (e.key === "ArrowRight") showImage(currentIndex + 1, 1);
        if (e.key === "Escape") closeOverlay();
      }

      closeBtn.addEventListener("click", closeOverlay);
      back.addEventListener("click", () => showImage(currentIndex - 1, -1));
      forward.addEventListener("click", () => showImage(currentIndex + 1, 1));
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target === stage) closeOverlay();
      });
      document.addEventListener("keydown", handleKeydown);
    });
  });
}

initPortfolio();
