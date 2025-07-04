import "./styles.css";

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
  cuadros.forEach((cuadro) => {
    cuadro.addEventListener("click", () => {
      scrollerInner.setAttribute("style", "animation-play-state:paused;");
      cuadro.classList.add("selected");
      setTimeout(() =>{cuadro.scrollIntoView({
        

        behavior: "smooth",
        inline: "center",
        block: "center"
       
      });},250)
      setTimeout(() => {
        cuadro.classList.remove("selected");
        scrollerInner.setAttribute("style", "animation-play-state:running;");
      }, 5000);
    });
  });
}

function galleryFullImage(){
  const cuadrosFull = document.querySelectorAll(".cuadro-full")
  cuadrosFull.forEach(cuadro=>{
    cuadro.addEventListener("click",()=>{

                const overlay = document.getElementById("web-app").appendChild("div")

    })


  })
}
