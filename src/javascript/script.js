let lastFormFocus = null;

const burger = document.getElementById("burger");
const navBar = document.getElementById("navBar");
if (burger && navBar) {
  burger.addEventListener("click", function () {
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", isOpen ? "false" : "true");
    burger.classList.toggle("is-active");
    navBar.classList.toggle("hidden");
  });
}

const toggleFormBtn = document.getElementById("toggleFormBtn");
const contactFormSection = document.getElementById("contactFormSection");
if (toggleFormBtn && contactFormSection) {
  toggleFormBtn.addEventListener("click", function () {
    const isHidden = contactFormSection.hidden;
    contactFormSection.hidden = !isHidden;
    contactFormSection.setAttribute("aria-hidden", isHidden ? "false" : "true");
    toggleFormBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");
    if (isHidden) {
      contactFormSection.scrollIntoView({ behavior: "smooth" });
      const heading = document.getElementById("contact-heading");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus();
      }
    }
  });
}

const contactForm = document.getElementById("contactForm");
if (contactForm) contactForm.addEventListener("submit", handleFormSubmit);

const resetBtn = document.getElementById("resetBtn");
if (resetBtn) resetBtn.addEventListener("click", resetForm);

const popupClose = document.getElementById("popupClose");
if (popupClose) popupClose.addEventListener("click", closeFormPopup);

function validateForm() {
  let valid = true;

  const name = document.getElementById("inputName");
  const nameErr = document.getElementById("inputName-errorBox");
  if (!name.value.trim()) {
    showFieldError(name, nameErr);
    valid = false;
  } else hideFieldError(name, nameErr);

  const email = document.getElementById("inputEmail");
  const emailErr = document.getElementById("inputEmail-errorBox");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    showFieldError(email, emailErr);
    valid = false;
  } else hideFieldError(email, emailErr);

  const privacy = document.getElementById("privacyCheck");
  const privacyErr = document.getElementById("privacyCheck-errorBox");
  if (!privacy.checked) {
    privacyErr.hidden = false;
    privacy.setAttribute("aria-invalid", "true");
    valid = false;
  } else {
    privacyErr.hidden = true;
    privacy.removeAttribute("aria-invalid");
  }

  return valid;
}

function showFieldError(input, errBox) {
  errBox.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.classList.add("border-red-400");
}

function hideFieldError(input, errBox) {
  errBox.hidden = true;
  input.removeAttribute("aria-invalid");
  input.classList.remove("border-red-400");
}

