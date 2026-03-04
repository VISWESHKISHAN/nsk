const videoGrid = document.getElementById("videoGrid");
const menuBtn = document.getElementById("menuBtn");
const siteNav = document.getElementById("siteNav");
const year = document.getElementById("year");

const fallbackMediaFiles = [
  "assets/nsk1.mp4",
  "assets/nsk2.mp4",
  "assets/nsk3.mp4",
  "assets/nsk4.mp4"
];

const descriptions = {
  "nsk1.mp4": "2D animation sample showcasing timing and scene continuity.",
  "nsk2.mp4": "Character-driven scene focused on expressive movement and acting.",
  "nsk3.mp4": "2D content creation sample showing visual storytelling flow.",
  "nsk4.mp4": "Featured Work: Rigging Hand using Bone in Moho Pro 14."
};

function fileNameFromPath(path) {
  const parts = path.split("/");
  return parts[parts.length - 1];
}

function titleFromFile(fileName) {
  return fileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

async function detectVideoFiles() {
  // Auto-detect files from /assets when server directory listing is enabled.
  try {
    const response = await fetch("assets/");
    if (!response.ok) {
      throw new Error("Directory listing unavailable");
    }

    const html = await response.text();
    const matches = [...html.matchAll(/href=["']([^"']+\.(?:mp4|webm|ogg))["']/gi)];
    const files = matches
      .map((match) => match[1].replace(/^\.\//, "").replace(/^\/+/, ""))
      .map((file) => (file.startsWith("assets/") ? file : `assets/${file}`));

    return [...new Set(files)];
  } catch (error) {
    return fallbackMediaFiles;
  }
}

async function buildShowreel() {
  if (!videoGrid) {
    return;
  }

  const mediaFiles = await detectVideoFiles();

  if (!mediaFiles.length) {
    videoGrid.innerHTML = "<p>No videos found in /assets.</p>";
    return;
  }

  const featuredName = "nsk4.mp4";
  const ordered = [...mediaFiles].sort((a, b) => {
    const aName = fileNameFromPath(a);
    const bName = fileNameFromPath(b);
    if (aName === featuredName) return -1;
    if (bName === featuredName) return 1;
    return aName.localeCompare(bName);
  });

  ordered.forEach((file) => {
    const fileName = fileNameFromPath(file);
    const card = document.createElement("article");
    card.className = "video-card";

    if (fileName === featuredName) {
      card.classList.add("featured");
    }

    const tag = fileName === featuredName ? '<span class="badge">Featured Work</span>' : "";
    const title = fileName === featuredName ? "Rigging Hand using Bone" : titleFromFile(fileName);
    const description = descriptions[fileName] || "2D animation showreel clip.";

    card.innerHTML = `
      <video controls preload="metadata">
        <source src="${file}" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div class="video-meta">
        ${tag}
        <h3>${title}</h3>
        <p>${description}</p>
      </div>
    `;

    videoGrid.appendChild(card);
  });
}

function setupMenu() {
  if (!menuBtn || !siteNav) {
    return;
  }

  menuBtn.addEventListener("click", () => {
    siteNav.classList.toggle("open");
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
    });
  });
}

function setupReveal() {
  const reveals = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -60px 0px"
    }
  );

  reveals.forEach((el) => observer.observe(el));
}

year.textContent = new Date().getFullYear();
buildShowreel();
setupMenu();
setupReveal();
