
// ==========================================
// 1. LOGIN GATE
// ==========================================

const VALID_USER_ID = "shikhar";
const VALID_PASSWORD = "05122010";

const loginForm = document.getElementById("loginForm");
const loginOverlay = document.getElementById("loginOverlay");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const enteredUserId = document
        .getElementById("loginUserId")
        .value.trim()
        .toLowerCase();

    const enteredPassword =
        document.getElementById("loginPassword").value;

    if (
        enteredUserId === VALID_USER_ID &&
        enteredPassword === VALID_PASSWORD
    ) {
        document.body.classList.add("authenticated");
        loginOverlay.classList.add("login-hidden");

        loginError.textContent = "";
        loginForm.reset();
    } else {
        loginError.textContent =
            "Incorrect User ID or Password. Please try again.";

        document.getElementById("loginPassword").value = "";
        document.getElementById("loginPassword").focus();
    }
});


// ==========================================
// 2. PAGE ELEMENTS
// ==========================================

const openingPage = document.getElementById("openingPage");
const birthdayIntroPage = document.getElementById("birthdayIntroPage");
const memoryPage = document.getElementById("memoryPage");
const finalPage = document.getElementById("finalPage");

const envelope = document.getElementById("envelope");

const enterMemoriesBtn =
    document.getElementById("enterMemoriesBtn");

const showFinalBtn =
    document.getElementById("showFinalBtn");

const replayBtn =
    document.getElementById("replayBtn");


// ==========================================
// 3. PAGE NAVIGATION
// ==========================================

function showPage(page) {
    if (!page) return;

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    page.classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==========================================
// 4. SCRATCHABLE ENVELOPE TAPE
// ==========================================

const scratchCanvas = document.getElementById("scratchCanvas");
const ctx = scratchCanvas.getContext("2d");

const tapeSeal = document.querySelector(".tape-seal");
const tapeText = document.querySelector(".tape-text");

let isScratching = false;
let scratchFinished = false;


// Make sure ONLY the small tape is scratchable.
function positionTape() {
    tapeSeal.style.position = "absolute";
    tapeSeal.style.width = "150px";
    tapeSeal.style.height = "38px";
    tapeSeal.style.top = "50%";
    tapeSeal.style.left = "50%";
    tapeSeal.style.transform = "translate(-50%, -50%)";
    tapeSeal.style.zIndex = "8";
    tapeSeal.style.overflow = "hidden";

    scratchCanvas.style.position = "absolute";
    scratchCanvas.style.inset = "0";
    scratchCanvas.style.width = "100%";
    scratchCanvas.style.height = "100%";
    scratchCanvas.style.touchAction = "none";
}


// Prepare the scratchable surface.
function setupScratchCanvas() {
    const rect = scratchCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;

    scratchCanvas.width = rect.width * dpr;
    scratchCanvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.globalCompositeOperation = "source-over";

    // Base tape colour.
    ctx.fillStyle = "#87745c";
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Small texture details.
    for (let i = 0; i < 150; i++) {
        const x = Math.random() * rect.width;
        const y = Math.random() * rect.height;

        ctx.fillStyle = Math.random() > 0.5
            ? "rgba(255,255,255,0.12)"
            : "rgba(0,0,0,0.10)";

        ctx.fillRect(x, y, 2, 2);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(3, 3, rect.width - 6, rect.height - 6);
}


// Convert pointer position into canvas coordinates.
function getCanvasPosition(event) {
    const rect = scratchCanvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}


// Erase a small circular part of the tape.
function scratchAt(event) {
    const position = getCanvasPosition(event);

    ctx.globalCompositeOperation = "destination-out";

    ctx.beginPath();
    ctx.arc(position.x, position.y, 13, 0, Math.PI * 2);
    ctx.fill();
}


// Start scratching.
function startScratch(event) {
    if (scratchFinished) return;

    isScratching = true;

    scratchCanvas.setPointerCapture(event.pointerId);

    scratchAt(event);
}


// Continue scratching.
function moveScratch(event) {
    if (!isScratching || scratchFinished) return;

    scratchAt(event);

    checkScratchProgress();
}


// Stop scratching.
function stopScratch() {
    isScratching = false;
}


// Check how much of the tape has been scratched.
function checkScratchProgress() {
    const imageData = ctx.getImageData(
        0,
        0,
        scratchCanvas.width,
        scratchCanvas.height
    );

    const pixels = imageData.data;

    let transparentPixels = 0;
    let totalSamples = 0;

    // Check a sample of the pixels instead of every pixel.
    for (let i = 3; i < pixels.length; i += 40) {
        totalSamples++;

        if (pixels[i] < 100) {
            transparentPixels++;
        }
    }

    const percentage =
        (transparentPixels / totalSamples) * 100;

    if (percentage > 35) {
        finishEnvelopeScratch();
    }
}


// Reveal the birthday title screen.
function finishEnvelopeScratch() {
    if (scratchFinished) return;

    scratchFinished = true;

    scratchCanvas.style.transition = "opacity 0.6s ease";
    scratchCanvas.style.opacity = "0";

    tapeText.style.transition = "opacity 0.4s ease";
    tapeText.style.opacity = "0";

    envelope.classList.add("opened");

    window.setTimeout(() => {
        showPage(birthdayIntroPage);
    }, 850);
}


// Scratch events.
scratchCanvas.addEventListener("pointerdown", startScratch);
scratchCanvas.addEventListener("pointermove", moveScratch);
scratchCanvas.addEventListener("pointerup", stopScratch);
scratchCanvas.addEventListener("pointercancel", stopScratch);
scratchCanvas.addEventListener("lostpointercapture", stopScratch);


// ==========================================
// 5. BIRTHDAY TITLE -> MEMORY STORY
// ==========================================

enterMemoriesBtn.addEventListener("click", () => {
    showPage(memoryPage);
});


// ==========================================
// 6. IMAGE LOADING + PLACEHOLDERS
// ==========================================

const slides = Array.from(
    document.querySelectorAll(".photo-slide")
);

function setupImages() {
    slides.forEach(slide => {
        const image = slide.querySelector("img");
        const placeholder = slide.querySelector(".photo-placeholder");

        if (!image || !placeholder) return;

        function imageLoaded() {
            placeholder.style.display = "none";
        }

        function imageFailed() {
            placeholder.style.display = "flex";
        }

        image.addEventListener("load", imageLoaded);
        image.addEventListener("error", imageFailed);

        // Handle images that loaded before this function ran.
        if (image.complete) {
            if (image.naturalWidth > 0) {
                imageLoaded();
            } else {
                imageFailed();
            }
        }
    });
}


// ==========================================
// 7. INTERACTIVE PHOTO REVEALS
// ==========================================

const revealButtons = Array.from(
    document.querySelectorAll(".reveal-trigger")
);


function revealMemory(button) {
    const scene = button.closest(".reveal-scene");

    if (!scene || scene.classList.contains("is-open")) {
        return;
    }

    // Add the class that activates the reveal animation.
    scene.classList.add("is-open");

    button.setAttribute("aria-expanded", "true");
    button.textContent = "Memory revealed";
    button.disabled = true;
}


revealButtons.forEach(button => {
    button.addEventListener("click", () => {
        revealMemory(button);
    });
});


// ==========================================
// 8. SCROLL-BASED MEMORY PROGRESS
// ==========================================

const slideCounter = document.getElementById("slideCounter");
const progressBar = document.getElementById("progressBar");

const totalSlides = slides.length;

let currentSlide = 0;


function updateMemoryProgress() {
    if (!totalSlides) return;

    slideCounter.textContent =
        `${String(currentSlide + 1).padStart(2, "0")} / ${totalSlides}`;

    const progress =
        ((currentSlide + 1) / totalSlides) * 100;

    progressBar.style.width = `${progress}%`;
}


// Detect which photo is currently visible.
const memoryObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                currentSlide = Number(entry.target.dataset.index);
                updateMemoryProgress();
            }
        });
    },
    {
        threshold: 0.5
    }
);