function handleFormSubmit(event) {
  event.preventDefault();

  const errBanner = document.getElementById("formErrors");
  const errBannerText = document.getElementById("formErrorsText");
  const okBanner = document.getElementById("formSuccess");
  errBanner.hidden = true;
  okBanner.hidden = true;

  const valid = validateForm();
  if (!valid) {
    errBannerText.textContent = "Bitte fülle alle Pflichtfelder korrekt aus.";
    errBanner.hidden = false;
    const firstInvalid = document.querySelector("[aria-invalid='true']");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const data = {
    name: document.getElementById("inputName").value.trim(),
    email: document.getElementById("inputEmail").value.trim(),
    subject: document.getElementById("inputSubject").value.trim() || "–",
    message: document.getElementById("inputMessage").value.trim() || "–",
    contactMethod:
      document.querySelector('input[name="contactMethod"]:checked').value ===
      "email"
        ? "Per E-Mail"
        : "Per Telefon",
  };

  openFormPopup(data);
}

function openFormPopup(data) {
  const popup = document.getElementById("formPopup");
  const content = document.getElementById("popup-content");

  content.innerHTML = `
    <dl class="divide-y divide-slate-100">
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Name</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.name)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">E-Mail</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.email)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Betreff</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.subject)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Nachricht</dt>
        <dd class="text-slate-800 font-medium whitespace-pre-line">${escapeHtml(data.message)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Bevorzugter Kontaktweg</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.contactMethod)}</dd>
      </div>
    </dl>
  `;

  lastFormFocus = document.activeElement;
  popup.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("popupClose").focus();
}

function closeFormPopup() {
  const popup = document.getElementById("formPopup");
  popup.hidden = true;
  document.body.style.overflow = "";
  if (lastFormFocus) lastFormFocus.focus();

  resetForm();
  const okBanner = document.getElementById("formSuccess");
  const okBannerText = document.getElementById("formSuccessText");
  okBannerText.textContent =
    "Vielen Dank! Deine Nachricht wurde erfolgreich übermittelt.";
  okBanner.hidden = false;
}

function resetForm() {
  const form = document.getElementById("contactForm");
  if (form) form.reset();
  document.querySelectorAll(".error-box").forEach((el) => (el.hidden = true));
  const errBanner = document.getElementById("formErrors");
  if (errBanner) errBanner.hidden = true;
  document.querySelectorAll("[aria-invalid]").forEach((el) => {
    el.removeAttribute("aria-invalid");
    el.classList.remove("border-red-400");
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =============================
          Disney
   ============================= */

let currentPage = 1;
let totalPages = 1;

function fetchDisneyCharacter(page = 1) {
  fetch(`https://api.disneyapi.dev/character?page=${page}&pageSize=16`)
    .then((response) => response.json())
    .then((data) => {
      totalPages = Math.min(data.info.totalPages, 50);
      currentPage = page;
      displayCharacter(data.data);
      renderPagination();
    })
    .catch((error) => console.error("Error fetching characters:", error));
}

function displayCharacter(characters) {
  const characterGrid = document.getElementById("characterGrid");

  characterGrid.innerHTML = characters
    .map(
      (character) => `
      <li 
        class="bg-cardBg w-full shadow-2xl rounded-2xl overflow-hidden flex flex-col items-center text-center cursor-pointer hover:scale-105 transition-transform duration-200"
        onclick='openPopup(${JSON.stringify(character)})'
      >
        ${
          character.imageUrl
            ? `<img src="${character.imageUrl}" alt="${character.name}" class="w-full h-72 object-cover" loading="lazy" />`
            : `<div class="w-full h-72 bg-cardBg flex items-center justify-center text-white text-4xl">🎭</div>`
        }
        <h3 class="p-4 text-3xl text-white">${character.name}</h3>
      </li>
    `,
    )
    .join("");
}

function renderPagination() {
  const nav = document.getElementById("paginationList");
  if (!nav) return;
  const current = document.getElementById("currentPage");
  current.innerHTML = `${currentPage} / ${totalPages}`;

  // Welche Seitenzahlen anzeigen: immer aktuelle ± 1, plus Anfang/Ende
  const pages = new Set();
  pages.add(1);
  pages.add(totalPages);
  for (let i = currentPage - 1; i <= currentPage + 1; i++) {
    if (i >= 1 && i <= totalPages) pages.add(i);
  }
  const sortedPages = [...pages].sort((a, b) => a - b);

  let html = `
    <li>
      <button
        ${currentPage === 1 ? "disabled" : ""}
        onclick="fetchDisneyCharacter(${currentPage - 1})"
        class="px-4 py-2 rounded-full bg-cardBg text-white shadow-md shadow-black/20 hover:bg-[#4B6394] transition disabled:opacity-40 disabled:cursor-not-allowed"
      >Prev</button>
    </li>
  `;

  let lastPage = 0;
  for (const page of sortedPages) {
    if (page - lastPage > 1) {
      html += `<li class="px-2 text-white/70 flex items-center">…</li>`;
    }
    html += `
      <li>
        <button
          onclick="fetchDisneyCharacter(${page})"
          aria-current="${page === currentPage ? "page" : "false"}"
          class="w-10 h-10 flex items-center justify-center rounded-full transition font-bold
            ${
              page === currentPage
                ? "bg-linear-to-r from-yellow-400 via-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/20 ring-2 ring-white/30"
                : "bg-white/10 text-white hover:bg-white/20"
            }"
        >${page}</button>
      </li>
    `;
    lastPage = page;
  }

  html += `
    <li>
      <button
        ${currentPage === totalPages ? "disabled" : ""}
        onclick="fetchDisneyCharacter(${currentPage + 1})"
        class="px-4 py-2 rounded-full bg-cardBg text-white shadow-md shadow-black/20 hover:bg-[#4B6394] transition disabled:opacity-40 disabled:cursor-not-allowed"
      >Next</button>
    </li>
  `;

  nav.innerHTML = html;
}

fetchDisneyCharacter(1);

function openPopup(character) {
  const popup = document.getElementById("detailPopup");
  const content = document.getElementById("detailPopupContent");

  content.innerHTML = `
    <div class="flex flex-col gap-4">
    <h2 id="detailPopupHeading" class="text-6xl text-center font-bold text-slate-800">${character.name}</h2>
      ${
        character.imageUrl
          ? `<img src="${character.imageUrl}" alt="${character.name}" class="w-full h-72 object-cover rounded-xl" loading="lazy" />`
          : `<div class="w-full h-72 bg-slate-200 flex items-center justify-center text-4xl rounded-xl">🎭</div>`
      }
      
      <dl class="divide-y divide-slate-100 text-xl">
        <div class="py-2">
          <dt class="text-xl font-semibold text-slate-400 uppercase tracking-wide mb-1">Filme</dt>
          <dd class="text-slate-700">${character.films.length ? character.films.join(", ") : "–"}</dd>
        </div>
        <div class="py-2">
          <dt class="text-xl font-semibold text-slate-400 uppercase tracking-wide mb-1">TV-Shows</dt>
          <dd class="text-slate-700">${character.tvShows.length ? character.tvShows.join(", ") : "–"}</dd>
        </div>
        <div class="py-2">
          <dt class="text-xl font-semibold text-slate-400 uppercase tracking-wide mb-1">Videospiele</dt>
          <dd class="text-slate-700">${character.videoGames.length ? character.videoGames.join(", ") : "–"}</dd>
        </div>
        <div class="py-2">
          <dt class="text-xl font-semibold text-slate-400 uppercase tracking-wide mb-1">Park-Attraktionen</dt>
          <dd class="text-slate-700">${character.parkAttractions.length ? character.parkAttractions.join(", ") : "–"}</dd>
        </div>
      </dl>
    </div>
  `;

  popup.hidden = false;
  document.body.style.overflow = "hidden";
}

function closePopup() {
  document.getElementById("detailPopup").hidden = true;
  document.body.style.overflow = "";
}
