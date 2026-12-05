
/* 드래그 */

function enableMouseDrag(view, moveBy) {
    if (!view) return;

    let isDown = false;
    let lastX = 0;
    let totalMove = 0;
    let blockClick = false;

    view.style.cursor = "grab";

    view.addEventListener("dragstart", (event) => {
        event.preventDefault();
    });

    view.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;

        isDown = true;
        lastX = event.clientX;
        totalMove = 0;
        blockClick = false;

        view.style.cursor = "grabbing";
        view.style.userSelect = "none";
    });

    window.addEventListener("mousemove", (event) => {
        if (!isDown) return;

        const deltaX = event.clientX - lastX;
        lastX = event.clientX;
        totalMove += Math.abs(deltaX);

        if (totalMove > 5) {
            blockClick = true;
            moveBy(deltaX);
        }
    });

    window.addEventListener("mouseup", () => {
        if (!isDown) return;

        isDown = false;
        view.style.cursor = "grab";
        view.style.userSelect = "";

        setTimeout(() => {
            blockClick = false;
        }, 0);
    });

    view.addEventListener("click", (event) => {
        if (!blockClick) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        blockClick = false;
    }, true);
}

function enableTouchDrag(view, moveBy) {
    if (!view) return;

    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let horizontal = false;
    let blockTouchClick = false;

    view.addEventListener("touchstart", (event) => {
        if (event.touches.length !== 1) return;

        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
        lastX = startX;
        horizontal = false;
        blockTouchClick = false;
    }, { passive: true });

    view.addEventListener("touchmove", (event) => {
        if (event.touches.length !== 1) return;

        const x = event.touches[0].clientX;
        const y = event.touches[0].clientY;

        if (
            !horizontal &&
            Math.abs(x - startX) > 8 &&
            Math.abs(x - startX) > Math.abs(y - startY)
        ) {
            horizontal = true;
            blockTouchClick = true;
        }

        if (!horizontal) return;

        event.preventDefault();
        moveBy(x - lastX);
        lastX = x;
    }, { passive: false });

    view.addEventListener("touchend", () => {
        horizontal = false;
    });

    view.addEventListener("touchcancel", () => {
        horizontal = false;
    });

    view.addEventListener("click", (event) => {
        if (!blockTouchClick) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        blockTouchClick = false;
    }, true);
}


/* 멤버 */

const memberView = document.querySelector(".member_view");
const memberCards = document.querySelectorAll(".member_card");

memberCards.forEach((card) => {
    card.addEventListener("click", () => {
        const wasActive = card.classList.contains("active");

        memberCards.forEach((item) => {
            item.classList.remove("active");
        });

        if (wasActive) return;

        card.classList.add("active");

        function onEnd(event) {
            if (
                event.target !== card ||
                (
                    event.propertyName !== "width" &&
                    event.propertyName !== "flex-basis"
                )
            ) {
                return;
            }

            const cardRect = card.getBoundingClientRect();
            const viewRect = memberView.getBoundingClientRect();

            if (cardRect.right > viewRect.right) {
                memberView.scrollLeft += cardRect.right - viewRect.right;
            } else if (cardRect.left < viewRect.left) {
                memberView.scrollLeft += cardRect.left - viewRect.left;
            }

            card.removeEventListener("transitionend", onEnd);
        }

        card.addEventListener("transitionend", onEnd);
    });
});

enableMouseDrag(memberView, (deltaX) => {
    memberView.scrollLeft -= deltaX;
});


/* 앨범 */

const albumView = document.querySelector(".album_view");
const albumList = document.querySelector(".album_list");
const albumRows = document.querySelectorAll(".album_row");
const albumCards = document.querySelectorAll(".album_card");

let albumMoveX = 0;

function albumValue(card, prefix) {
    const name = Array.from(card.classList).find((item) => {
        return item.startsWith(prefix);
    });

    return name ? name.slice(prefix.length) : "";
}

function sortAlbums(sortType) {
    if (albumRows.length < 2) return;

    const albums = Array.from(albumCards);

    if (sortType === "newest") {
        albums.sort((a, b) => {
            return new Date(albumValue(b, "date_")) -
                new Date(albumValue(a, "date_"));
        });
    } else if (sortType === "oldest") {
        albums.sort((a, b) => {
            return new Date(albumValue(a, "date_")) -
                new Date(albumValue(b, "date_"));
        });
    } else if (sortType === "popular") {
        albums.sort((a, b) => {
            return Number(albumValue(b, "popularity_")) -
                Number(albumValue(a, "popularity_"));
        });
    }

    const count = Math.ceil(albums.length / 2);

    albums.forEach((album, index) => {
        if (index < count) {
            albumRows[0].appendChild(album);
        } else {
            albumRows[1].appendChild(album);
        }
    });

    albumMoveX = 0;
    albumList.style.transform = "translateX(0px)";
}

const albumButtons = document.querySelectorAll(
    ".album_select button, .album_buttons button"
);

albumButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (button.classList.contains("newest")) {
            sortAlbums("newest");
        } else if (button.classList.contains("oldest")) {
            sortAlbums("oldest");
        } else if (button.classList.contains("popular")) {
            sortAlbums("popular");
        }

        albumButtons.forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");
    });
});

