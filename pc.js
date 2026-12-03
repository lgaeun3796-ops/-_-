/* AI 사용: 멤버 카드 클릭 활성화 및 자동 스크롤 */

const memberView = document.querySelector(".member_view");
const memberCards = document.querySelectorAll(".member_card");

/* 멤버 카드 클릭 */
memberCards.forEach((card) => {

    card.addEventListener("click", () => {

        const isActive = card.classList.contains("active");

        memberCards.forEach((item) => {
            item.classList.remove("active");
        });

        if (isActive) {
            return;
        }

        card.classList.add("active");

        /* AI 사용: 확장된 카드가 화면 밖이면 자동 이동 */
        function onEnd(event) {

            if (
                event.propertyName === "width" ||
                event.propertyName === "flex-basis"
            ) {

                const cardRect = card.getBoundingClientRect();
                const viewRect = memberView.getBoundingClientRect();

                if (cardRect.right > viewRect.right) {
                    memberView.scrollLeft +=
                        cardRect.right - viewRect.right;
                }

                else if (cardRect.left < viewRect.left) {
                    memberView.scrollLeft +=
                        cardRect.left - viewRect.left;
                }

                card.removeEventListener("transitionend", onEnd);
            }
        }

        card.addEventListener("transitionend", onEnd);

    });

});


/* AI 사용: 마우스 위치에 따른 자동 가로 이동 */

let memberMouseX = null;
let memberFrame = null;

function moveMembers() {

    if (memberMouseX === null) {
        memberFrame = null;
        return;
    }

    const rect = memberView.getBoundingClientRect();
    const edge = rect.width * 0.2;

    let speed = 0;

    /* 오른쪽 끝에 마우스를 올리면 오른쪽 이동 */
    if (memberMouseX > rect.right - edge) {

        speed =
            ((memberMouseX - (rect.right - edge)) / edge) * 16;

    }

    /* 왼쪽 끝에 마우스를 올리면 왼쪽 이동 */
    else if (memberMouseX < rect.left + edge) {

        speed =
            -((rect.left + edge - memberMouseX) / edge) * 16;

    }

    memberView.scrollLeft += speed;

    memberFrame = requestAnimationFrame(moveMembers);
}


/* 마우스가 멤버 영역에 들어왔을 때 */
memberView.addEventListener("mouseenter", (event) => {

    memberMouseX = event.clientX;

    if (memberFrame === null) {
        memberFrame = requestAnimationFrame(moveMembers);
    }

});


/* 마우스 위치 갱신 */
memberView.addEventListener("mousemove", (event) => {

    memberMouseX = event.clientX;

    if (memberFrame === null) {
        memberFrame = requestAnimationFrame(moveMembers);
    }

});


/* 마우스가 영역을 벗어났을 때 */
memberView.addEventListener("mouseleave", () => {

    memberMouseX = null;

    if (memberFrame !== null) {
        cancelAnimationFrame(memberFrame);
    }

    memberFrame = null;

});
/* AI 사용: 앨범 정렬, 마우스 오버 음악 재생, 앨범 목록 좌우 이동 */

// 앨범 요소
const albumView = document.querySelector(".album_view");
const albumList = document.querySelector(".album_list");
const albumRows = document.querySelectorAll(".album_row");
const albumCards = document.querySelectorAll(".album_card");

// 정렬 버튼 (AI 사용: 수정된 HTML의 클래스명 활용)
const albumButtons = document.querySelectorAll(".album_select button, .album_buttons button");

function albumValue(card, prefix) {
    const name = Array.from(card.classList).find((item) => item.startsWith(prefix));
    return name ? name.slice(prefix.length) : "";
}

function sortAlbums(sortType) {
    const albums = Array.from(albumCards);

    if (sortType === "newest") {
        albums.sort((a, b) => new Date(albumValue(b, "date_")) - new Date(albumValue(a, "date_")));
    } else if (sortType === "oldest") {
        albums.sort((a, b) => new Date(albumValue(a, "date_")) - new Date(albumValue(b, "date_")));
    } else if (sortType === "popular") {
        albums.sort((a, b) => Number(albumValue(b, "popularity_")) - Number(albumValue(a, "popularity_")));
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

albumButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (button.classList.contains("newest")) {
            sortAlbums("newest");
        } else if (button.classList.contains("oldest")) {
            sortAlbums("oldest");
        } else if (button.classList.contains("popular")) {
            sortAlbums("popular");
        }
        albumButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
    });
});

// 앨범 음악 재생
albumCards.forEach((card) => {

    const audio = card.querySelector(".album_audio");

    // 마우스를 올렸을 때
    card.addEventListener("mouseenter", () => {

        // 다른 앨범 음악 정지
        document.querySelectorAll(".album_audio").forEach((item) => {

            if (item !== audio) {
                item.pause();
                item.currentTime = 0;
            }

        });

        // 선택한 앨범 음악 재생
        audio.play().catch(() => {
            console.log("음악 자동 재생이 차단되었습니다.");
        });

    });

    // 마우스를 내렸을 때
    card.addEventListener("mouseleave", () => {

        audio.pause();
        audio.currentTime = 0;

    });

});


// 앨범 좌우 이동
let albumMouseX = null;
let albumMoveX = 0;
let albumFrame = null;

