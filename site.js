const projects = [
  { title: "APD Uniform Collection", category: "Clothing", file: "Clothing/APD_Showcase.png" },
  { title: "Assistance Banner", category: "Graphics", file: "Graphics/VRP_Assistance.png", wide: true },
  { title: "Kodax Assistant", category: "Development", file: "Development/Screenshot 2026-12-24 154220.png", images: [
    "Development/Screenshot 2026-12-24 154220.png",
    "Development/Screenshot 2026-12-24 154243.png",
    "Development/Screenshot 2026-12-24 154305.png",
    "Development/Screenshot 2026-12-24 154329.png",
    "Development/Screenshot 2026-12-24 154351.png"
  ] },
  { title: "CHP Uniform Collection", category: "Clothing", file: "Clothing/CHP_Showcase.png" },
  { title: "GSP Uniform Collection", category: "Clothing", file: "Clothing/GSP_Showcase.png" },
  { title: "Forest GFX", category: "Graphics", file: "Graphics/Forest GFX.png" },
  { title: "Kodax Studio Information Banner", category: "Graphics", file: "Graphics/information.png", wide: true }
];
const labels = { Clothing: "Roblox clothing", Graphics: "Graphics & GFX", Development: "Discord bots" };
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = selector => document.querySelector(selector);
const grid = $("#project-grid");
const dialog = $("#preview");
const previewImage = $("#preview-image");
const thumbs = $("#thumbs");
let lastTrigger;
let previewFiles = [];
let previewIndex = 0;

const encode = path => path.split("/").map(encodeURIComponent).join("/");

/* Header state */
const header = $("#top-bar");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Active nav link */
const navLinks = [...document.querySelectorAll("nav a")];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
["work", "services", "about"].forEach(id => sectionObserver.observe(document.getElementById(id)));

/* Reveal on scroll */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add("in");
    revealObserver.unobserve(el);
    const done = () => { el.removeAttribute("data-reveal"); el.classList.remove("in"); el.style.removeProperty("--d"); };
    if (reduceMotion) done();
    else setTimeout(done, 1000 + parseFloat(el.style.getPropertyValue("--d") || 0) * 1000);
    const counter = entry.target.querySelector("[data-count]");
    if (counter) countUp(counter);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll("[data-reveal]").forEach(el => {
  const siblings = [...el.parentElement.children].filter(child => child.hasAttribute("data-reveal"));
  el.style.setProperty("--d", (siblings.indexOf(el) * 0.08) + "s");
  revealObserver.observe(el);
});

function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now();
  const duration = 1100;
  const step = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = "0";
  requestAnimationFrame(step);
}

/* Profile card tilt */
const card = $("#profile-card");
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  card.addEventListener("pointermove", event => {
    const r = card.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--ry", (x * 10) + "deg");
    card.style.setProperty("--rx", (-y * 10) + "deg");
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--rx", "0deg");
  });
}

/* Preview dialog */
function updatePreviewImage() {
  previewImage.src = encode(previewFiles[previewIndex]);
  previewImage.alt = "Project preview " + (previewIndex + 1) + " of " + previewFiles.length;
  previewImage.style.animation = "none";
  void previewImage.offsetWidth;
  previewImage.style.animation = "";
  const multi = previewFiles.length > 1;
  $("#image-count").textContent = (previewIndex + 1) + " / " + previewFiles.length;
  $(".preview-controls").hidden = !multi;
  $(".dialog-stage").classList.toggle("single", !multi);
  $("#previous-image").disabled = previewIndex === 0;
  $("#next-image").disabled = previewIndex === previewFiles.length - 1;
  [...thumbs.children].forEach((thumb, i) => {
    thumb.classList.toggle("active", i === previewIndex);
    thumb.setAttribute("aria-current", i === previewIndex ? "true" : "false");
  });
}

