const html = document.documentElement;

const canvas = document.getElementById("hero-canvas");
const context = canvas.getContext("2d");

const frameCount = 198;

const currentFrame = (index) =>
  `./frames/${index.toString().padStart(4, "0")}.webp`;

const images = [];

let currentFrameIndex = 0;
let lastFrame = -1;

const container = document.querySelector(".h-\\[300vh\\]");
const overlayText = document.getElementById("hero-overlay-text");

// ---------- PRELOAD IMAGES ----------

function preloadImages() {
  let loaded = 0;

  for (let i = 0; i < frameCount; i++) {
    const image = new Image();

    image.decoding = "async";
    image.loading = "eager";

    image.src = currentFrame(i);

    image.onload = () => {
      loaded++;

      // Draw first frame immediately
      if (i === 0) {
        render(images[0]);
      }

      // Optional loading progress
      // console.log(`${loaded}/${frameCount}`);
    };

    images.push(image);
  }
}

// ---------- CANVAS ----------

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  render(images[currentFrameIndex]);
}

window.addEventListener("resize", resizeCanvas);

// ---------- RENDER ----------

function render(image) {
  if (!image) return;
  if (!image.complete) return;

  const scale = Math.max(
    canvas.width / image.width,
    canvas.height / image.height
  );

  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;

  const x = (canvas.width - drawWidth) / 2;
  const y = (canvas.height - drawHeight) / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);

  context.drawImage(
    image,
    x,
    y,
    drawWidth,
    drawHeight
  );
}

// ---------- UPDATE FRAME ----------

function updateFrame(frameIndex) {
  if (frameIndex === lastFrame) return;

  lastFrame = frameIndex;
  currentFrameIndex = frameIndex;

  requestAnimationFrame(() => {
    render(images[frameIndex]);
  });
}

// ---------- SCROLL ----------

function onScroll() {
  const scrollTop = html.scrollTop;

  const maxScrollTop = container
    ? container.offsetHeight - window.innerHeight
    : window.innerHeight * 2;

  let scrollFraction = scrollTop / maxScrollTop;

  scrollFraction = Math.max(0, Math.min(scrollFraction, 1));

  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * (frameCount - 1))
  );

  updateFrame(frameIndex);

  // ---------- HERO TEXT ----------

  if (overlayText) {
    const opacity = Math.max(0, 1 - scrollFraction / 0.3);

    const translateY = Math.max(
      -40,
      (scrollFraction / 0.3) * -40
    );

    overlayText.style.opacity = opacity;

    overlayText.style.transform = `translateY(${translateY}px)`;
  }
}

window.addEventListener("scroll", onScroll, {
  passive: true,
});

// ---------- START ----------

preloadImages();

resizeCanvas();