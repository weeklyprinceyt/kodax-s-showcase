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
  { title: "Puffer Jacket GFX", category: "Graphics", file: "Graphics/Screenshot 2026-12-24 155131.png" },
  { title: "Kodax Studio Information Banner", category: "Graphics", file: "Graphics/information.png" }
];
const labels = { Clothing: "Roblox clothing", Graphics: "Graphics & GFX", Development: "Discord bots" };
const grid = document.querySelector("#project-grid");
const dialog = document.querySelector("#preview");
const previewImage = document.querySelector("#preview-image");
let lastTrigger;
let previewFiles = [];
let previewIndex = 0;

function updatePreviewImage() {
  previewImage.src = previewFiles[previewIndex];
  previewImage.alt = "Project preview " + (previewIndex + 1) + " of " + previewFiles.length;
  document.querySelector("#image-count").textContent = (previewIndex + 1) + " / " + previewFiles.length;
  document.querySelector(".preview-controls").hidden = previewFiles.length < 2;
  document.querySelector("#previous-image").disabled = previewIndex === 0;
  document.querySelector("#next-image").disabled = previewIndex === previewFiles.length - 1;
}

function showPreview(project, trigger) {
  lastTrigger = trigger;
  document.querySelector("#preview-title").textContent = project.title;
  document.querySelector("#preview-category").textContent = labels[project.category];
  previewFiles = project.images || [project.file];
  previewIndex = 0;
  updatePreviewImage();
  dialog.showModal();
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
    image.src = project.file;
    image.alt = "";
    image.loading = "lazy";
    imageArea.append(image);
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
    card.append(imageArea, info);
    card.addEventListener("click", () => showPreview(project, card));
    grid.append(card);
  });
  document.querySelector("#filter-status").textContent = visible.length + " projects shown.";
}
document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(item => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    renderProjects(button.dataset.filter);
  });
});
document.querySelector("#close-preview").addEventListener("click", () => dialog.close());
document.querySelector("#previous-image").addEventListener("click", () => {
  if (previewIndex > 0) { previewIndex--; updatePreviewImage(); }
});
document.querySelector("#next-image").addEventListener("click", () => {
  if (previewIndex < previewFiles.length - 1) { previewIndex++; updatePreviewImage(); }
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
