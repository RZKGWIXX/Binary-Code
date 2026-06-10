const revealElements = document.querySelectorAll(".reveal-on-scroll");

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
            }
        });
    },
    {
        threshold: 0.2,
    }
);

revealElements.forEach((element) => {
    revealObserver.observe(element);
});

const binaryStream = document.querySelector(".binary-stream");

function createBinaryLine(length) {
    return Array.from({ length }, () => Math.round(Math.random())).join("");
}

function getBinaryGridSize() {
    const streamStyles = getComputedStyle(binaryStream);
    const fontSize = parseFloat(streamStyles.fontSize);
    const rowGap = parseFloat(streamStyles.rowGap) || 0;
    const measure = document.createElement("span");

    measure.textContent = "0";
    measure.style.position = "absolute";
    measure.style.visibility = "hidden";
    measure.style.fontFamily = streamStyles.fontFamily;
    measure.style.fontSize = streamStyles.fontSize;
    measure.style.fontWeight = streamStyles.fontWeight;
    measure.style.letterSpacing = streamStyles.letterSpacing;
    document.body.appendChild(measure);

    const characterWidth = measure.getBoundingClientRect().width || fontSize * 0.62;
    measure.remove();

    return {
        lineLength: Math.max(1, Math.floor(binaryStream.clientWidth / characterWidth)),
        lineCount: Math.max(1, Math.floor((binaryStream.clientHeight + rowGap) / (fontSize + rowGap))),
    };
}

function fillBinaryStream() {
    if (!binaryStream) {
        return;
    }

    const { lineLength, lineCount } = getBinaryGridSize();

    binaryStream.innerHTML = "";

    for (let index = 0; index < lineCount; index += 1) {
        const row = document.createElement("span");
        row.className = "binary-row";
        row.textContent = createBinaryLine(lineLength);
        row.style.setProperty("--row-opacity", 0.78 + Math.random() * 0.22);
        row.style.setProperty("--row-blur", "0px");
        binaryStream.appendChild(row);
    }
}

function animateBinaryStream() {
    if (!binaryStream) {
        return;
    }

    const rows = [...binaryStream.querySelectorAll(".binary-row")];

    rows.forEach((row) => {
        const currentLine = row.textContent;
        const nextLine = currentLine
            .split("")
            .map((bit) => (Math.random() > 0.42 ? bit : Number(!Number(bit))))
            .join("");

        row.textContent = nextLine;
    });
}

fillBinaryStream();
setInterval(animateBinaryStream, 55);

window.addEventListener("resize", fillBinaryStream);

if (document.fonts) {
    document.fonts.ready.then(fillBinaryStream);
}

const titlesSection = document.querySelector(".container-titles");
const titleSteps = document.querySelectorAll(".container-titles .title-step");
const titlesBinaryBg = document.querySelector(".titles-binary-bg");

function createTitlesBinaryLine(length) {
    return Array.from({ length }, () => Math.round(Math.random())).join("");
}

function getTitlesBinaryLineLength() {
    const bgStyles = getComputedStyle(titlesBinaryBg);
    const fontSize = parseFloat(bgStyles.fontSize);
    const measure = document.createElement("span");

    measure.textContent = "0";
    measure.style.position = "absolute";
    measure.style.visibility = "hidden";
    measure.style.fontFamily = bgStyles.fontFamily;
    measure.style.fontSize = bgStyles.fontSize;
    measure.style.fontWeight = bgStyles.fontWeight;
    document.body.appendChild(measure);

    const characterWidth = measure.getBoundingClientRect().width || fontSize * 0.62;
    measure.remove();

    return Math.ceil(titlesBinaryBg.clientWidth / characterWidth) + 6;
}

function fillTitlesBinaryBg() {
    if (!titlesBinaryBg) {
        return;
    }

    const lineLength = getTitlesBinaryLineLength();
    const lineCount = 4;

    titlesBinaryBg.innerHTML = "";

    for (let index = 0; index < lineCount; index += 1) {
        const row = document.createElement("span");
        row.className = "titles-binary-row";
        row.textContent = createTitlesBinaryLine(lineLength);
        titlesBinaryBg.appendChild(row);
    }
}

