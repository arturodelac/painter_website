import "./styles.css";
import fwArrow from "./img/icons/fw.png";
import backArrow from "./img/icons/back.png";
import { fetchPaintings, urlFor } from "./sanity";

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
    img.src = urlFor(painting.image).height(900).auto("format").quality(85).url();
    img.alt = painting.title || "";
    figure.appendChild(img);

    if (painting.title && painting.title.trim()) {
      const caption = document.createElement("figcaption");
      caption.classList.add("cuadro-title");
      caption.textContent = painting.title.trim();
      figure.appendChild(caption);
    }

    galleryInner.appendChild(figure);
  });

  paintings.forEach((painting, index) => {
    const img = document.createElement("img");
    img.classList.add("cuadro-full");
    img.id = String(index + 1);
    img.loading = "lazy";
    img.src = urlFor(painting.image)
      .width(800)
      .height(800)
      .fit("crop")
      .auto("format")
      .quality(82)
      .url();
    img.dataset.fullSrc = urlFor(painting.image)
      .width(2000)
      .auto("format")
      .quality(90)
      .url();
    img.alt = painting.title || "";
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
      }, 5000);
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

      const back = document.createElement("img");
      back.src = backArrow;
      back.classList.add("icons");

      const forward = document.createElement("img");
      forward.src = fwArrow;
      forward.classList.add("icons");

      const content = document.createElement("figure");
      content.classList.add("overlay-content");

      const displayImg = document.createElement("img");
      displayImg.classList.add("overlay-img");
      displayImg.src = cuadro.dataset.fullSrc || cuadro.src;
      displayImg.alt = cuadro.alt;

      const caption = document.createElement("figcaption");
      caption.classList.add("overlay-title");
      caption.textContent = cuadro.alt || "";
      caption.style.display = cuadro.alt ? "block" : "none";

      content.append(displayImg, caption);
      overlay.append(back, content, forward);
      document.getElementById("web-app").appendChild(overlay);

      function showImage(newIndex) {
        if (newIndex < 1) newIndex = totalImages;
        if (newIndex > totalImages) newIndex = 1;
        currentIndex = newIndex;
        const target = document.getElementById(String(currentIndex));
        if (target) {
          displayImg.src = target.dataset.fullSrc || target.src;
          displayImg.alt = target.alt;
          caption.textContent = target.alt || "";
          caption.style.display = target.alt ? "block" : "none";
        }
      }

      function closeOverlay() {
        document.removeEventListener("keydown", handleKeydown);
        overlay.remove();
      }

      function handleKeydown(e) {
        if (e.key === "ArrowLeft") showImage(currentIndex - 1);
        if (e.key === "ArrowRight") showImage(currentIndex + 1);
        if (e.key === "Escape") closeOverlay();
      }

      back.addEventListener("click", () => showImage(currentIndex - 1));
      forward.addEventListener("click", () => showImage(currentIndex + 1));
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeOverlay();
      });
      document.addEventListener("keydown", handleKeydown);
    });
  });
}

initPortfolio();
