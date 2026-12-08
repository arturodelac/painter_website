import "./styles.css";
import fwArrow from "./img/icons/fw.png";
import backArrow from "./img/icons/back.png";

const scrollers = document.querySelectorAll(".gallery");
const contactoSection = document.getElementById("contacto");
const homeSection = document.getElementById("home-screen");
const gallerySection = document.getElementById("full-gallery");

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addAnimation();
}
selectedImage();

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

function addAnimation() {
  scrollers.forEach((scroller) => {
    scroller.setAttribute("data-animated", true);

    const scrollerInner = document.getElementById("gallery-inner");
    const scrollerContent = Array.from(scrollerInner.children);

    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true);
      duplicatedItem.setAttribute("aria-hidden", true);
      scrollerInner.appendChild(duplicatedItem);
    });
  });
}

function selectedImage() {
  const cuadros = document.querySelectorAll(".cuadro");
  const scrollerInner = document.getElementById("gallery-inner");
  let resetTimer;

  homeSection.addEventListener("click", (e) => {
    if (e.target === homeSection) {
      clearTimeout(resetTimer);
      cuadros.forEach((cuadro) => cuadro.classList.remove("selected"));
      scrollerInner.style.animationPlayState = "running";
    }
  });

  cuadros.forEach((cuadro) => {
    cuadro.addEventListener("click", () => {
      clearTimeout(resetTimer);
      cuadros.forEach((c) => c.classList.remove("selected"));

      scrollerInner.style.animationPlayState = "paused";
      cuadro.classList.add("selected");

      setTimeout(() => {
        cuadro.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "center",
        });
      }, 250);

      resetTimer = setTimeout(() => {
        cuadro.classList.remove("selected");
        scrollerInner.style.animationPlayState = "running";
      }, 5000);
    });
  });
}

galleryFullImage();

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

      const displayImg = document.createElement("img");
      displayImg.classList.add("overlay-img");
      displayImg.src = cuadro.src;

      overlay.append(back, displayImg, forward);
      document.getElementById("web-app").appendChild(overlay);

      function showImage(newIndex) {
        if (newIndex < 1) newIndex = totalImages;
        if (newIndex > totalImages) newIndex = 1;
        currentIndex = newIndex;
        const target = document.getElementById(String(currentIndex));
        if (target) {
          displayImg.src = target.src;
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