function animateTitlesBinaryBg() {
    if (!titlesBinaryBg) {
        return;
    }

    titlesBinaryBg.querySelectorAll(".titles-binary-row").forEach((row) => {
        row.textContent = createTitlesBinaryLine(row.textContent.length);
    });
}

fillTitlesBinaryBg();
setInterval(animateTitlesBinaryBg, 110);
window.addEventListener("resize", fillTitlesBinaryBg);

if (titlesSection) {
    const titlesObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                titleSteps.forEach((step, index) => {
                    setTimeout(() => {
                        step.classList.add("is-visible");
                    }, index * 380);
                });

                setTimeout(() => {
                    titlesBinaryBg?.classList.add("is-visible");
                }, titleSteps.length * 380 + 120);

                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.35,
        }
    );

    titlesObserver.observe(titlesSection);
}

class SmoothWheelScroll {
    constructor({ lerp = 0.1, wheelMultiplier = 1 } = {}) {
        this.lerp = lerp;
        this.wheelMultiplier = wheelMultiplier;
        this.targetScroll = window.scrollY;
        this.frame = null;
        this.isAnimating = false;

        window.addEventListener("wheel", this.onWheel, { passive: false });
        window.addEventListener("resize", this.onResize);
        window.addEventListener("scroll", this.onNativeScroll);
    }

    clampScroll(value) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        return Math.max(0, Math.min(maxScroll, value));
    }

    getWheelDelta(event) {
        if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
            return event.deltaY * 16;
        }

        if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
            return event.deltaY * window.innerHeight;
        }

        return event.deltaY;
    }

    animate = () => {
        const distance = this.targetScroll - window.scrollY;

        if (Math.abs(distance) < 0.5) {
            window.scrollTo(0, this.targetScroll);
            this.frame = null;
            this.isAnimating = false;
            return;
        }

        window.scrollTo(0, window.scrollY + distance * this.lerp);
        this.frame = requestAnimationFrame(this.animate);
    };

    onWheel = (event) => {
        if (event.ctrlKey) {
            return;
        }

        event.preventDefault();

        this.targetScroll = this.clampScroll(
            this.targetScroll + this.getWheelDelta(event) * this.wheelMultiplier
        );

        if (!this.frame) {
            this.isAnimating = true;
            this.frame = requestAnimationFrame(this.animate);
        }
    };

    onResize = () => {
        this.targetScroll = this.clampScroll(window.scrollY);
    };

    onNativeScroll = () => {
        if (!this.isAnimating) {
            this.targetScroll = window.scrollY;
        }
    };
}

const LenisConstructor = globalThis.Lenis;

const lenis = LenisConstructor ? new LenisConstructor({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.1,
    wheelMultiplier: 1,
    touchMultiplier: 1,
}) : new SmoothWheelScroll({
    lerp: 0.1,
    wheelMultiplier: 0.9,
});

globalThis.lenis = lenis;
window.lenis = lenis;
document.documentElement.classList.add("smooth-scroll-ready");

const scrambleCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>*";
const tagsContainer = document.querySelector(".tags-container");
const tags = document.querySelectorAll(".tag");

function scrambleText(label) {
    const originalText = label.dataset.originalText;
    let progress = 0;

    clearInterval(label.scrambleInterval);

    label.scrambleInterval = setInterval(() => {
        label.textContent = originalText
            .split("")
            .map((letter, index) => {
                if (letter === " ") {
                    return " ";
                }

                if (index < progress) {
                    return originalText[index];
                }

                const randomIndex = Math.floor(Math.random() * scrambleCharacters.length);
                return scrambleCharacters[randomIndex];
            })
            .join("");

        progress += 0.35;

        if (progress >= originalText.length) {
            clearInterval(label.scrambleInterval);
            label.textContent = originalText;
        }
    }, 70);
}

tags.forEach((tag) => {
    const label = tag.querySelector("p");
    label.dataset.originalText = label.textContent;
});

const tagsObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            const tagsStartDelay = 1800;

            tags.forEach((tag, index) => {
                setTimeout(() => {
                    tag.classList.add("is-visible");
                    scrambleText(tag.querySelector("p"));
                }, tagsStartDelay + index * 450);
            });

            observer.unobserve(entry.target);
        });
    },
    {
        threshold: 0.4,
    }
);

if (tagsContainer) {
    tagsObserver.observe(tagsContainer);
}
