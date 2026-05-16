const body = document.body;
const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const modal = document.querySelector("[data-booking-modal]");
const bookingForm = document.querySelector("[data-booking-form]");
const statusEl = document.querySelector("[data-form-status]");
const mobileNavQuery = window.matchMedia("(max-width: 1120px)");

const refreshIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

refreshIcons();

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

window.addEventListener("scroll", setHeaderState, { passive: true });
setHeaderState();

const setMenuState = (isOpen) => {
  body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));

  const hideCollapsedMobileNav = mobileNavQuery.matches && !isOpen;
  nav.inert = hideCollapsedMobileNav;
  nav.setAttribute("aria-hidden", String(hideCollapsedMobileNav));
};

setMenuState(false);

menuToggle.addEventListener("click", () => {
  setMenuState(!body.classList.contains("menu-open"));
});

nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  setMenuState(false);
});

mobileNavQuery.addEventListener("change", () => setMenuState(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeBooking();
    setMenuState(false);
  }
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".site-nav a")];

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
);

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const galleryItems = [...document.querySelectorAll("[data-category]")];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));

    galleryItems.forEach((item) => {
      const isVisible = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("hidden", !isVisible);
    });
  });
});

function openBooking(service = "") {
  modal.hidden = false;
  body.classList.add("modal-open");

  const serviceSelect = modal.querySelector('select[name="service"]');
  if (service && serviceSelect) {
    serviceSelect.value = service;
  }

  requestAnimationFrame(() => {
    modal.querySelector("input, select, textarea, button")?.focus();
  });
}

function closeBooking() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  body.classList.remove("modal-open");
}

document.querySelectorAll("[data-open-booking]").forEach((button) => {
  button.addEventListener("click", () => openBooking(button.dataset.service || ""));
});

document.querySelectorAll(".service-card").forEach((card) => {
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Programeaza serviciul ${card.dataset.service}`);

  const openFromCard = () => openBooking(card.dataset.service);
  card.addEventListener("click", openFromCard);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFromCard();
    }
  });
});

document.querySelectorAll("[data-close-booking]").forEach((element) => {
  element.addEventListener("click", closeBooking);
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const service = String(formData.get("service") || "").trim();

  if (!name || !phone || !service) {
    statusEl.textContent = "Completeaza numele, telefonul si serviciul dorit.";
    return;
  }

  statusEl.textContent = `Multumim, ${name}. Solicitarea pentru ${service} a fost inregistrata local. Te contactam la ${phone}.`;
  bookingForm.reset();

  setTimeout(() => {
    closeBooking();
    statusEl.textContent = "";
  }, 3600);
});

const today = new Date();
today.setDate(today.getDate() + 1);
const minDate = today.toISOString().split("T")[0];
const dateInput = bookingForm.querySelector('input[type="date"]');
dateInput?.setAttribute("min", minDate);