const albumSelect = document.querySelector(".album_sort select");

if (albumSelect) {
    albumSelect.addEventListener("change", () => {
        sortAlbums(albumSelect.value);
    });
}

albumCards.forEach((card) => {
    const audio = card.querySelector(".album_audio");

    if (!audio) return;

    card.addEventListener("mouseenter", () => {
        document.querySelectorAll(".album_audio").forEach((item) => {
            if (item !== audio) {
                item.pause();
                item.currentTime = 0;
            }
        });

        audio.play().catch(() => {
            console.log("음악 자동 재생이 차단되었습니다.");
        });
    });

    card.addEventListener("mouseleave", () => {
        audio.pause();
        audio.currentTime = 0;
    });
});

function dragAlbum(deltaX) {
    const maxMove = Math.max(
        0,
        albumList.scrollWidth - albumView.clientWidth
    );

    albumMoveX -= deltaX;
    albumMoveX = Math.max(0, Math.min(albumMoveX, maxMove));

    albumList.style.transform = `translateX(-${albumMoveX}px)`;
}

enableMouseDrag(albumView, dragAlbum);
enableTouchDrag(albumView, dragAlbum);


/* 미디어 */

const mediaView = document.querySelector(".media_view");
const mediaRows = document.querySelectorAll(".media_row");
const mediaButtons = document.querySelectorAll(".media_buttons button");
const mediaCards = document.querySelectorAll(".media_source .media_card");

let mediaMove = [0, 0];

function mediaVideoId(card) {
    const dataId = card.dataset.videoId;

    if (dataId) return dataId;

    const href = card.getAttribute("href");

    if (!href) return "";

    try {
        const url = new URL(href, location.href);
        const host = url.hostname;

        if (host === "youtu.be") {
            return url.pathname.slice(1);
        }

        if (
            host === "www.youtube.com" ||
            host === "youtube.com" ||
            host === "m.youtube.com"
        ) {
            return url.searchParams.get("v") || "";
        }
    } catch (error) {
        return "";
    }

    return "";
}

function showMedia(category) {
    let selectedCards = [];

    mediaCards.forEach((card) => {
        if (
            mediaVideoId(card) &&
            (
                category === "all" ||
                card.classList.contains(category) ||
                card.dataset.category === category
            )
        ) {
            selectedCards.push(card);
        }
    });
    selectedCards.sort((a, b) => {
        return new Date(b.dataset.date) - new Date(a.dataset.date);
    });
    mediaRows.forEach((row) => {
        row.innerHTML = "";
    });

    const count = Math.ceil(selectedCards.length / 2);

    selectedCards.forEach((card, index) => {
        const newCard = card.cloneNode(true);
        const videoId = mediaVideoId(newCard);
        const img = newCard.querySelector("img");

        if (img) {
            img.src =
                "https://img.youtube.com/vi/" +
                videoId +
                "/maxresdefault.jpg";
            img.alt = "TWS 영상 썸네일";
        }

        newCard.href =
            "https://www.youtube.com/watch?v=" + videoId;

        newCard.target = "_blank";
        newCard.rel = "noopener noreferrer";

        if (index < count) {
            mediaRows[0].appendChild(newCard);
        } else {
            mediaRows[1].appendChild(newCard);
        }
    });

    mediaMove = [0, 0];

    const secondCard = mediaRows[1].querySelector(".media_card");

    if (secondCard) {
        const maxMove = Math.max(
            0,
            mediaRows[1].scrollWidth - mediaView.clientWidth
        );

        mediaMove[1] = -Math.min(
            secondCard.offsetWidth / 2,
            maxMove
        );
    }

    mediaRows.forEach((row, index) => {
        row.style.transform = `translateX(${mediaMove[index]}px)`;
    });
}

mediaButtons.forEach((button) => {
    button.addEventListener("click", () => {
        mediaButtons.forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        if (button.classList.contains("all")) {
            showMedia("all");
        } else if (button.classList.contains("music")) {
            showMedia("music");
        } else if (button.classList.contains("contents")) {
            showMedia("contents");
        } else if (button.classList.contains("program")) {
            showMedia("program");
        }
    });
});


showMedia("all");

function dragMedia(deltaX) {
    mediaRows.forEach((row, index) => {
        const maxMove = Math.max(
            0,
            row.scrollWidth - mediaView.clientWidth
        );

        mediaMove[index] += deltaX;
        mediaMove[index] = Math.max(
            -maxMove,
            Math.min(0, mediaMove[index])
        );

        row.style.transform = `translateX(${mediaMove[index]}px)`;
    });
}

enableMouseDrag(mediaView, dragMedia);
enableTouchDrag(mediaView, dragMedia);


/* 애니메이션 */

const animationSections = document.querySelectorAll(".intro, .about_content");

const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        } else {
            entry.target.classList.remove("show");
        }
    });
}, {
    threshold: 0.2
});

animationSections.forEach((section) => {
    animationObserver.observe(section);
});
