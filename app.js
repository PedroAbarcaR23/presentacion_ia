const slides = [...document.querySelectorAll(".slide")];
const progress = document.querySelector("#progress");
const slideIndex = document.querySelector("#slideIndex");
let activeSlide = 0;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function setActiveSlide(index, shouldScroll = false) {
  activeSlide = clamp(index, 0, slides.length - 1);
  slideIndex.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")} - ${slides[activeSlide].dataset.title}`;
  if (shouldScroll) slides[activeSlide].scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${scrollable <= 0 ? 0 : (scrollY / scrollable) * 100}%`;
  const middle = scrollY + innerHeight * 0.5;
  let current = 0;
  slides.forEach((slide, index) => {
    if (slide.offsetTop <= middle) current = index;
  });
  setActiveSlide(current);
}

document.querySelector("#prevBtn").addEventListener("click", () => setActiveSlide(activeSlide - 1, true));
document.querySelector("#nextBtn").addEventListener("click", () => setActiveSlide(activeSlide + 1, true));
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "PageDown") setActiveSlide(activeSlide + 1, true);
  if (event.key === "ArrowLeft" || event.key === "PageUp") setActiveSlide(activeSlide - 1, true);
});
document.querySelectorAll("[data-jump]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(button.dataset.jump)?.scrollIntoView({ behavior: "smooth" }));
});
addEventListener("scroll", updateProgress, { passive: true });

const heroCanvas = document.querySelector("#heroCanvas");
const heroCtx = heroCanvas.getContext("2d");
const particles = Array.from({ length: 84 }, (_, index) => ({
  x: Math.random(),
  y: Math.random(),
  vx: (Math.random() - 0.5) * 0.0006,
  vy: (Math.random() - 0.5) * 0.0006,
  r: index % 5 === 0 ? 3 : 2,
}));

function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * devicePixelRatio));
  canvas.height = Math.max(1, Math.floor(rect.height * devicePixelRatio));
}

function drawHero() {
  const w = heroCanvas.width;
  const h = heroCanvas.height;
  heroCtx.clearRect(0, 0, w, h);
  const gradient = heroCtx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#f7f8f4");
  gradient.addColorStop(0.55, "#edf4f0");
  gradient.addColorStop(1, "#fff1e8");
  heroCtx.fillStyle = gradient;
  heroCtx.fillRect(0, 0, w, h);

  particles.forEach((point) => {
    point.x += point.vx;
    point.y += point.vy;
    if (point.x < 0 || point.x > 1) point.vx *= -1;
    if (point.y < 0 || point.y > 1) point.vy *= -1;
  });

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const dx = (a.x - b.x) * w;
      const dy = (a.y - b.y) * h;
      const distance = Math.hypot(dx, dy);
      if (distance < 150 * devicePixelRatio) {
        heroCtx.strokeStyle = `rgba(0, 120, 120, ${0.16 - distance / (1100 * devicePixelRatio)})`;
        heroCtx.lineWidth = devicePixelRatio;
        heroCtx.beginPath();
        heroCtx.moveTo(a.x * w, a.y * h);
        heroCtx.lineTo(b.x * w, b.y * h);
        heroCtx.stroke();
      }
    }
  }
  particles.forEach((point, index) => {
    heroCtx.fillStyle = index % 7 === 0 ? "rgba(255,111,89,.72)" : "rgba(0,140,140,.72)";
    heroCtx.beginPath();
    heroCtx.arc(point.x * w, point.y * h, point.r * devicePixelRatio, 0, Math.PI * 2);
    heroCtx.fill();
  });
  requestAnimationFrame(drawHero);
}

const probabilitySlider = document.querySelector("#probabilitySlider");
const probabilityValue = document.querySelector("#probabilityValue");
const chanceGrid = document.querySelector("#chanceGrid");
for (let i = 0; i < 100; i += 1) chanceGrid.appendChild(document.createElement("span"));
function updateProbability() {
  const value = Number(probabilitySlider.value);
  probabilityValue.textContent = `${value}%`;
  [...chanceGrid.children].forEach((cell, index) => cell.classList.toggle("active", index < value));
}
probabilitySlider.addEventListener("input", updateProbability);

const lineCanvas = document.querySelector("#lineCanvas");
const lineCtx = lineCanvas.getContext("2d");
const mSlider = document.querySelector("#mSlider");
const bSlider = document.querySelector("#bSlider");
const mValue = document.querySelector("#mValue");
const bValue = document.querySelector("#bValue");
const toggleNonLinear = document.querySelector("#toggleNonLinear");
let showNonLinear = false;
const points = [[-4.5,-2.7],[-3.8,-2.2],[-2.9,-1.4],[-2.1,-.6],[-1.2,-.2],[-.2,.2],[.7,1.4],[1.5,2.2],[2.4,2.9],[3.4,3.4],[4.3,4.2]];

function mapPoint(x, y, width, height) {
  return { x: ((x + 5) / 10) * width, y: height - ((y + 5) / 10) * height };
}

function drawLineChart() {
  resizeCanvas(lineCanvas);
  const w = lineCanvas.width;
  const h = lineCanvas.height;
  const m = Number(mSlider.value);
  const b = Number(bSlider.value);
  mValue.textContent = m.toFixed(1);
  bValue.textContent = b.toFixed(1);
  lineCtx.clearRect(0, 0, w, h);

  lineCtx.strokeStyle = "rgba(23,32,39,.24)";
  lineCtx.lineWidth = 2 * devicePixelRatio;
  const zero = mapPoint(0, 0, w, h);
  lineCtx.beginPath();
  lineCtx.moveTo(zero.x, 0);
  lineCtx.lineTo(zero.x, h);
  lineCtx.moveTo(0, zero.y);
  lineCtx.lineTo(w, zero.y);
  lineCtx.stroke();

  points.forEach(([x, y]) => {
    const p = mapPoint(x, y, w, h);
    lineCtx.fillStyle = "#23395b";
    lineCtx.beginPath();
    lineCtx.arc(p.x, p.y, 6 * devicePixelRatio, 0, Math.PI * 2);
    lineCtx.fill();
  });

  lineCtx.strokeStyle = "#008c8c";
  lineCtx.lineWidth = 4 * devicePixelRatio;
  lineCtx.beginPath();
  for (let x = -5; x <= 5; x += 0.12) {
    const p = mapPoint(x, m * x + b, w, h);
    if (x === -5) lineCtx.moveTo(p.x, p.y);
    else lineCtx.lineTo(p.x, p.y);
  }
  lineCtx.stroke();

  if (showNonLinear) {
    lineCtx.strokeStyle = "#ff6f59";
    lineCtx.lineWidth = 5 * devicePixelRatio;
    lineCtx.beginPath();
    for (let x = -5; x <= 5; x += 0.08) {
      const y = 0.12 * x ** 3 - 0.5 * x + 0.7 * Math.sin(x * 2);
      const p = mapPoint(x, y, w, h);
      if (x === -5) lineCtx.moveTo(p.x, p.y);
      else lineCtx.lineTo(p.x, p.y);
    }
    lineCtx.stroke();
  }
}
mSlider.addEventListener("input", drawLineChart);
bSlider.addEventListener("input", drawLineChart);
toggleNonLinear.addEventListener("click", () => {
  showNonLinear = !showNonLinear;
  toggleNonLinear.textContent = showNonLinear ? "Ocultar no linealidad" : "Mostrar no linealidad";
  drawLineChart();
});

const perceptronFormula = document.querySelector("#perceptronFormula");
const inputs = ["x1", "x2", "x3"].map((id) => document.querySelector(`#${id}`));
const weights = [0.9, -0.55, 0.72];
const bias = -0.18;
function sigmoid(value) { return 1 / (1 + Math.exp(-value)); }
function updatePerceptron() {
  const values = inputs.map((input) => Number(input.value));
  const sum = values.reduce((total, value, index) => total + value * weights[index], bias);
  const output = sigmoid(sum);
  perceptronFormula.textContent = `z = ${sum.toFixed(2)} - activacion = ${output.toFixed(2)} - salida ${output >= 0.5 ? "alta" : "baja"}`;
}
inputs.forEach((input) => input.addEventListener("input", updatePerceptron));

const networkCanvas = document.querySelector("#networkCanvas");
const networkCtx = networkCanvas.getContext("2d");
const errorValue = document.querySelector("#errorValue");
const errorBar = document.querySelector("#errorBar");
let networkTick = 0;

function drawNetwork() {
  const w = networkCanvas.width;
  const h = networkCanvas.height;
  networkTick += 0.018;
  networkCtx.clearRect(0, 0, w, h);
  const layers = [4, 6, 6, 3];
  const nodes = layers.map((count, layerIndex) => {
    const x = ((layerIndex + 1) / (layers.length + 1)) * w;
    return Array.from({ length: count }, (_, nodeIndex) => ({
      x,
      y: (h / (count + 1)) * (nodeIndex + 1),
      pulse: (Math.sin(networkTick * 3 + nodeIndex + layerIndex) + 1) / 2,
    }));
  });
  for (let layer = 0; layer < nodes.length - 1; layer += 1) {
    nodes[layer].forEach((a, aIndex) => {
      nodes[layer + 1].forEach((b, bIndex) => {
        const strength = (Math.sin(networkTick + aIndex * 1.7 + bIndex * 0.9 + layer) + 1) / 2;
        networkCtx.strokeStyle = `rgba(0,140,140,${0.08 + strength * 0.22})`;
        networkCtx.lineWidth = (0.6 + strength * 2.1) * devicePixelRatio;
        networkCtx.beginPath();
        networkCtx.moveTo(a.x, a.y);
        networkCtx.lineTo(b.x, b.y);
        networkCtx.stroke();
      });
    });
  }
  nodes.flat().forEach((node) => {
    networkCtx.fillStyle = node.pulse > 0.64 ? "#ff6f59" : "#fff";
    networkCtx.strokeStyle = "#23395b";
    networkCtx.lineWidth = 2.4 * devicePixelRatio;
    networkCtx.beginPath();
    networkCtx.arc(node.x, node.y, (13 + node.pulse * 5) * devicePixelRatio, 0, Math.PI * 2);
    networkCtx.fill();
    networkCtx.stroke();
  });
  const error = 0.12 + 0.74 * Math.exp(-networkTick * 0.08);
  errorValue.textContent = error.toFixed(2);
  errorBar.style.width = `${error * 100}%`;
  requestAnimationFrame(drawNetwork);
}

function resizeAll() {
  resizeCanvas(heroCanvas);
  drawLineChart();
  resizeCanvas(networkCanvas);
}
addEventListener("resize", resizeAll);
resizeAll();
setActiveSlide(0);
updateProgress();
updateProbability();
updatePerceptron();
drawHero();
drawNetwork();