function showPreview(project, trigger) {
  lastTrigger = trigger;
  $("#preview-title").textContent = project.title;
  $("#preview-category").textContent = labels[project.category];
  previewFiles = project.images || [project.file];
  previewIndex = 0;
  thumbs.replaceChildren(...previewFiles.map((file, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Show image " + (i + 1));
    const img = document.createElement("img");
    img.src = encode(file);
    img.alt = "";
    button.append(img);
    button.addEventListener("click", () => { previewIndex = i; updatePreviewImage(); });
    return button;
  }));
  updatePreviewImage();
  dialog.showModal();
}

function go(delta) {
  const next = previewIndex + delta;
  if (next < 0 || next >= previewFiles.length) return;
  previewIndex = next;
  updatePreviewImage();
}

/* Projects */
function renderProjects(filter = "All") {
  grid.replaceChildren();
  const visible = projects.filter(project => filter === "All" || project.category === filter);
  visible.forEach((project, i) => {
    const cardEl = document.createElement("button");
    cardEl.type = "button";
    cardEl.className = "project" + (project.wide && filter === "All" ? " wide" : "");
    cardEl.style.animationDelay = (i * 0.06) + "s";
    cardEl.setAttribute("aria-label", "View " + project.title);

    const imageArea = document.createElement("span");
    imageArea.className = "project-image";
    imageArea.style.setProperty("--img", 'url("' + encode(project.file) + '")');
    const image = document.createElement("img");
    image.src = encode(project.file);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    imageArea.append(image);

    if (project.images && project.images.length > 1) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = project.images.length + " images";
      imageArea.append(badge);
    }

    const info = document.createElement("span");
    info.className = "project-info";
    const text = document.createElement("span");
    const category = document.createElement("span");
    category.className = "project-category";
    category.textContent = labels[project.category];
    const title = document.createElement("span");
    title.className = "project-title";
    title.textContent = project.title;
    const arrow = document.createElement("span");
    arrow.className = "project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    text.append(category, title);
    info.append(text, arrow);
    cardEl.append(imageArea, info);

    cardEl.addEventListener("click", () => showPreview(project, cardEl));
    cardEl.addEventListener("pointermove", event => {
      const r = cardEl.getBoundingClientRect();
      cardEl.style.setProperty("--mx", (event.clientX - r.left) + "px");
      cardEl.style.setProperty("--my", (event.clientY - r.top) + "px");
    });
    grid.append(cardEl);
  });
  $("#filter-status").textContent = visible.length + " projects shown.";
}

/* Filters */
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const glider = $(".filter-glider");
function moveGlider(button) {
  glider.style.width = button.offsetWidth + "px";
  glider.style.height = button.offsetHeight + "px";
  glider.style.transform = "translate(" + button.offsetLeft + "px," + button.offsetTop + "px)";
}
filterButtons.forEach(button => {
  const key = button.dataset.filter;
  button.querySelector(".count").textContent = key === "All" ? projects.length : projects.filter(p => p.category === key).length;
  button.addEventListener("click", () => {
    filterButtons.forEach(item => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    moveGlider(button);
    renderProjects(key);
  });
});
const placeGlider = () => moveGlider(filterButtons.find(b => b.classList.contains("active")));
window.addEventListener("resize", placeGlider);
document.fonts && document.fonts.ready.then(placeGlider);
placeGlider();

$("#close-preview").addEventListener("click", () => dialog.close());
$("#previous-image").addEventListener("click", () => go(-1));
$("#next-image").addEventListener("click", () => go(1));
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") go(-1);
  if (event.key === "ArrowRight") go(1);
});
let touchX = null;
dialog.addEventListener("touchstart", event => { touchX = event.touches[0].clientX; }, { passive: true });
dialog.addEventListener("touchend", event => {
  if (touchX === null) return;
  const dx = event.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  touchX = null;
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
});
dialog.addEventListener("close", () => {
  previewImage.removeAttribute("src");
  if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
});

renderProjects();
