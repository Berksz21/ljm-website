const STORAGE_KEY = "ljm_downloadable_forms_v1";
const ROLE_KEY = "ljm_user_role_v1";

const form = document.getElementById("pdf-form");
const list = document.getElementById("pdf-list");
const clearAllButton = document.getElementById("clear-all");
const actionHead = document.getElementById("admin-action-head");

const roleUserBtn = document.getElementById("role-user");
const roleAdminBtn = document.getElementById("role-admin");
const roleDescription = document.getElementById("role-description");

const slides = Array.from(document.querySelectorAll(".slide"));
const dotsWrap = document.getElementById("slide-dots");
const prevBtn = document.querySelector(".slide-btn.prev");
const nextBtn = document.querySelector(".slide-btn.next");
const pastorImages = Array.from(document.querySelectorAll(".pastor-avatar"));

const branchLinks = Array.from(document.querySelectorAll("[data-branch-link]"));
const branchNameEl = document.getElementById("branch-name");
const branchAddressEl = document.getElementById("branch-address");
const branchHistoryEl = document.getElementById("branch-history");
const branchLeadersEl = document.getElementById("branch-leaders");
const branchInfoSection = document.getElementById("branch-info");

let slideIndex = 0;
let slideTimer;
let currentRole = loadRole();

const branchData = {
  marikina: {
    name: "Marikina (Main Branch)",
    address: "269 Riverside Drive, Provident Village, Marikina",
    history:
      "Lift Jesus Ministries Marikina is the main branch and one of the earliest ministry centers, established to serve worship, discipleship, and outreach communities.",
    leaders: [
      "Alfred Dela Cruz",
      "Pastora Myrna Dela Cruz",
      "Pastora Grace Nabong",
      "Bro Senen Sazon",
      "Sis. Daynelle Nabong",
    ],
  },
  caloocan: {
    name: "Caloocan Branch",
    address: "Lift Jesus Ministries - Caloocan",
    history:
      "The Caloocan branch supports local families and youth through church gatherings, prayer activities, and branch discipleship programs.",
    leaders: [
      "Pastor Elmer Famisan",
      "Carol Famisan",
      "Pastora Daylene Macasaet-Gupit",
    ],
  },
  bicol: {
    name: "Bicol Branch",
    address: "Lift Jesus Ministries - Bicol",
    history:
      "The Bicol branch provides regular worship services and pastoral care for members across nearby communities.",
    leaders: ["Pastora Janine"],
  },
  davao: {
    name: "Davao-Digos Branch",
    address: "Lift Jesus Ministries - Davao-Digos",
    history:
      "The Davao-Digos branch strengthens faith communities through prayer, Bible study, and outreach ministry in the region.",
    leaders: ["Pastora Tess Galeos"],
  },
  pampanga: {
    name: "Pampanga Branch",
    address: "Lift Jesus Ministries - Pampanga",
    history:
      "The Pampanga branch continues church growth through regular worship programs, discipleship, and support for local believers.",
    leaders: ['Pastor Ramoncito "Mon" Dela Cruz', "Sister Nelma Dela Cruz"],
  },
  "marvi-hills": {
    name: "Marvi-Hills Branch",
    address: "Lift Jesus Ministries - Marvi-Hills",
    history:
      "The Marvi-Hills branch serves as a growing fellowship point focused on church service, family support, and spiritual formation.",
    leaders: ["Bro Senen Sazon"],
  },
};

const slideFallbacks = [
  "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1478144592103-25e218a04891?auto=format&fit=crop&w=1400&q=80",
];

function loadRole() {
  const role = localStorage.getItem(ROLE_KEY);
  return role === "admin" ? "admin" : "user";
}

function saveRole(role) {
  localStorage.setItem(ROLE_KEY, role);
}

function setSlideBackgroundFallbacks() {
  slides.forEach((slide, i) => {
    const styleValue = slide.getAttribute("style") || "";
    const match = styleValue.match(/url\(['\"]?([^'\")]+)['\"]?\)/);

    if (!match) {
      return;
    }

    const localPath = match[1];
    const testImage = new Image();
    testImage.onerror = () => {
      slide.style.backgroundImage = `url('${slideFallbacks[i % slideFallbacks.length]}')`;
    };
    testImage.src = localPath;
  });
}

function setPastorImageFallbacks() {
  pastorImages.forEach((img) => {
    img.addEventListener("error", () => {
      img.src = "https://placehold.co/600x600/e9dfd1/6e5f57?text=Pastor+Photo";
    });
  });
}

function setupSlider() {
  if (!slides.length || !dotsWrap) {
    return;
  }

  dotsWrap.innerHTML = slides
    .map((_, i) => `<button type="button" data-index="${i}" aria-label="Go to slide ${i + 1}"></button>`)
    .join("");

  function showSlide(index) {
    slideIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === slideIndex);
    });

    dotsWrap.querySelectorAll("button").forEach((dot, i) => {
      dot.classList.toggle("active", i === slideIndex);
    });
  }

  function nextSlide() {
    showSlide(slideIndex + 1);
  }

  function startAutoSlide() {
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, 5200);
  }

  dotsWrap.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) {
      return;
    }

    const index = Number(target.dataset.index);
    if (Number.isNaN(index)) {
      return;
    }

    showSlide(index);
    startAutoSlide();
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      showSlide(slideIndex - 1);
      startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      showSlide(slideIndex + 1);
      startAutoSlide();
    });
  }

  showSlide(0);
  startAutoSlide();
}

