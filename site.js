const projects = [
  { title: "APD Uniform Collection", category: "Clothing", file: "Clothing/APD_Showcase.png" },
  { title: "Assistance Banner", category: "Graphics", file: "Graphics/VRP_Assistance.png" },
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
  { title: "Kodax Studio Information Banner", category: "Graphics", file: "Graphics/information.png" }
];
const labels = { Clothing: "Roblox clothing", Graphics: "Graphics & GFX", Development: "Discord bots" };

const $ = selector => document.querySelector(selector);
const encode = path => path.split("/").map(encodeURIComponent).join("/");
const grid = $("#project-grid");
const dialog = $("#preview");
const previewImage = $("#preview-image");
let lastTrigger;
let previewFiles = [];
let previewIndex = 0;

function updatePreviewImage() {
  previewImage.src = encode(previewFiles[previewIndex]);
  previewImage.alt = "Project preview " + (previewIndex + 1) + " of " + previewFiles.length;
  $("#image-count").textContent = (previewIndex + 1) + " / " + previewFiles.length;
  $(".preview-controls").hidden = previewFiles.length < 2;
  $("#previous-image").disabled = previewIndex === 0;
  $("#next-image").disabled = previewIndex === previewFiles.length - 1;
}

function showPreview(project, trigger) {
  lastTrigger = trigger;
  $("#preview-title").textContent = project.title;
  $("#preview-category").textContent = labels[project.category];
  previewFiles = project.images || [project.file];
  previewIndex = 0;
  updatePreviewImage();
  dialog.showModal();
}

function go(delta) {
  const next = previewIndex + delta;
  if (next < 0 || next >= previewFiles.length) return;
  previewIndex = next;
  updatePreviewImage();
}

function renderProjects(filter = "All") {
  grid.replaceChildren();
  const visible = projects.filter(project => filter === "All" || project.category === filter);
  visible.forEach(project => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "project";
    card.setAttribute("aria-label", "View " + project.title);

    const imageArea = document.createElement("span");
    imageArea.className = "project-image";
    const image = document.createElement("img");
    image.src = encode(project.file);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    imageArea.append(image);

    const info = document.createElement("span");
    info.className = "project-info";
    const title = document.createElement("span");
    title.className = "project-title";
    title.textContent = project.title;
    const category = document.createElement("span");
    category.className = "project-category";
    category.textContent = project.images ? labels[project.category] + " · " + project.images.length : labels[project.category];
    info.append(title, category);

    card.append(imageArea, info);
    card.addEventListener("click", () => showPreview(project, card));
    grid.append(card);
  });
  $("#filter-status").textContent = visible.length + " projects shown.";
}

const filterButtons = [...document.querySelectorAll("[data-filter]")];
function setFilter(key) {
  filterButtons.forEach(item => {
    const on = item.dataset.filter === key;
    item.classList.toggle("active", on);
    item.setAttribute("aria-pressed", String(on));
  });
  renderProjects(key);
}
filterButtons.forEach(button => button.addEventListener("click", () => setFilter(button.dataset.filter)));

document.querySelectorAll("[data-jump]").forEach(button => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.jump);
    document.getElementById("work").scrollIntoView();
  });
});
document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    const project = projects.find(p => p.title === button.dataset.open);
    if (project) showPreview(project, button);
  });
});

$("#close-preview").addEventListener("click", () => dialog.close());
$("#previous-image").addEventListener("click", () => go(-1));
$("#next-image").addEventListener("click", () => go(1));
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") go(-1);
  if (event.key === "ArrowRight") go(1);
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
