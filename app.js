const grid = document.querySelector("#rose-grid");
const banner = document.querySelector("#hero-photo");
const caption = document.querySelector("#hero-caption");
const heroPrice = document.querySelector("#hero-price");
const pauseButton = document.querySelector("#slide-pause");
const params = new URLSearchParams(location.search);
const roseId = params.get("rose");
const galleryView = roseId !== null;
let slides = [];
let slideIndex = 0;
let paused = false;
let slideTimer;
const priceText = price => "₹" + Number(price).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const digits = n => String(n).padStart(2, "0");

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function photo(path, alt, className) {
  const image = element("img", className);
  image.src = path;
  image.alt = alt;
  return image;
}
function galleryUrl(id) {
  return "?rose=" + encodeURIComponent(id);
}
function showSlide(index) {
  if (!slides.length) return;
  banner.children[slideIndex]?.classList.remove("active");
  slideIndex = index % slides.length;
  banner.children[slideIndex].classList.add("active");
  const rose = slides[slideIndex].rose;
  banner.setAttribute("aria-label", rose.name + " rose");
  document.querySelector("#slide-name").textContent = rose.name;
  document.querySelector("#slide-count").textContent = digits(slideIndex + 1) + " / " + digits(slides.length);
  heroPrice.replaceChildren(document.createTextNode(priceText(rose.price) + " "), element("span", "", "/ 1 kg"));
}
function updateSlideTimer() {
  clearInterval(slideTimer);
  if (!paused && !document.hidden && slides.length > 1) {
    slideTimer = setInterval(() => showSlide(slideIndex + 1), 5000);
  }
}
pauseButton.addEventListener("click", () => {
  paused = !paused;
  pauseButton.textContent = paused ? "Play" : "Pause";
  pauseButton.setAttribute("aria-pressed", String(paused));
  updateSlideTimer();
});
document.addEventListener("visibilitychange", updateSlideTimer);
function renderBanner(roses) {
  const ordered = [...roses].sort((a, b) => Number(b.id === "revival") - Number(a.id === "revival"));
  slides = ordered.flatMap(rose => rose.photos.map(path => ({ rose, path })));
  caption.hidden = heroPrice.hidden = !slides.length;
  pauseButton.hidden = slides.length < 2;
  slides.forEach(slide => banner.append(photo(slide.path, "", "hero-slide")));
  if (slides.length) showSlide(0);
  updateSlideTimer();
}
function renderRoses(roses) {
  grid.replaceChildren();
  if (!roses.length) grid.append(element("p", "empty-message", "No roses are listed at the moment. Please contact us for availability."));
  roses.forEach((rose, index) => {
    const card = element("article", "rose-card");
    const imageLink = element("a", "card-image");
    imageLink.href = galleryUrl(rose.id);
    imageLink.setAttribute("aria-label", "Open " + rose.name + " gallery");
    if (rose.photos.length) {
      const image = photo(rose.photos[0], rose.name + " rose");
      image.loading = "lazy";
      imageLink.append(image);
    } else imageLink.append(element("span", "photo-placeholder", "No photo"));
    imageLink.append(element("span", "card-number", digits(index + 1)));
    const body = element("div", "card-body");
    const footer = element("div", "card-footer");
    const price = element("strong", "", priceText(rose.price) + " ");
    price.append(element("small", "", "/ 1 kg"));
    const link = element("a", "gallery-link", "View gallery ↗");
    link.href = galleryUrl(rose.id);
    footer.append(price, link);
    body.append(element("h3", "", rose.name), footer);
    card.append(imageLink, body);
    grid.append(card);
  });
}

const dialog = document.querySelector("#photo-dialog");
let galleryPhotos = [];
let galleryName = "";
let photoIndex = 0;
function showPhoto(index) {
  if (!galleryPhotos.length) return;
  photoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
  const image = document.querySelector("#dialog-photo");
  image.src = galleryPhotos[photoIndex];
  image.alt = galleryName + " photo " + (photoIndex + 1);
  document.querySelector("#photo-count").textContent = (photoIndex + 1) + " / " + galleryPhotos.length;
}
document.querySelector("#close-photo").addEventListener("click", () => dialog.close());
document.querySelector("#previous-photo").addEventListener("click", () => showPhoto(photoIndex - 1));
document.querySelector("#next-photo").addEventListener("click", () => showPhoto(photoIndex + 1));
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
});
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
function renderGallery(rose) {
  const content = document.querySelector("#gallery-content");
  if (!rose) {
    content.append(element("h1", "", "Rose not found"), element("p", "", "Return to all roses to explore our available varieties."));
    return;
  }
  document.title = rose.name + " | Shambhu Flowers";
  galleryPhotos = rose.photos;
  galleryName = rose.name;
  document.querySelector("#previous-photo").hidden = galleryPhotos.length < 2;
  document.querySelector("#next-photo").hidden = galleryPhotos.length < 2;
  const heading = element("div", "gallery-heading");
  const copy = element("div", "gallery-copy");
  copy.append(element("p", "eyebrow section-eyebrow", "Rose gallery"), element("h1", "", rose.name));
  if (rose.description) copy.append(element("p", "gallery-description", rose.description));
  const contact = element("div", "gallery-contact");
  contact.append(element("strong", "gallery-price", priceText(rose.price) + " / 1 kg"));
  const call = element("a", "dark-btn", "Call");
  call.href = "tel:+918087462897";
  const whatsapp = element("a", "outline-btn", "WhatsApp");
  whatsapp.href = "https://wa.me/918087462897";
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  contact.append(call, whatsapp);
  heading.append(copy, contact);
  content.append(heading, element("h2", "gallery-subtitle", "Photos"));
  const photos = element("div", "gallery-grid");
  galleryPhotos.forEach((path, index) => {
    const button = element("button", "gallery-tile");
    button.type = "button";
    button.setAttribute("aria-label", "Enlarge photo " + (index + 1));
    const image = photo(path, rose.name + " photo " + (index + 1));
    image.loading = index ? "lazy" : "eager";
    button.append(image);
    button.addEventListener("click", () => { showPhoto(index); dialog.showModal(); });
    photos.append(button);
  });
  if (!galleryPhotos.length) photos.append(element("p", "empty-message", "No photos are available for this variety yet."));
  content.append(photos);
}
function loadCatalog() {
  const roses = window.ROSE_CATALOG;
  if (galleryView) renderGallery(roses.find(rose => rose.id === roseId));
  else { renderRoses(roses); renderBanner(roses); }
}
document.querySelector(".hero").hidden = galleryView;
document.querySelector("#customer-content").hidden = galleryView;
document.querySelector("#gallery-view").hidden = !galleryView;
document.querySelector(".skip-link").href = galleryView ? "#gallery-view" : "#collection";
loadCatalog();

const menuToggle = document.querySelector("#menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
function closeMenu() {
  mobileNav.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.addEventListener("click", () => {
  mobileNav.hidden = !mobileNav.hidden;
  menuToggle.setAttribute("aria-expanded", String(!mobileNav.hidden));
});
mobileNav.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
window.addEventListener("resize", () => { if (window.innerWidth > 950) closeMenu(); });
