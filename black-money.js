(async function BlackMoneyPlayer() {
    if (!window.Spicetify?.Player || !Spicetify.CosmosAsync) {
        setTimeout(BlackMoneyPlayer, 500);
        return;
    }

    if (document.getElementById("bm-panel")) return;

    const P = Spicetify.Player;
    const style = document.createElement("style");

    style.textContent = `
        .Root__right-sidebar {
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }

        #bm-panel {
            position: fixed !important;
            top: 75px;
            bottom: 100px;
            right: 20px;
            width: 360px;
            max-width: 35vw;
            z-index: 999999;
            display: flex;
            flex-direction: column;
            align-items: center;
            color: white;
            text-align: center;
            background: transparent;
            opacity: 0;
            pointer-events: none;
            transition: opacity .35s ease;
            text-shadow: 0 2px 8px black;
        }

        #bm-panel.bm-visible {
            opacity: 1;
            pointer-events: auto;
        }

        #bm-cover {
            display: block !important;
            width: 85%;
            height: min(300px, 30vh);
            object-fit: cover;
            border-radius: 12px;
            filter: grayscale(100%);
            flex-shrink: 0;
        }

        #bm-title {
            font-size: 24px;
            font-weight: 800;
            margin-top: 15px;
        }

        #bm-artist {
            font-size: 16px;
            opacity: .65;
        }

        #bm-progress {
            width: 95%;
            accent-color: white;
            margin-top: 18px;
            cursor: pointer;
        }

        #bm-times {
            display: flex;
            justify-content: space-between;
            width: 95%;
            font-size: 12px;
            opacity: .7;
        }

        #bm-controls {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 25px;
            margin: 15px;
        }

        #bm-controls button {
            border: none !important;
            background: transparent !important;
            color: white !important;
            cursor: pointer;
            transition: transform .2s;
        }

        #bm-controls button:hover {
            transform: scale(1.2);
        }

        #bm-controls svg {
            width: 25px;
            height: 25px;
            fill: currentColor;
        }

        #bm-play svg {
            width: 35px;
            height: 35px;
        }

        #bm-lyrics {
            width: 100%;
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            scrollbar-width: none;
            padding: 10px;
            box-sizing: border-box;
        }

        .bm-line {
            color: white;
            font-size: 22px;
            font-weight: 700;
            line-height: 1.4;
            padding: 10px 0;
            opacity: .3;
            transition: opacity .3s;
        }

        .bm-line.active {
            opacity: 1;
        }

        #bm-pick {
            color: white;
            background: transparent;
            border: 1px solid #888;
            border-radius: 6px;
            padding: 6px;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("div");
    panel.id = "bm-panel";

    const icon = path =>
        `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;

    const play = icon("M8 5v14l11-7z");
    const pause = icon("M6 5h4v14H6z M14 5h4v14h-4z");

    panel.innerHTML = `
        <video id="bm-cover" autoplay muted loop playsinline></video>
        <input id="bm-pick" type="file" accept=".webm,video/webm">
        <div id="bm-title">BLACK MONEY</div>
        <div id="bm-artist"></div>
        <input id="bm-progress" type="range" min="0" max="1000">
        <div id="bm-times">
            <span id="bm-current">0:00</span>
            <span id="bm-duration">0:00</span>
        </div>
        <div id="bm-controls">
            <button id="bm-prev" aria-label="Previous">
                ${icon("M6 5h2v14H6z M19 5v14L9 12z")}
            </button>
            <button id="bm-play" aria-label="Play or pause">
                ${play}
            </button>
            <button id="bm-next" aria-label="Next">
                ${icon("M16 5h2v14h-2z M5 5v14l10-7z")}
            </button>
        </div>
        <div id="bm-lyrics"></div>
    `;

    document.body.appendChild(panel);

    const $ = id => document.getElementById(id);
    const video = $("bm-cover");
    const lyrics = $("bm-lyrics");

    document.addEventListener("mousemove", e => {
        panel.classList.toggle(
            "bm-visible",
            e.clientX > innerWidth - 420
        );
    });

    document.documentElement.addEventListener("mouseleave", () => {
        panel.classList.remove("bm-visible");
    });

    $("bm-prev").onclick = () => P.back();
    $("bm-play").onclick = () => P.togglePlay();
    $("bm-next").onclick = () => P.next();

    $("bm-progress").onchange = e => {
        P.seek(Number(e.target.value) / 1000 * P.getDuration());
    };

    // Persistent video storage
    const db = await new Promise(resolve => {
        const req = indexedDB.open("BlackMoneyMedia", 1);

        req.onupgradeneeded = () => {
            req.result.createObjectStore("media");
        };

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });

    let coverURL;

    function loadCover(file) {
        if (coverURL) URL.revokeObjectURL(coverURL);

        coverURL = URL.createObjectURL(file);
        video.src = coverURL;
        video.muted = true;
        video.play().catch(console.warn);
        $("bm-pick").style.display = "none";
    }

    if (db) {
        const req = db.transaction("media")
            .objectStore("media").get("cover");

        req.onsuccess = () => {
            if (req.result) loadCover(req.result);
        };
    }

    $("bm-pick").onchange = e => {
        const file = e.target.files[0];
        if (!file) return;

        loadCover(file);

        if (db) {
            db.transaction("media", "readwrite")
                .objectStore("media").put(file, "cover");
        }
    };

    let lastUri = "";
    let lines = [];
    let lastActive = -1;
    let synced = false;

    async function loadLyrics(uri) {
        lines = [];
        synced = false;
        lastActive = -1;
        lyrics.textContent = "Loading...";

        try {
            const id = uri.split(":")[2];

            const result = await Spicetify.CosmosAsync.get(
                `https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`
            );

            if (lastUri !== uri) return;

            lines = result?.lyrics?.lines || [];
            synced = result?.lyrics?.syncType === "LINE_SYNCED";

            lyrics.replaceChildren();

            if (!lines.length) {
                lyrics.textContent = "Lyrics unavailable";
                return;
            }

            lines.forEach(line => {
                const div = document.createElement("div");
                div.className = "bm-line";
                div.textContent = line.words;

                if (!synced) div.style.opacity = "1";

                lyrics.appendChild(div);
            });

            lyrics.scrollTop = 0;

        } catch (error) {
            if (lastUri === uri) {
                lyrics.textContent = "Lyrics unavailable";
            }

            console.warn("BLACK MONEY:", error);
        }
    }

    const format = ms => {
        const s = Math.floor((ms || 0) / 1000);
        return Math.floor(s / 60) + ":" +
            String(s % 60).padStart(2, "0");
    };

    setInterval(() => {
        const item = P.data?.item;
        const m = item?.metadata || {};
        const uri = item?.uri || m.uri;

        $("bm-title").textContent =
            m.title || item?.name || "BLACK MONEY";

        $("bm-artist").textContent =
            m.artist_name ||
            item?.artists?.map(a => a.name).join(", ") || "";

        const progress = P.getProgress();
        const duration = P.getDuration();

        $("bm-current").textContent = format(progress);
        $("bm-duration").textContent = format(duration);

        if (!$("bm-progress").matches(":active")) {
            $("bm-progress").value =
                duration ? progress / duration * 1000 : 0;
        }

        $("bm-play").innerHTML =
            P.isPlaying() ? pause : play;

        if (uri && uri !== lastUri) {
            lastUri = uri;
            loadLyrics(uri);
        }

        if (!synced || !lines.length) return;

        let active = -1;

        for (let i = 0; i < lines.length; i++) {
            if (Number(lines[i].startTimeMs) <= progress) {
                active = i;
            } else {
                break;
            }
        }

        if (active !== lastActive) {
            lyrics.children[lastActive]?.classList.remove("active");

            const el = lyrics.children[active];

            if (el) {
                el.classList.add("active");

                lyrics.scrollTo({
                    top: el.offsetTop - lyrics.offsetTop
                        - lyrics.clientHeight / 2
                        + el.offsetHeight / 2,
                    behavior: "smooth"
                });
            }

            lastActive = active;
        }

    }, 200);

    console.log("BLACK MONEY V1.0 LOADED");
})();