function moveAlbum() {

    if (albumMouseX !== null) {

        const rect = albumView.getBoundingClientRect();

        const maxMove = Math.max(
            0,
            albumList.scrollWidth - albumView.clientWidth
        );

        const edge = 120;

        if (albumMouseX > rect.right - edge) {
            albumMoveX += 5;
        }

        else if (albumMouseX < rect.left + edge) {
            albumMoveX -= 5;
        }

        albumMoveX = Math.max(0, Math.min(albumMoveX, maxMove));

        albumList.style.transform = `translateX(-${albumMoveX}px)`;

        albumFrame = requestAnimationFrame(moveAlbum);

    } else {

        albumFrame = null;

    }

}


// 마우스 위치 확인
albumView.addEventListener("mousemove", (event) => {

    albumMouseX = event.clientX;

    if (!albumFrame) {
        albumFrame = requestAnimationFrame(moveAlbum);
    }

});


// 마우스가 영역을 벗어나면 정지
albumView.addEventListener("mouseleave", () => {

    albumMouseX = null;

    cancelAnimationFrame(albumFrame);

    albumFrame = null;

});


/* AI 사용: 미디어 분류 버튼, 유튜브 썸네일 생성, 두 줄 배치 및 마우스 기반 이동 */

const mediaView = document.querySelector(".media_view");
const mediaRows = document.querySelectorAll(".media_row");
const mediaButtons = document.querySelectorAll(".media_buttons button");
const mediaCards = document.querySelectorAll(".media_source .media_card");

let mediaMouseX = null;
let mediaFrame = null;

// 각 줄의 이동 위치
let mediaMove = [0, 0];

// AI 사용: HTML의 유튜브 링크에서 영상 ID 확인
function mediaVideoId(card) {
    const href = card.getAttribute("href");
    if (!href) return "";
    try {
        const url = new URL(href);
        const host = url.hostname;
        if (host === "youtu.be") return url.pathname.slice(1);
        if (host === "www.youtube.com" || host === "youtube.com" || host === "m.youtube.com") {
            return url.searchParams.get("v") || "";
        }
    } catch (error) {
        return "";
    }
    return "";
}

// 영상 배치
function showMedia(category) {

    let selectedCards = [];

    // 선택한 분류의 영상 찾기
    mediaCards.forEach((card) => {

        // 실제 유튜브 영상 ID가 입력된 카드만 화면에 표시
        if (mediaVideoId(card) && (category === "all" || card.classList.contains(category))) {
            selectedCards.push(card);
        }

    });

    // 기존 영상 삭제
    mediaRows.forEach((row) => {
        row.innerHTML = "";
    });

    // 한 줄에 배치할 영상 개수
    let count = Math.ceil(selectedCards.length / 2);

    // 영상 2줄로 나누기
    selectedCards.forEach((card, index) => {

        let newCard = card.cloneNode(true);
        let videoId = mediaVideoId(newCard);
        let img = newCard.querySelector("img");

        // 영상 ID로 유튜브 썸네일과 영상 링크 설정
        img.src = "https://img.youtube.com/vi/" + videoId + "/hqdefault.jpg";
        img.alt = "TWS 영상 썸네일";
        newCard.href = "https://www.youtube.com/watch?v=" + videoId;
        newCard.target = "_blank";

        if (index < count) {
            mediaRows[0].appendChild(newCard);
        } else {
            mediaRows[1].appendChild(newCard);
        }

    });

    // 이동 위치 초기화
    mediaMove = [0, 0];

    // 두 번째 줄은 살짝 왼쪽에서 시작
    let cardWidth = mediaRows[1].querySelector(".media_card");

    if (cardWidth) {
        mediaMove[1] = -(cardWidth.offsetWidth / 2);
    }

    mediaRows.forEach((row, index) => {
        row.style.transform = `translateX(${mediaMove[index]}px)`;
    });

}

// 버튼 클릭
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

// 처음에는 전체 영상 표시
showMedia("all");


// 마우스에 따른 영상 이동
function moveMedia() {

    if (mediaMouseX !== null) {

        const rect = mediaView.getBoundingClientRect();
        const edge = rect.width * 0.2;

        let speed = 0;

        // 오른쪽에 마우스를 두면 왼쪽으로 이동
        if (mediaMouseX > rect.right - edge) {
            speed = -8;
        }

        // 왼쪽에 마우스를 두면 오른쪽으로 이동
        else if (mediaMouseX < rect.left + edge) {
            speed = 8;
        }

        mediaRows.forEach((row, index) => {

            const maxMove = Math.max(
                0,
                row.scrollWidth - mediaView.clientWidth
            );

            mediaMove[index] += speed;

            // 이동 범위 제한
            mediaMove[index] = Math.max(
                -maxMove,
                Math.min(0, mediaMove[index])
            );

            row.style.transform =
                `translateX(${mediaMove[index]}px)`;

        });

        mediaFrame = requestAnimationFrame(moveMedia);

    } else {
        mediaFrame = null;
    }

}

// 마우스 움직임 감지
mediaView.addEventListener("mousemove", (event) => {

    mediaMouseX = event.clientX;

    if (!mediaFrame) {
        mediaFrame = requestAnimationFrame(moveMedia);
    }

});

// 마우스가 영역을 벗어나면 정지
mediaView.addEventListener("mouseleave", () => {

    mediaMouseX = null;

    cancelAnimationFrame(mediaFrame);
    mediaFrame = null;

});



/* AI 사용: IntersectionObserver로 인트로와 About 영역이 화면에 들어오는지 감지하고 등장 애니메이션 실행 */

// 인트로와 About 요소
const animationSections = document.querySelectorAll(".intro, .about_content");

// 화면에 요소가 들어오면 show 클래스를 추가하고, 화면에서 벗어나면 제거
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

// 각 영역 감지 시작
animationSections.forEach((section) => {
    animationObserver.observe(section);
});