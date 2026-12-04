// Import Firebase SDK (Versi CDN agar jalan langsung di GitHub Pages)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, push, onChildAdded } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Konfigurasi Firebase Portofolio Zainal
const firebaseConfig = {
  apiKey: "AIzaSyACW0DTfTdqeMIRgIMuDzk6dWBjyW8J3nk",
  authDomain: "portofolio-zainal.firebaseapp.com",
  databaseURL: "https://portofolio-zainal-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "portofolio-zainal",
  storageBucket: "portofolio-zainal.firebasestorage.app",
  messagingSenderId: "819348647736",
  appId: "1:819348647736:web:07d78130887983e2a9dbcd"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const commentsRef = ref(db, "portfolio_comments");

document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const navIndicator = document.getElementById("navIndicator");
  const sections = document.querySelectorAll("header, section");
  const portfolioSection = document.getElementById("portfolio");
  const heroBg = document.getElementById("heroBg");
  const heroTitle = document.getElementById("heroTitle");

  // 1. Move Floating Navbar Indicator
  function moveIndicator(index) {
    const itemWidth = navItems[0].offsetWidth;
    navIndicator.style.transform = `translateX(${index * itemWidth}px)`;
    navItems.forEach((item, i) => {
      item.classList.toggle("active", i === index);
    });
  }

  navItems.forEach((item, index) => {
    item.addEventListener("click", () => moveIndicator(index));
  });

  // 2. Scroll Spy, Parallax Hero, & Auto Dark-to-Light Theme Switch
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;

    if (scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrollY * 0.35}px) scale(1.05)`;
      heroTitle.style.transform = `translateY(${scrollY * 0.2}px)`;
      heroTitle.style.opacity = `${1 - scrollY / 650}`;
    }

    const portfolioTop = portfolioSection.offsetTop - 220;
    if (scrollY >= portfolioTop) {
      document.body.classList.remove("dark-theme");
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
      document.body.classList.add("dark-theme");
    }

    let currentIndex = 0;
    sections.forEach((sec, idx) => {
      const top = sec.offsetTop - 260;
      if (scrollY >= top) {
        currentIndex = idx;
      }
    });
    moveIndicator(currentIndex);
  });

  // 3. Interactive X-Ray / Hover Effect on Profile Photo
  const xrayCard = document.getElementById("xrayCard");
  xrayCard.addEventListener("mousemove", (e) => {
    const rect = xrayCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    xrayCard.style.setProperty("--mx", `${x}px`);
    xrayCard.style.setProperty("--my", `${y}px`);
  });

  // 4. Portfolio Tabs & Interactive Folder Click
  const pTabs = document.querySelectorAll(".p-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const folderCards = document.querySelectorAll(".folder-card");

  function activatePortfolioTab(targetName) {
    pTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === targetName);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${targetName}`);
    });
  }

  pTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activatePortfolioTab(tab.dataset.tab);
    });
  });

  folderCards.forEach((folder) => {
    folder.addEventListener("click", () => {
      const target = folder.dataset.target;
      activatePortfolioTab(target);
      portfolioSection.scrollIntoView({ behavior: "smooth" });
    });
  });

  // 5. Scroll Reveal Animation
  const revealEls = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // 6. Contact Form Handler (Direct ke WhatsApp)
  const contactForm = document.getElementById("contactForm");
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const msg = document.getElementById("senderMsg").value.trim();

    // Ganti dengan nomor WhatsApp kamu (diawali kode negara 62 tanpa tanda + atau 0)
    const nomorWA = "6281234567890";

    const teksWA = `Halo Zainal, saya *${name}* (${email}) dari website portofolio.\n\n*Pesan:*\n${msg}`;
    const urlWA = `https://wa.me/${6285724046942}?text=${encodeURIComponent(teksWA)}`;

    window.open(urlWA, "_blank");
    contactForm.reset();
  });

  // 7. REAL-TIME COMMENT SYSTEM (FIREBASE)
  const commentForm = document.getElementById("commentForm");
  const commentList = document.getElementById("commentList");
  const commentCount = document.getElementById("commentCount");

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function appendCommentToUI(name, text, date) {
    const item = document.createElement("div");
    item.className = "comment-item";
    const initial = name.charAt(0).toUpperCase();
    item.innerHTML = `
      <div class="c-avatar">${escapeHTML(initial)}</div>
      <div class="c-content">
        <div class="c-head">
          <strong>${escapeHTML(name)}</strong>
          <span>${escapeHTML(date)}</span>
        </div>
        <p>${escapeHTML(text)}</p>
      </div>
    `;
    commentList.prepend(item);
    commentCount.textContent = commentList.children.length;
  }

  // Dengarkan komentar baru secara real-time dari server
  onChildAdded(commentsRef, (snapshot) => {
    const data = snapshot.val();
    if (data && data.name && data.text) {
      appendCommentToUI(data.name, data.text, data.date || "Baru saja");
    }
  });

  // Kirim komentar baru ke Firebase
  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("commentName").value.trim();
    const text = document.getElementById("commentText").value.trim();
    if (!name || !text) return;

    const date = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

    push(commentsRef, {
      name: name,
      text: text,
      date: date,
      timestamp: Date.now()
    });

    commentForm.reset();
  });
});

// Modal Functions
window.openModal = function(title, desc) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalDesc").textContent = desc;
  document.getElementById("detailModal").classList.add("show");
};

window.closeModal = function() {
  document.getElementById("detailModal").classList.remove("show");
};