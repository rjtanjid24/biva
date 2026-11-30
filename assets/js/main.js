// Designer & Developer Credit: RST Multimedia

let currentLang = localStorage.getItem("biva_lang") || "bn";
let activeArticleFilter = "all";
let currentAwardSlide = 0;
let currentGalleryIndex = 0;

function getUI() {
    return UI_TEXT[currentLang] || UI_TEXT.bn;
}

function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("biva_lang", lang);
    document.documentElement.lang = lang;
    document.title = getUI().pageTitle;

    const langToggle = document.getElementById("lang-toggle");
    if (langToggle) langToggle.textContent = getUI().langBtn;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const keys = el.getAttribute("data-i18n").split(".");
        let val = getUI();
        for (const k of keys) val = val?.[k];
        if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
        const keys = el.getAttribute("data-i18n-html").split(".");
        let val = getUI();
        for (const k of keys) val = val?.[k];
        if (typeof val === "string") el.innerHTML = val;
    });

    renderAffiliations();
    renderVoiceSamples();
    renderWritingFilters();
    renderArticles();
    renderGallerySlideshow();
    renderAwards();
    renderFeedback();
}

function renderAffiliations() {
    const container = document.getElementById("affiliations-list");
    if (!container) return;

    container.innerHTML = AFFILIATIONS_DATA.map(
        (item) => `
        <div class="flex items-center gap-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-brand/60 transition">
            <div class="w-12 h-12 rounded-xl bg-white border border-slate-200/70 flex items-center justify-center shrink-0 overflow-hidden">
                <img src="${item.logo}" alt="${item.title[currentLang]}" loading="lazy" class="w-9 h-9 object-contain"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <span class="hidden w-full h-full items-center justify-center ${item.accent}">
                    <i class="${item.icon} text-lg"></i>
                </span>
            </div>
            <div class="min-w-0">
                <h5 class="font-bold text-slate-900 text-sm sm:text-base leading-snug">${item.title[currentLang]}</h5>
                <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${item.subtitle[currentLang]}</p>
            </div>
        </div>
    `
    ).join("");
}

