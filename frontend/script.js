const html = document.documentElement;
const canvas = document.getElementById("hero-canvas");
const context = canvas.getContext("2d");

const frameCount = 198;
const currentFrame = index => (
  `./frames/${index.toString().padStart(4, '0')}.webp`
)

const preloadImages = () => {
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
  }
};

const img = new Image();
img.src = currentFrame(0);

// Set canvas dimensions and draw the image to cover the canvas
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  render();
}

window.addEventListener('resize', resizeCanvas);

function render() {
  if (!img.complete) return;

  // Scale to cover the entire canvas (like object-fit: cover)
  const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
  const drawWidth = img.width * scale;
  const drawHeight = img.height * scale;

  const x = (canvas.width - drawWidth) / 2;
  const y = (canvas.height - drawHeight) / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(img, x, y, drawWidth, drawHeight);
}

img.onload = function () {
  resizeCanvas();
}

const updateImage = index => {
  img.src = currentFrame(index);
  render();
}

window.addEventListener('scroll', () => {
  const scrollTop = html.scrollTop;
  // Calculate based on the container's height (approx 300vh) rather than full page
  const container = document.querySelector('.h-\\[300vh\\]');
  const maxScrollTop = container ? (container.offsetHeight - window.innerHeight) : (window.innerHeight * 2);

  // Clamp fraction between 0 and 1
  let scrollFraction = scrollTop / maxScrollTop;
  if (scrollFraction > 1) scrollFraction = 1;
  if (scrollFraction < 0) scrollFraction = 0;

  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );

  requestAnimationFrame(() => updateImage(frameIndex))

  // Fade out hero text over the first 30% of scroll
  const overlayText = document.getElementById('hero-overlay-text');
  if (overlayText) {
    let opacity = 1 - (scrollFraction / 0.3);
    if (opacity < 0) opacity = 0;
    if (opacity > 1) opacity = 1;
    
    // Parallax effect: moves up by 40px max
    let translateY = (scrollFraction / 0.3) * -40;
    if (translateY < -40) translateY = -40;

    overlayText.style.opacity = opacity.toString();
    overlayText.style.transform = `translateY(${translateY}px)`;
  }
});

preloadImages();
