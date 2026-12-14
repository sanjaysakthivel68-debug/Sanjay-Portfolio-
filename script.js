
// ================= PORTFOLIO REPOSITORY SETTINGS =================
// The folder links supplied for this project point to this exact commit.
// Using the commit SHA keeps the portfolio assets stable if the branch changes.
const REPOSITORY_OWNER = "sanjaysakthivel68-debug";
const REPOSITORY_NAME = "Sanjay-Portfolio-";
const REPOSITORY_COMMIT = "26c823f69a7f06eb165198d1244dac4c1aa00979";

const PORTFOLIO_FOLDERS = [
  {
    path: "assets/thumbnails/",
    category: "thumbnail",
    title: "Thumbnail Design",
    description: "YouTube Thumbnail",
    code: "T"
  },
  {
    path: "assets/social-media/",
    category: "social-media",
    title: "Social Media Design",
    description: "Social Media Creative",
    code: "S"
  },
  {
    path: "assets/ad-campaign/",
    category: "ad-campaign",
    title: "Ad Campaign Design",
    description: "Advertising Creative",
    code: "A"
  }
];


// ================= SMOOTH NAVIGATION =================
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", function (event) {
    const selector = this.getAttribute("href");
    if (!selector || selector === "#") return;

    const target = document.querySelector(selector);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});


// ================= PORTFOLIO FILTER =================
const projectsContainer = document.querySelector("#projects");
const filterButtons = document.querySelectorAll(".portfolio-tabs button");

function applyPortfolioFilter(filter) {
  const cards = document.querySelectorAll(".project-card");

  cards.forEach(card => {
    const matches = filter === "all" || card.dataset.category === filter;
    card.hidden = !matches;
  });
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    applyPortfolioFilter(button.dataset.filter || "all");
  });
});


// ================= LOAD PORTFOLIO IMAGES =================
function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

function createProjectCard(file, folder, index) {
  const card = document.createElement("article");
  card.className = `project-card image-card ${folder.category}-card`;
  card.dataset.category = folder.category;

  const imageWrap = document.createElement("div");
  imageWrap.className = "project-image";

  const image = document.createElement("img");
  image.src = file.imageUrl;
  image.alt = `${folder.title} ${index + 1}`;
  image.loading = "lazy";
  image.decoding = "async";

  image.addEventListener("error", () => {
    card.remove();
  }, { once: true });

  imageWrap.appendChild(image);

  const meta = document.createElement("div");
  meta.className = "project-meta";

  const number = document.createElement("span");
  number.className = "project-number";
  number.textContent = `${folder.code} / ${String(index + 1).padStart(2, "0")}`;

  const type = document.createElement("span");
  type.className = "project-type";
  type.textContent = folder.category.replace("-", " ").toUpperCase();

  meta.append(number, type);

  const heading = document.createElement("h3");
  heading.textContent = folder.title;

  const description = document.createElement("p");
  description.textContent = folder.description;

  card.append(imageWrap, meta, heading, description);
  return card;
}

async function loadPortfolioImages() {
  if (!projectsContainer) return;

  const loadingMessage = document.querySelector("#project-loading");
  const apiBase =
    `https://api.github.com/repos/${REPOSITORY_OWNER}/${REPOSITORY_NAME}`;

  try {
    // Resolve the commit first, then request its Git tree by the actual tree SHA.
    const commitResponse = await fetch(`${apiBase}/commits/${REPOSITORY_COMMIT}`, {
      headers: { Accept: "application/vnd.github+json" }
    });

    if (!commitResponse.ok) {
      throw new Error(`GitHub commit lookup returned ${commitResponse.status}`);
    }

    const commitData = await commitResponse.json();
    const treeSha = commitData.commit?.tree?.sha;
    if (!treeSha) throw new Error("The repository tree SHA was unavailable.");

    const treeResponse = await fetch(`${apiBase}/git/trees/${treeSha}?recursive=1`, {
      headers: { Accept: "application/vnd.github+json" }
    });

    if (!treeResponse.ok) {
      throw new Error(`GitHub tree lookup returned ${treeResponse.status}`);
    }

    const repositoryTree = await treeResponse.json();

    if (!Array.isArray(repositoryTree.tree)) {
      throw new Error("The repository file list was unavailable.");
    }

    let loadedCount = 0;

    PORTFOLIO_FOLDERS.forEach(folder => {
      const imageFiles = repositoryTree.tree
        .filter(item => {
          if (item.type !== "blob" || !item.path.startsWith(folder.path)) return false;
          return /\.(avif|gif|jpe?g|png|webp)$/i.test(item.path);
        })
        .sort((a, b) => naturalSort(a.path, b.path));

      imageFiles.forEach((file, index) => {
        const encodedPath = file.path
          .split("/")
          .map(part => encodeURIComponent(part))
          .join("/");

        const imageUrl =
          `https://raw.githubusercontent.com/${REPOSITORY_OWNER}/` +
          `${REPOSITORY_NAME}/${REPOSITORY_COMMIT}/${encodedPath}`;

        projectsContainer.appendChild(
          createProjectCard({ ...file, imageUrl }, folder, index)
        );
        loadedCount += 1;
      });
    });

    if (loadingMessage) loadingMessage.remove();

    if (loadedCount === 0) {
      showPortfolioMessage("No image files were found in the three portfolio folders.");
    }

    const activeFilter =
      document.querySelector(".portfolio-tabs button.active")?.dataset.filter || "all";
    applyPortfolioFilter(activeFilter);

  } catch (error) {
    console.error("Portfolio images could not be loaded:", error);
    if (loadingMessage) {
      loadingMessage.textContent =
        "Project images could not be loaded right now. Please refresh the page or check the GitHub folder links.";
      loadingMessage.classList.add("project-load-error");
    }
  }
}

function showPortfolioMessage(message) {
  if (!projectsContainer) return;
  const note = document.createElement("p");
  note.className = "project-empty-message";
  note.textContent = message;
  projectsContainer.appendChild(note);
}

loadPortfolioImages();


// ================= SCROLL REVEAL =================
const sections = document.querySelectorAll(".section");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sections.forEach(section => observer.observe(section));
}


// ================= VIDEO CONTROL =================
// Pause other videos when one video starts playing.
const videos = document.querySelectorAll("video");

videos.forEach(video => {
  video.addEventListener("play", () => {
    videos.forEach(otherVideo => {
      if (otherVideo !== video) video.pause();
    });
  });
});


// ================= CURRENT YEAR =================
const copyright = document.querySelector(".copyright");

if (copyright) {
  copyright.textContent =
    `© ${new Date().getFullYear()} Sanjay Portfolio • All rights reserved.`;
}


// NOTE: The contact form is intentionally not intercepted here.
// Its native POST request goes directly to the Formspree endpoint in index.html.
      