function formatTime(sec) {
    if (isNaN(sec) || !isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" + s : s}`;
}

function renderVoiceSamples() {
    const container = document.getElementById("voice-samples-grid");
    if (!container) return;

    container.innerHTML = VOICE_SAMPLES_DATA.map(
        (item) => `
        <div class="border border-slate-200/90 rounded-2xl p-5 sm:p-6 hover:shadow-md transition bg-slate-50/70 flex flex-col justify-between gap-4">
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3.5">
                    <button type="button" onclick="toggleAudio('${item.id}')" class="w-11 h-11 bg-white rounded-full flex items-center justify-center ${item.color} text-base shadow-xs hover:bg-slate-900 hover:text-white transition cursor-pointer shrink-0">
                        <i id="icon-${item.id}" class="fas fa-play"></i>
                    </button>
                    <div>
                        <h3 class="font-bold text-base sm:text-lg text-slate-900">${item.title[currentLang]}</h3>
                        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${item.tagline[currentLang]}</p>
                    </div>
                </div>
                <span class="w-9 h-9 rounded-lg bg-white border border-slate-200/70 flex items-center justify-center ${item.color} text-sm shrink-0">
                    <i class="${item.icon}"></i>
                </span>
            </div>

            <audio id="audio-${item.id}" src="${item.src}" preload="none"></audio>

            <div class="space-y-2 pt-1">
                <div class="w-full bg-slate-200 rounded-full h-1.5 cursor-pointer" onclick="seekAudio(event, '${item.id}')">
                    <div id="bar-${item.id}" class="${item.barColor} h-1.5 rounded-full transition-all duration-100" style="width: 0%"></div>
                </div>
                <div class="flex justify-between text-xs font-mono text-slate-500">
                    <span id="curr-${item.id}">0:00</span>
                    <span id="dur-${item.id}">0:00</span>
                </div>
            </div>
        </div>
    `
    ).join("");

    VOICE_SAMPLES_DATA.forEach((item) => {
        const audio = document.getElementById(`audio-${item.id}`);
        if (!audio) return;

        audio.addEventListener("loadedmetadata", () => {
            const durEl = document.getElementById(`dur-${item.id}`);
            if (durEl) durEl.textContent = formatTime(audio.duration);
        });

        audio.addEventListener("timeupdate", () => {
            const currEl = document.getElementById(`curr-${item.id}`);
            const barEl = document.getElementById(`bar-${item.id}`);
            if (currEl) currEl.textContent = formatTime(audio.currentTime);
            if (barEl && audio.duration > 0) {
                barEl.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
            }
        });

        audio.addEventListener("ended", () => {
            const iconEl = document.getElementById(`icon-${item.id}`);
            const barEl = document.getElementById(`bar-${item.id}`);
            const currEl = document.getElementById(`curr-${item.id}`);
            if (iconEl) iconEl.className = "fas fa-play";
            if (barEl) barEl.style.width = "0%";
            if (currEl) currEl.textContent = "0:00";
        });
    });
}

function toggleAudio(id) {
    const targetAudio = document.getElementById(`audio-${id}`);
    const targetIcon = document.getElementById(`icon-${id}`);
    if (!targetAudio) return;

    document.querySelectorAll("audio").forEach((el) => {
        if (el.id !== `audio-${id}`) {
            el.pause();
            const otherId = el.id.replace("audio-", "");
            const otherIcon = document.getElementById(`icon-${otherId}`);
            if (otherIcon) otherIcon.className = "fas fa-play";
        }
    });

    if (targetAudio.paused) {
        if (targetAudio.readyState === 0) targetAudio.load();
        targetAudio.play().catch(() => {});
        if (targetIcon) targetIcon.className = "fas fa-pause";
    } else {
        targetAudio.pause();
        if (targetIcon) targetIcon.className = "fas fa-play";
    }
}

function seekAudio(event, id) {
    const audio = document.getElementById(`audio-${id}`);
    if (!audio || !audio.duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    audio.currentTime = Math.max(0, Math.min(1, clickX / rect.width)) * audio.duration;
}

function renderWritingFilters() {
    const container = document.getElementById("writing-filters");
    if (!container) return;

    const filters = getUI().writing.filters;
    const keys = ["all", "travel", "recipe", "lifestyle"];

    container.innerHTML = keys
        .map(
            (key) => `
        <button type="button" onclick="setArticleFilter('${key}')"
            class="filter-btn ${activeArticleFilter === key ? "active" : ""} px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:border-brand transition cursor-pointer">
            ${filters[key]}
        </button>
    `
        )
        .join("");
}

function setArticleFilter(category) {
    activeArticleFilter = category;
    renderWritingFilters();
    renderArticles();
}

function buildSlideArticleCard(art) {
    return `
        <article class="writing-extra-card bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-2xs hover:shadow-md transition flex flex-col">
            <a href="${art.url}" target="_blank" rel="noopener noreferrer" class="block h-44 bg-slate-100 overflow-hidden">
                <img src="${art.image}" alt="${art.title[currentLang]}" loading="lazy"
                     class="w-full h-full object-cover hover:scale-105 transition duration-500"
                     onerror="this.parentElement.innerHTML='<div class='w-full h-full flex items-center justify-center text-slate-400 bg-slate-100'><i class='fas fa-newspaper text-xl'></i></div>';">
            </a>
            <div class="p-5 flex flex-col justify-between gap-3 flex-grow">
                <div class="space-y-2">
                    <div class="flex items-center justify-between text-xs font-semibold">
                        <span class="px-2.5 py-0.5 rounded-full bg-rose-50 text-brand">${art.tag[currentLang]}</span>
                        <span class="text-slate-400">${art.source[currentLang]}</span>
                    </div>
                    <h3 class="font-bold text-base text-slate-900 leading-snug">
                        <a href="${art.url}" target="_blank" rel="noopener noreferrer" class="hover:text-brand transition">
                            ${art.title[currentLang]}
                        </a>
                    </h3>
                </div>
                <div class="pt-1">
                    <a href="${art.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-brand-dark transition">
                        <span>${getUI().writing.readMore}</span>
                        <i class="fas fa-arrow-up-right-from-square text-[11px]"></i>
                    </a>
                </div>
            </div>
        </article>
    `;
}

function renderArticles() {
    const extraTrack = document.getElementById("writing-extra-track");
    if (!extraTrack) return;

    const list =
        activeArticleFilter === "all"
            ? ARTICLES_DATA
            : ARTICLES_DATA.filter((a) => a.category === activeArticleFilter);

    extraTrack.innerHTML = list.map(buildSlideArticleCard).join("");
    extraTrack.scrollLeft = 0;
}

function slideExtraArticles(direction) {
    const track = document.getElementById("writing-extra-track");
    if (!track) return;
    track.scrollBy({ left: direction * 340, behavior: "smooth" });
}

function renderGallerySlideshow() {
    const mainBox = document.getElementById("gallery-main-slide");
    const thumbsBox = document.getElementById("gallery-thumbs");
    if (!mainBox || !thumbsBox || GALLERY_PHOTOS_DATA.length === 0) return;

    currentGalleryIndex = ((currentGalleryIndex % GALLERY_PHOTOS_DATA.length) + GALLERY_PHOTOS_DATA.length) % GALLERY_PHOTOS_DATA.length;
    const activePhoto = GALLERY_PHOTOS_DATA[currentGalleryIndex];

    mainBox.innerHTML = `
        <div class="relative h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden bg-slate-200 border border-slate-200/80 shadow-xs">
            <img src="${activePhoto.src}" alt="${activePhoto.caption[currentLang]}"
                 class="w-full h-full object-cover transition duration-500"
                 onerror="this.parentElement.innerHTML='<div class='w-full h-full flex flex-col items-center justify-center text-slate-500 gap-2 p-4 text-center'><i class='fas fa-image text-2xl'></i><span class='text-xs'>${activePhoto.src}</span></div>';">
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-5">
                <span class="text-white font-semibold text-sm sm:text-base">${activePhoto.caption[currentLang]}</span>
                <span class="text-white/80 text-xs font-mono">${currentGalleryIndex + 1} / ${GALLERY_PHOTOS_DATA.length}</span>
            </div>
        </div>
    `;

    const thumbCount = Math.min(3, GALLERY_PHOTOS_DATA.length);
    const thumbItems = [];
    for (let i = 1; i <= thumbCount; i++) {
        const idx = (currentGalleryIndex + i) % GALLERY_PHOTOS_DATA.length;
        thumbItems.push({ photo: GALLERY_PHOTOS_DATA[idx], idx });
    }

    thumbsBox.innerHTML = thumbItems
        .map(
            ({ photo, idx }) => `
        <button type="button" onclick="selectGalleryPhoto(${idx})"
            class="group relative h-24 sm:h-28 rounded-xl overflow-hidden bg-slate-200 border border-slate-200/80 hover:border-brand transition text-left cursor-pointer">
            <img src="${photo.src}" alt="${photo.caption[currentLang]}" loading="lazy"
                 class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                 onerror="this.parentElement.innerHTML='<div class='w-full h-full flex items-center justify-center text-slate-400 text-xs p-2 text-center'>${photo.caption[currentLang]}</div>';">
            <div class="absolute inset-0 bg-black/45 flex items-end p-2">
                <span class="text-white text-[11px] font-medium truncate">${photo.caption[currentLang]}</span>
            </div>
        </button>
    `
        )
        .join("");
}

function selectGalleryPhoto(index) {
    currentGalleryIndex = index;
    renderGallerySlideshow();
}

function stepGalleryPhoto(delta) {
    currentGalleryIndex += delta;
    renderGallerySlideshow();
}

function getAwardsPerView() {
    return window.innerWidth >= 768 ? 3 : 1;
}

function renderAwards() {
    const track = document.getElementById("carouselTrack");
    if (!track) return;

    track.innerHTML = AWARDS_DATA.map(
        (aw) => `
        <div class="award-slide">
            <div class="bg-slate-50/80 rounded-2xl overflow-hidden border border-slate-200/80 h-full flex flex-col">
                <div class="h-52 bg-slate-200 overflow-hidden">
                    <img src="${aw.src}" alt="${aw.title[currentLang]}" loading="lazy"
                         class="w-full h-full object-cover transition duration-500 hover:scale-105"
                         onerror="this.parentElement.innerHTML='<div class='w-full h-full flex items-center justify-center text-slate-400'><i class='fas fa-award text-2xl'></i></div>';">
                </div>
                <div class="p-5 bg-white flex-grow">
                    <div class="w-10 h-1 ${aw.barColor} mb-3 rounded-full"></div>
                    <h3 class="text-slate-900 text-lg font-bold">${aw.title[currentLang]}</h3>
                    <p class="text-slate-600 text-sm mt-1">${aw.org[currentLang]}</p>
                </div>
            </div>
        </div>
    `
    ).join("");

    currentAwardSlide = 0;
    setupAwardPagination();
    goToAwardSlide(0);
}

function setupAwardPagination() {
    const pagination = document.getElementById("carouselPagination");
    if (!pagination) return;

    const totalPages = Math.ceil(AWARDS_DATA.length / getAwardsPerView());
    pagination.innerHTML = "";

    for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement("span");
        dot.className = `award-dot ${i === currentAwardSlide ? "active" : ""}`;
        dot.addEventListener("click", () => goToAwardSlide(i));
        pagination.appendChild(dot);
    }
}

function goToAwardSlide(index) {
    const track = document.getElementById("carouselTrack");
    const pagination = document.getElementById("carouselPagination");
    if (!track) return;

    const totalPages = Math.max(1, Math.ceil(AWARDS_DATA.length / getAwardsPerView()));
    currentAwardSlide = ((index % totalPages) + totalPages) % totalPages;
    track.style.transform = `translateX(-${currentAwardSlide * 100}%)`;

    if (pagination) {
        pagination.querySelectorAll(".award-dot").forEach((dot, idx) => {
            dot.classList.toggle("active", idx === currentAwardSlide);
        });
    }
}

function renderFeedback() {
    const grid = document.getElementById("testimonials-grid");
    if (!grid) return;

    grid.innerHTML = FEEDBACK_DATA.map(
        (item) => `
        <div class="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
            <div>
                <div class="text-brand mb-3 opacity-35">
                    <i class="fas fa-quote-left text-2xl"></i>
                </div>
                <p class="text-slate-600 italic leading-relaxed mb-6 text-sm sm:text-[15px]">
                    "${item.quote[currentLang]}"
                </p>
            </div>
            <div class="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                <div class="w-11 h-11 rounded-full ${item.iconBg} flex items-center justify-center shrink-0">
                    <i class="${item.icon}"></i>
                </div>
                <div>
                    <h4 class="font-bold text-slate-900 text-sm">${item.name[currentLang]}</h4>
                    <p class="text-xs text-brand font-medium">${item.role[currentLang]}</p>
                    ${item.org[currentLang] ? `<p class="text-[11px] text-slate-400">${item.org[currentLang]}</p>` : ""}
                </div>
            </div>
        </div>
    `
    ).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
        langBtn.addEventListener("click", () => {
            applyLanguage(currentLang === "bn" ? "en" : "bn");
        });
    }

    const menuBtn = document.getElementById("mobile-menu-button");
    const mobileMenu = document.getElementById("mobile-menu");
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("hidden");
        });
        mobileMenu.querySelectorAll("a").forEach((a) => {
            a.addEventListener("click", () => mobileMenu.classList.add("hidden"));
        });
    }

    const prevBtn = document.getElementById("prevSlide");
    const nextBtn = document.getElementById("nextSlide");
    if (prevBtn) prevBtn.addEventListener("click", () => goToAwardSlide(currentAwardSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToAwardSlide(currentAwardSlide + 1));

    const prevGalleryBtn = document.getElementById("prevGallery");
    const nextGalleryBtn = document.getElementById("nextGallery");
    if (prevGalleryBtn) prevGalleryBtn.addEventListener("click", () => stepGalleryPhoto(-1));
    if (nextGalleryBtn) nextGalleryBtn.addEventListener("click", () => stepGalleryPhoto(1));

    const backToTopBtn = document.getElementById("backToTop");
    if (backToTopBtn) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 360) {
                backToTopBtn.classList.remove("opacity-0", "pointer-events-none", "translate-y-3");
            } else {
                backToTopBtn.classList.add("opacity-0", "pointer-events-none", "translate-y-3");
            }
        });
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    window.addEventListener("resize", () => {
        setupAwardPagination();
        goToAwardSlide(0);
    });

    setInterval(() => stepGalleryPhoto(1), 5000);
    setInterval(() => goToAwardSlide(currentAwardSlide + 1), 5500);

    applyLanguage(currentLang);
});