// Observe every photo.
slides.forEach(slide => {
    memoryObserver.observe(slide);
});


// ==========================================
// 9. KEYBOARD NAVIGATION
// ==========================================

function scrollToMemory(index) {
    if (index < 0 || index >= totalSlides) return;

    slides[index].scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


document.addEventListener("keydown", event => {
    if (!memoryPage.classList.contains("active")) return;

    // Don't interfere with buttons or input fields.
    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.tagName === "BUTTON"
    ) {
        return;
    }

    if (
        event.key === "ArrowDown" ||
        event.key === "ArrowRight"
    ) {
        scrollToMemory(currentSlide + 1);
    }

    if (
        event.key === "ArrowUp" ||
        event.key === "ArrowLeft"
    ) {
        scrollToMemory(currentSlide - 1);
    }
});


// ==========================================
// 10. FINAL BIRTHDAY PAGE
// ==========================================

showFinalBtn.addEventListener("click", () => {
    showPage(finalPage);
});


// ==========================================
// 11. REPLAY THE EXPERIENCE
// ==========================================

replayBtn.addEventListener("click", () => {

    // Close all revealed photos.
    document.querySelectorAll(".reveal-scene").forEach(scene => {
        scene.classList.remove("is-open");
    });

    // Reset all reveal buttons.
    revealButtons.forEach(button => {
        button.disabled = false;
        button.setAttribute("aria-expanded", "false");

        // Restore the original button text from HTML.
        const originalText = button.dataset.originalText;

        if (originalText) {
            button.textContent = originalText;
        }
    });

    // Reset the envelope.
    scratchFinished = false;
    isScratching = false;

    scratchCanvas.style.transition = "none";
    scratchCanvas.style.opacity = "1";

    tapeText.style.transition = "none";
    tapeText.style.opacity = "1";

    envelope.classList.remove("opened");

    setupScratchCanvas();

    // Reset memory progress.
    currentSlide = 0;
    updateMemoryProgress();

    // Return to the opening page.
    showPage(openingPage);
});


// ==========================================
// 12. INITIALIZATION
// ==========================================

window.addEventListener("load", () => {
    positionTape();
    setupScratchCanvas();

    setupImages();

    // Save original button text for replay.
    revealButtons.forEach(button => {
        button.dataset.originalText = button.textContent;
    });

    updateMemoryProgress();
});


// Recalculate tape size if the screen changes.
window.addEventListener("resize", () => {
    if (!scratchFinished) {
        positionTape();
        setupScratchCanvas();
    }
});
