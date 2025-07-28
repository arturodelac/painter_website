import "./styles.css";
import fwArrow from "./img/icons/fw.png";
import backArrow from "./img/icons/back.png";

const scrollers = document.querySelectorAll(".gallery");
const contactoSection = document.getElementById("contacto");
const homeSection = document.getElementById("gallery-inner");
const gallerySection = document.getElementById("full-gallery");

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addAnimation();
  selectedImage();
}

const logo = document.getElementById("logo");
logo.addEventListener("click", () => {
  contactoSection.style.display = "none";
  homeSection.style.display = "flex";
  gallerySection.style.display = "none";
  gallerySection.style.transform = "scale(.01)";
  contactoSection.style.transform = "scale(.01)";

  setTimeout(() => (contactoSection.style.transform = "scale(1)"), 50);
});

const contacto = document.getElementById("nav-link-2");
contacto.addEventListener("click", () => {
  contactoSection.style.display = "flex";
  homeSection.style.display = "none";
  gallerySection.style.display = "none";
  gallerySection.style.transform = "scale(.01)";

  setTimeout(() => (contactoSection.style.transform = "scale(1)"), 50);
});

const galeria = document.getElementById("nav-link-1");

galeria.addEventListener("click", () => {
  gallerySection.style.display = "flex";
  homeSection.style.display = "none";
  contactoSection.style.transform = "scale(.01)";
  contactoSection.style.display = "none";
  setTimeout(() => (gallerySection.style.transform = "scale(1)"), 1);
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

//makes image larger in home screen gallery

function selectedImage() {
  const cuadros = document.querySelectorAll(".cuadro");
  const scrollerInner = document.getElementById("gallery-inner");

  const home = document.getElementById("home-screen");

  home.addEventListener("click",(e)=>{
    if (e.target == home){
    cuadros.forEach((cuadro)=>{
      cuadro.classList.remove("selected");
        scrollerInner.setAttribute("style", "animation-play-state:running;");
    })}
  })


  cuadros.forEach((cuadro) => {
    cuadro.addEventListener("click", () => {
      scrollerInner.setAttribute("style", "animation-play-state:paused;");
      cuadro.classList.add("selected");
      setTimeout(() => {
        cuadro.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "center",
        });
      }, 250);
      setTimeout(() => {
        cuadro.classList.remove("selected");
        scrollerInner.setAttribute("style", "animation-play-state:running;");
      }, 5000);
    });
  });
}

galleryFullImage();

function galleryFullImage() {
  const cuadrosFull = document.querySelectorAll(".cuadro-full");
  cuadrosFull.forEach((cuadro) => {
    cuadro.addEventListener("click", () => {
      const overlay = document
        .getElementById("web-app")
        .appendChild(document.createElement("div"));
      overlay.classList.add("overlay");
      let cuadroDos = cuadro.cloneNode();
      //adds forward and back icon
      const back = document.createElement("img");
      back.src = backArrow;
      const forward = document.createElement("img");
      forward.src = fwArrow;
      back.classList.add("icons");
      forward.classList.add("icons");
      overlay.appendChild(back);
      overlay.appendChild(cuadroDos);
      overlay.appendChild(forward);
      cuadroDos.style.maxHeight = "100%";
      cuadroDos.style.aspectRatio="auto"
      cuadroDos.style.width = "75%";
      forward.addEventListener("click", () => {
        const index = cuadroDos.id;
        cuadroDos.remove();
        cuadroDos = document.getElementById(Number(index) + 1).cloneNode();
        overlay.appendChild(back);
        overlay.appendChild(cuadroDos);
        overlay.appendChild(forward);
        cuadroDos.style.maxHeight = "100%";
        cuadroDos.style.aspectRatio="auto"
        cuadroDos.style.width = "75%";
      });
      back.addEventListener("click", () => {
        const index = cuadroDos.id;
        cuadroDos.remove();
        cuadroDos = document.getElementById(Number(index) - 1).cloneNode();
        overlay.appendChild(back);
        overlay.appendChild(cuadroDos);
        overlay.appendChild(forward);
        cuadroDos.style.maxHeight = "100%";
        cuadroDos.style.aspectRatio="auto"
        cuadroDos.style.width = "75%";
      });


      overlay.addEventListener("click",(e)=>{
    if (e.target == overlay){
        cuadroDos.remove();
            overlay.remove();
            back.remove();
            forward.remove();
    }
  })

      document.addEventListener("keydown", (e) => {
        
        if (e.key == "ArrowLeft") {
          const index = cuadroDos.id;
          if (index > 1) {
            cuadroDos.remove();
            cuadroDos = document.getElementById(Number(index) - 1).cloneNode();
            overlay.appendChild(back);
            overlay.appendChild(cuadroDos);
            overlay.appendChild(forward);
            cuadroDos.style.maxHeight = "100%";
            cuadroDos.style.aspectRatio="auto"
            cuadroDos.style.width = "75%";
          }
        }
        if (e.key == "ArrowRight") {
          const index = cuadroDos.id;
          if (index < 23) {
            cuadroDos.remove();
            cuadroDos = document.getElementById(Number(index) + 1).cloneNode();
            overlay.appendChild(back);
            overlay.appendChild(cuadroDos);
            overlay.appendChild(forward);
            cuadroDos.style.maxHeight = "100%";
            cuadroDos.style.aspectRatio="auto"
            cuadroDos.style.width = "75%";
          }
        }
        if (e.key == "Escape") {
            cuadroDos.remove();
            overlay.remove();
            back.remove();
            forward.remove();
          }



    

      });
    });
  });
}