function renderBranchInfo(branchKey) {
  const data = branchData[branchKey];
  if (!data || !branchNameEl || !branchAddressEl || !branchHistoryEl || !branchLeadersEl) {
    return;
  }

  branchNameEl.textContent = data.name;
  branchAddressEl.textContent = data.address;
  branchHistoryEl.textContent = data.history;
  branchLeadersEl.innerHTML = data.leaders.map((leader) => `<li>${escapeHtml(leader)}</li>`).join("");
}

function setupBranchModule() {
  if (!branchLinks.length) {
    return;
  }

  branchLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const branchKey = link.getAttribute("data-branch-link");
      if (!branchKey) {
        return;
      }
      renderBranchInfo(branchKey);

      if (!(link instanceof HTMLAnchorElement) && branchInfoSection) {
        branchInfoSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  renderBranchInfo("marikina");
}

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function applyRoleUi() {
  const isAdmin = currentRole === "admin";

  if (roleUserBtn) {
    roleUserBtn.classList.toggle("active", !isAdmin);
  }

  if (roleAdminBtn) {
    roleAdminBtn.classList.toggle("active", isAdmin);
  }

  if (form) {
    form.classList.toggle("admin-hidden", !isAdmin);
  }

  if (actionHead) {
    actionHead.classList.toggle("admin-hidden", !isAdmin);
  }

  if (roleDescription) {
    roleDescription.textContent = isAdmin
      ? "Admin: you can add, upload, and delete Talks and Sermons."
      : "Normal User: view-only access for Talks and Sermons list.";
  }
}

function render() {
  const items = loadItems();
  const isAdmin = currentRole === "admin";

  if (!items.length) {
    list.innerHTML = `
      <tr>
        <td colspan="${isAdmin ? 6 : 5}">No PDF entries yet.</td>
      </tr>
    `;
    return;
  }

  list.innerHTML = items
    .map((item, index) => {
      const date = item.date || "-";
      const actionCell = isAdmin
        ? `<td class="row-actions"><button type="button" data-index="${index}">Delete</button></td>`
        : "";

      return `
        <tr>
          <td>${escapeHtml(item.title)}</td>
          <td>${escapeHtml(item.category)}</td>
          <td>${escapeHtml(item.speaker || "-")}</td>
          <td>${escapeHtml(date)}</td>
          <td><a class="download-link" href="${item.url}" download="${escapeHtml(item.title)}.pdf" target="_blank" rel="noopener">Open PDF</a></td>
          ${actionCell}
        </tr>
      `;
    })
    .join("");
}

function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

if (roleUserBtn) {
  roleUserBtn.addEventListener("click", () => {
    currentRole = "user";
    saveRole(currentRole);
    applyRoleUi();
    render();
  });
}

if (roleAdminBtn) {
  roleAdminBtn.addEventListener("click", () => {
    currentRole = "admin";
    saveRole(currentRole);
    applyRoleUi();
    render();
  });
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (currentRole !== "admin") {
      alert("Only admin can add or upload Talks and Sermons.");
      return;
    }

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const speaker = document.getElementById("speaker").value.trim();
    const date = document.getElementById("date").value;
    const fileInput = document.getElementById("pdf-file");
    const linkInput = document.getElementById("pdf-link");
    const file = fileInput.files[0];
    const link = linkInput.value.trim();

    if (!title) {
      alert("Please enter a title.");
      return;
    }

    if (!file && !link) {
      alert("Please upload a PDF file or provide a PDF link.");
      return;
    }

    let url = link;

    if (file) {
      if (file.type !== "application/pdf") {
        alert("Only PDF files are allowed.");
        return;
      }

      try {
        url = await toDataUrl(file);
      } catch {
        alert("Could not read the PDF file.");
        return;
      }
    }

    const items = loadItems();
    items.unshift({
      title,
      category,
      speaker,
      date,
      url,
    });

    saveItems(items);
    form.reset();
    render();
  });
}

if (list) {
  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) {
      return;
    }

    if (currentRole !== "admin") {
      return;
    }

    const index = Number(target.dataset.index);
    if (Number.isNaN(index)) {
      return;
    }

    const items = loadItems();
    items.splice(index, 1);
    saveItems(items);
    render();
  });
}

if (clearAllButton) {
  clearAllButton.addEventListener("click", () => {
    if (currentRole !== "admin") {
      return;
    }

    const ok = confirm("Delete all downloadable forms entries?");
    if (!ok) {
      return;
    }

    localStorage.removeItem(STORAGE_KEY);
    render();
  });
}

setSlideBackgroundFallbacks();
setPastorImageFallbacks();
setupSlider();
setupBranchModule();
applyRoleUi();
render();
