(async function BlackMoneyPlayer() {
    if (!document.body || !window.Spicetify?.Player || !Spicetify.CosmosAsync || !window.BMSettings) {
        setTimeout(BlackMoneyPlayer, 500);
        return;
    }

    if (document.getElementById("bm-panel")) return;

    const P = Spicetify.Player;
    const style = document.createElement("style");

    style.textContent = `
        body.bm-panel-ready .Root__right-sidebar {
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
            visibility: hidden;
            transform: translateX(10px);
            transition: opacity .28s ease, transform .32s cubic-bezier(.2,.8,.2,1), visibility 0s .32s;
            text-shadow: 0 2px 8px black;
        }

        #bm-panel.bm-visible {
            opacity: 1;
            visibility: visible;
            transform: translateX(0);
            pointer-events: auto;
            transition-delay: 0s;
        }

        #bm-cover {
            display: block !important;
            width: 85%;
            height: min(300px, 30vh);
            object-fit: cover;
            border-radius: 14px;
            background: rgba(0,0,0,.2);
            filter: grayscale(100%);
            flex-shrink: 0;
        }

        #bm-title {
            font-size: clamp(17px, 1.5vw, 23px);
            font-weight: 700;
            margin-top: 12px;
            max-width: 95%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        #bm-artist {
            font-size: 13px;
            opacity: .72;
            max-width: 95%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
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
            transform: scale(1.08);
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
            font-size: clamp(15px, 1.25vw, 20px);
            font-weight: 650;
            line-height: 1.4;
            padding: 7px 0;
            opacity: .3;
            transition: opacity .3s;
        }

        .bm-line.active {
            opacity: 1;
        }

        #bm-settings { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:8px; font-size:11px; }
        #bm-settings label, #bm-quality, #bm-pin, #bm-open-settings { color:#eee; background:#141414c9; border:1px solid #ffffff25; border-radius:7px; padding:5px 8px; cursor:pointer; }
        #bm-pick { position:absolute; width:1px; height:1px; opacity:0; }
        #bm-pick:focus-visible + label { outline:2px solid white; }
        #bm-cover[hidden] { display:none!important; }
        @media (max-width: 750px) { body.bm-panel-ready .Root__right-sidebar { opacity:1!important; visibility:visible!important; pointer-events:auto!important; } #bm-panel {display:none!important;} }
        @media (prefers-reduced-motion: reduce) { #bm-panel, #bm-panel * { transition:none!important; animation:none!important; } }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("div");
    panel.id = "bm-panel";

    const icon = path =>
        `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;

    const play = icon("M8 5v14l11-7z");
    const pause = icon("M6 5h4v14H6z M14 5h4v14h-4z");

    panel.innerHTML = `
        <video id="bm-cover" muted loop playsinline preload="metadata" hidden></video>
        <div id="bm-settings">
            <input id="bm-pick" type="file" accept=".webm,video/webm"><label for="bm-pick">Video cover</label>
            <select id="bm-quality" aria-label="Visual quality"><option value="smooth">Smooth</option><option value="lite">Lite</option><option value="off">Effects off</option></select>
            <button id="bm-pin" aria-pressed="false" title="Keep panel open">Pin</button>
            <button id="bm-open-settings" title="BLACK MONEY settings">Settings</button>
        </div>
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

    const settings=window.BMSettings;
    let opts=settings.get();
    document.body.classList.toggle("bm-panel-ready",opts.panel);
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let pinned=false, hovering=false, visible=false, closeTimer=0, ready=false;
    function syncVideo() {
        if (opts.panel && opts.video && visible && !document.hidden && !motion.matches && video.src) video.play().catch(()=>{});
        else video.pause();
    }
    function setVisible(next) {
        next=!!(opts.panel && next && innerWidth>750 && !document.hidden);
        if (next===visible) return;
        visible=next; panel.classList.toggle("bm-visible",visible); panel.inert=!visible;
        syncVideo(); if(visible && ready) tick();
    }
    function updateVisibility() {
        clearTimeout(closeTimer);
        if (!opts.panel) {setVisible(false);return;}
        if (pinned || hovering || panel.contains(document.activeElement)) setVisible(true);
        else closeTimer=setTimeout(()=>setVisible(false),180);
    }
    panel.inert=true;
    document.addEventListener("pointermove", e => {
        const next=e.clientX>innerWidth-Math.min(420,Math.max(240,innerWidth*.35+40));
        if(next===hovering)return; hovering=next; updateVisibility();
    },{passive:true});
    document.documentElement.addEventListener("pointerleave",()=>{hovering=false;updateVisibility();});
    panel.addEventListener("focusout",()=>setTimeout(updateVisibility,0));
    window.addEventListener("resize",()=>{ if(innerWidth<=750)setVisible(false); else updateVisibility(); });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)setVisible(false);else updateVisibility();});
    motion.addEventListener("change",syncVideo);
    $("bm-pin").onclick=()=>{pinned=!pinned;$("bm-pin").setAttribute("aria-pressed",String(pinned));$("bm-pin").textContent=pinned?"Unpin":"Pin";updateVisibility();};
    const quality=$("bm-quality");
    quality.value=opts.quality;
    quality.onchange=()=>settings.set({quality:quality.value});
    $("bm-open-settings").onclick=()=>settings.open();

    $("bm-prev").onclick = () => P.back();
    $("bm-play").onclick = () => P.togglePlay();
    $("bm-next").onclick = () => P.next();

    $("bm-progress").onchange = e => {
        P.seek(Number(e.target.value) / 1000 * P.getDuration());
    };

    // Persistent video storage
    let coverURL;
    function loadCover(file) {
        if (coverURL) URL.revokeObjectURL(coverURL);
        coverURL=URL.createObjectURL(file);video.src=coverURL;video.muted=true;video.hidden=!opts.video;syncVideo();
    }
    // Do not block the rest of the player if local media storage is unavailable.
    const dbPromise = new Promise(resolve => {
        let req;
        try { req = indexedDB.open("BlackMoneyMedia", 1); } catch { resolve(null); return; }
        req.onblocked = () => resolve(null);

        req.onupgradeneeded = () => {
            req.result.createObjectStore("media");
        };

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });

    dbPromise.then(db=>{
        if(!db)return;
        try {const req=db.transaction('media').objectStore('media').get('cover');req.onsuccess=()=>{if(req.result&&!coverURL)loadCover(req.result);};}catch(e){console.warn('BLACK MONEY cover:',e);}
    });
    $("bm-pick").onchange=async e=>{
        const file=e.target.files[0];if(!file)return;
        loadCover(file);
        const db=await dbPromise;
        if(db)try{db.transaction('media','readwrite').objectStore('media').put(file,'cover');}catch(e){console.warn('BLACK MONEY cover save:',e);}
    };

    let lastUri = "", lyricsRequest=0;
    let lines = [];
    let lastActive = -1;
    let synced = false;

    async function loadLyrics(uri) {
        const request=++lyricsRequest;
        lines = [];
        synced = false;
        lastActive = -1;
        lyrics.textContent = "Loading...";

        try {
            if (!/^spotify:track:[A-Za-z0-9]+$/.test(uri)) { lyrics.textContent="Lyrics unavailable"; return; }
            const id = uri.split(":")[2];

            const result = await Spicetify.CosmosAsync.get(
                `https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`
            );

            if (lastUri !== uri || request!==lyricsRequest) return;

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
            if (lastUri === uri && request===lyricsRequest) {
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

    const nodes=Object.fromEntries(["title","artist","current","duration","progress","play"].map(k=>[k,$("bm-"+k)]));
    function setText(el, value) { if(el.textContent!==value)el.textContent=value; }
    let lastPlaying=null, lastTitle="", titleAnim;
    function tick() {
        if (!visible || document.hidden) return;
        const item = P.data?.item;
        const m = item?.metadata || {};
        const uri = item?.uri || m.uri;

        const title=m.title || item?.name || "BLACK MONEY";
        const artist=(Array.isArray(item?.artists)?item.artists.map(a=>a?.name).filter(Boolean).join(", "):"") || m.artist_name || "";
        if(title!==lastTitle && !motion.matches){titleAnim?.cancel();titleAnim=nodes.title.animate([{opacity:.25,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:260,easing:"ease-out"});}
        lastTitle=title; setText(nodes.title,title);setText(nodes.artist,artist);
        const progress = P.getProgress() || 0;
        const duration = P.getDuration() || 0;
        setText(nodes.current,format(progress));setText(nodes.duration,format(duration));
        if (!nodes.progress.matches(":active")) {
            const value=String(Math.round(duration?Math.max(0,Math.min(1,progress/duration))*1000:0));
            if(nodes.progress.value!==value)nodes.progress.value=value;
        }
        const playing=!!P.isPlaying();
        if(playing!==lastPlaying){nodes.play.innerHTML=playing?pause:play;lastPlaying=playing;}

        if (opts.lyrics && uri && uri !== lastUri) {
            lastUri = uri;
            loadLyrics(uri);
        } else if (!uri && lastUri) {
            lastUri=""; lyricsRequest++; lines=[]; synced=false; lastActive=-1; lyrics.replaceChildren();
        }

        if (!opts.lyrics || !synced || !lines.length) return;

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
                    behavior: motion.matches ? "instant" : "smooth"
                });
            }

            lastActive = active;
        }

    }
    function applySettings() {
        const before=opts; opts=settings.get();
        document.body.classList.toggle('bm-panel-ready',opts.panel);
        quality.value=opts.quality;
        video.hidden=!opts.video||!coverURL;
        lyrics.hidden=!opts.lyrics;
        if(!opts.lyrics && before.lyrics){lastUri='';lyricsRequest++;lines=[];synced=false;lastActive=-1;lyrics.replaceChildren();}
        if(!opts.panel){pinned=false;$("bm-pin").setAttribute('aria-pressed','false');$("bm-pin").textContent='Pin';}
        updateVisibility();syncVideo();if(visible)tick();
    }
    window.addEventListener('bm-settings-change',applySettings);
    ready=true; applySettings(); tick();
    setInterval(tick,250);
    console.log("BLACK MONEY V1.2.0 LOADED");
})();
