(function BlackMoneyStarLayer() {
    function ensureLayer() {
        const root = document.querySelector(".Root__top-container");
        if (!root) {
            setTimeout(ensureLayer, 500);
            return;
        }
        if (!document.getElementById("blackmoney-stars")) {
            const layer = document.createElement("div");
            layer.id = "blackmoney-stars";
            root.prepend(layer);
        }
    }
    ensureLayer();
})();

(function BlackMoneySmoke() {
    if (!document.body) {
        setTimeout(BlackMoneySmoke, 100);
        return;
    }

    if (document.getElementById("bm-smoke-intro")) return;

    const style = document.createElement("style");

    style.textContent = `
        #bm-smoke-intro {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            background: #000;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            animation: bmSmokeExit .8s 3.2s forwards;
        }

        .bm-smoke-cloud {
            position: absolute;
            width: 55%;
            height: 65%;
            border-radius: 45%;
            background: radial-gradient(
                ellipse,
                #aaa7,
                #7773 40%,
                transparent 72%
            );
            filter: blur(40px);
            animation: bmSmokeDrift 4s ease-in-out infinite alternate;
        }

        #bm-smoke-logo {
            position: relative;
            z-index: 2;
            text-align: center;
            color: white;
            animation: bmSmokeReveal 4s ease both;
        }

        #bm-smoke-logo h1 {
            font-family: Arial, sans-serif;
            font-size: clamp(30px, 5vw, 75px);
            font-weight: 900;
            letter-spacing: 12px;
            text-shadow: 0 0 30px #aaa;
        }

        #bm-smoke-logo p {
            color: #aaa;
            font-size: 13px;
            letter-spacing: 8px;
            margin-top: 20px;
        }

        @keyframes bmSmokeDrift {
            from {
                transform: translate(-45%, -25%)
                    rotate(-35deg) scale(.8);
                opacity: .2;
            }

            to {
                transform: translate(45%, 20%)
                    rotate(35deg) scale(1.6);
                opacity: .8;
            }
        }

        @keyframes bmSmokeReveal {
            0% {
                opacity: 0;
                filter: blur(20px);
                transform: scale(.9);
            }

            45%, 80% {
                opacity: 1;
                filter: blur(0);
                transform: scale(1);
            }

            100% {
                opacity: 0;
                filter: blur(8px);
                transform: scale(1.05);
            }
        }

        @keyframes bmSmokeExit {
            to {
                opacity: 0;
                visibility: hidden;
            }
        }
    `;

    document.head.appendChild(style);

    const intro = document.createElement("div");
    intro.id = "bm-smoke-intro";

    for (let i = 0; i < 12; i++) {
        const smoke = document.createElement("div");

        smoke.className = "bm-smoke-cloud";
        smoke.style.left = Math.random() * 100 - 25 + "%";
        smoke.style.top = Math.random() * 100 - 30 + "%";
        smoke.style.animationDelay = -Math.random() * 4 + "s";
        smoke.style.animationDuration = 3 + Math.random() * 4 + "s";

        intro.appendChild(smoke);
    }

    const logo = document.createElement("div");
    logo.id = "bm-smoke-logo";

    logo.innerHTML = `
        <h1>BLACK MONEY</h1><div style="font-size:14px;letter-spacing:3px;color:#c084fc;margin-top:25px;text-shadow:0 0 10px #a855f7,0 0 20px #9333ea;">Made By PurplessXD</div>
        
    `;

    intro.appendChild(logo);
    document.body.appendChild(intro);

    setTimeout(() => {
        intro.remove();
        style.remove();
    }, 4200);

})();

(function BlackMoneyTransitions() {
    if (!window.Spicetify?.Platform?.History) {
        setTimeout(BlackMoneyTransitions, 500);
        return;
    }

    if (window.bmTransitionsLoaded) return;
    window.bmTransitionsLoaded = true;

    let animation;
    let timer;

    Spicetify.Platform.History.listen(() => {
        clearTimeout(timer);

        timer = setTimeout(() => {
            const main = document.querySelector(
                ".main-view-container__scroll-node"
            ) || document.querySelector(
                ".Root__main-view"
            );

            if (!main) return;

            if (animation) animation.cancel();

            animation = main.animate([
                {
                    opacity: 0,
                    transform: "translateY(12px)",
                    filter: "blur(5px)"
                },
                {
                    opacity: 1,
                    transform: "translateY(0)",
                    filter: "blur(0)"
                }
            ], {
                duration: 450,
                easing: "cubic-bezier(.16,1,.3,1)",
                fill: "none"
            });

        }, 80);
    });
})();

(function BlackMoneyStarfall() {
    const layer = document.querySelector("#blackmoney-stars");

    if (!layer) {
        setTimeout(BlackMoneyStarfall, 300);
        return;
    }

    if (document.getElementById("bm-starfall-final")) return;

    const style = document.createElement("style");
    style.id = "bm-starfall-final";

    style.textContent = `
        #blackmoney-stars {
            position: fixed !important;
            inset: 0 !important;
            z-index: 9999 !important;
            pointer-events: none !important;
            overflow: hidden !important;
            opacity: 1 !important;
            visibility: visible !important;
            display: block !important;
        }

        .bm-star {
            position: absolute !important;
            top: var(--y) !important;
            left: var(--x) !important;
            background: white !important;
            border-radius: 50% !important;
            box-shadow: 0 0 6px white !important;
            visibility: visible !important;
            animation: bmInfiniteStars var(--speed)
                linear var(--delay) infinite !important;
        }

        @keyframes bmInfiniteStars {
            from {
                transform: translate(-100vw, -100vh);
            }
            to {
                transform: translate(100vw, 100vh);
            }
        }
    `;

    document.head.appendChild(style);
    layer.replaceChildren();

    for (let i = 0; i < 700; i++) {
        const star = document.createElement("div");
        const size = 1 + Math.random() * 2.5;
        const speed = 18 + Math.random() * 20;

        star.className = "bm-star";
        star.style.width = size + "px";
        star.style.height = size + "px";

        star.style.setProperty("--x",
            Math.random() * 300 - 100 + "vw");

        star.style.setProperty("--y",
            Math.random() * 300 - 100 + "vh");

        star.style.setProperty("--speed", speed + "s");
        star.style.setProperty("--delay",
            -Math.random() * speed + "s");

        star.style.setProperty("opacity",
            0.3 + Math.random() * 0.7, "important");

        layer.appendChild(star);
    }
})();


(function BlackMoneySilverEclipse() {
    if (!window.Spicetify?.Player) {
        setTimeout(BlackMoneySilverEclipse, 500);
        return;
    }

    if (window.bmSilverLoaded) return;
    window.bmSilverLoaded = true;

    const style = document.createElement("style");

    style.textContent = `
        #bm-cover {
            transition: box-shadow .8s ease, filter .8s ease;
        }

        #bm-cover.bm-silver-flash {
            box-shadow:
                0 0 35px #ffffff77,
                0 0 70px #ffffff33 !important;
            filter: brightness(1.3);
        }

        #bm-title, #bm-artist {
            transition: opacity .4s ease, transform .5s ease,
                        filter .5s ease;
        }

        .bm-silver-enter {
            opacity: 0 !important;
            transform: translateY(15px);
            filter: blur(6px);
        }

        #bm-panel::after {
            content: "";
            position: absolute;
            top: 0;
            bottom: 0;
            left: -100%;
            width: 60%;
            pointer-events: none;
            background: linear-gradient(
                90deg,
                transparent,
                #ffffff55,
                #ffffffaa,
                transparent
            );
            transform: skewX(-25deg);
        }

        #bm-panel.bm-silver-sweep::after {
            animation: bmSilverSweep .9s ease-in-out;
        }

        @keyframes bmSilverSweep {
            from { left: -100%; }
            to { left: 150%; }
        }
    `;

    document.head.appendChild(style);

    let lastTrack = "";

    setInterval(() => {
        const item = Spicetify.Player.data?.item;
        const uri = item?.uri;

        if (!uri || uri === lastTrack) return;

        lastTrack = uri;

        const panel = document.getElementById("bm-panel");
        const cover = document.getElementById("bm-cover");
        const title = document.getElementById("bm-title");
        const artist = document.getElementById("bm-artist");

        if (!panel) return;

        panel.classList.remove("bm-silver-sweep");
        cover?.classList.remove("bm-silver-flash");
        title?.classList.add("bm-silver-enter");
        artist?.classList.add("bm-silver-enter");

        requestAnimationFrame(() => {
            panel.classList.add("bm-silver-sweep");
            cover?.classList.add("bm-silver-flash");

            setTimeout(() => {
                title?.classList.remove("bm-silver-enter");
                artist?.classList.remove("bm-silver-enter");
            }, 100);

            setTimeout(() => {
                panel.classList.remove("bm-silver-sweep");
                cover?.classList.remove("bm-silver-flash");
            }, 1100);
        });

    }, 300);

})();

// BLACK MONEY - Permanent Silver Eclipse Fix
(function BMSilverNoLine() {
    if (document.getElementById("bm-remove-line")) return;

    const style = document.createElement("style");
    style.id = "bm-remove-line";

    style.textContent = `
        #bm-panel::after,
        #bm-panel.bm-silver-sweep::after {
            display: none !important;
            content: none !important;
            animation: none !important;
        }
    `;

    document.head.appendChild(style);
})();

// BLACK MONEY - SAFE TRACK INFO
(function BlackMoneyTrack() {
    const ID = "bm-track-info";

    function update() {
        const widget = document.querySelector(
            '[data-testid="now-playing-widget-v2"]'
        );

        if (!widget) return;

        const aria = widget.getAttribute("aria-label") || "";
        const match = aria.match(
            /^Teraz odtwarzane:\s*(.*?)\s+wykonawcy\s+(.*)$/
        );

        if (!match) return;

        let box = document.getElementById(ID);

        if (!box) {
            box = document.createElement("div");
            box.id = ID;
            box.style.cssText = `
                position:fixed;
                left:78px;
                bottom:21px;
                z-index:9999;
                pointer-events:none;
                font-family:Arial,sans-serif;
                text-shadow:0 1px 5px #000;
                background:transparent;
            `;

            box.innerHTML = `
                <div id="bm-track-title"
                    style="color:white;font-size:12px;font-weight:700">
                </div>
                <div id="bm-track-artist"
                    style="color:#ccc;font-size:10px;margin-top:3px">
                </div>
            `;

            document.body.appendChild(box);
        }

        const title = document.getElementById("bm-track-title");
        const artist = document.getElementById("bm-track-artist");

        if (title.textContent !== match[1]) title.textContent = match[1];
        if (artist.textContent !== match[2]) artist.textContent = match[2];
    }

    if (!window.bmTrackInterval) {
        window.bmTrackInterval = setInterval(update, 1000);
    }

    update();
})();



// BLACK MONEY - FINAL PLAYBACK VISUALS
(function BMFinalPlaybackVisuals() {
    if (window.bmFinalPlaybackVisualsStarted) return;
    window.bmFinalPlaybackVisualsStarted = true;

    const STYLE_ID = "bm-final-playback-style";
    const EQ_ID = "bm-equalizer";
    let lastPlaying = null;
    let lastBar = null;

    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            @keyframes bm-eq-wave {
                0%   { transform: scaleY(.12); opacity: .42; }
                100% { transform: scaleY(1); opacity: 1; }
            }

            #${EQ_ID} span {
                transform-origin: bottom;
                will-change: transform;
            }

            #${EQ_ID}.bm-eq-active span {
                animation: bm-eq-wave var(--eq-speed) ease-in-out
                    var(--eq-delay) infinite alternate;
            }

            #${EQ_ID}.bm-eq-paused span {
                animation: none !important;
                transform: scaleY(.06) !important;
                opacity: .35 !important;
                transition: transform .65s ease-out, opacity .65s ease-out;
            }
        `;
        document.head.appendChild(style);
    }

    function getOrCreateEqualizer(bar) {
        let eq = document.getElementById(EQ_ID);
        if (eq && eq.parentElement === bar) return { eq, created: false };

        eq?.remove();

        bar.style.setProperty("position", "relative");
        bar.style.setProperty("overflow", "visible");

        eq = document.createElement("div");
        eq.id = EQ_ID;
        eq.style.cssText = `
            position:absolute;
            left:0;
            right:0;
            bottom:9px;
            height:20px;
            display:flex;
            align-items:flex-end;
            justify-content:space-between;
            pointer-events:none;
            z-index:20;
            opacity:.88;
        `;

        for (let i = 0; i < 65; i++) {
            const barLine = document.createElement("span");
            const height = 4 + Math.random() * 13;
            barLine.style.cssText = `
                display:block;
                flex:0 0 2px;
                height:${height}px;
                background:linear-gradient(to top,#777,#fff);
                border-radius:3px;
                box-shadow:0 0 5px #ffffff55;
                --eq-speed:${.38 + Math.random() * .65}s;
                --eq-delay:${-Math.random()}s;
            `;
            eq.appendChild(barLine);
        }

        bar.appendChild(eq);
        return { eq, created: true };
    }

    function updateEqualizer() {
        const bar = document.querySelector(
            '[data-testid="playback-progressbar"]'
        );
        if (!bar || !window.Spicetify?.Player) return;

        const result = getOrCreateEqualizer(bar);
        const playing = Spicetify.Player.isPlaying();

        // Re-apply state when Spotify replaces the progress-bar DOM.
        if (result.created || bar !== lastBar || playing !== lastPlaying) {
            result.eq.classList.toggle("bm-eq-active", playing);
            result.eq.classList.toggle("bm-eq-paused", !playing);
            lastBar = bar;
            lastPlaying = playing;
        }
    }

    function updateStars() {
        const stars = document.querySelectorAll("#blackmoney-stars .bm-star");
        const player = window.Spicetify?.Player;
        if (!stars.length || !player) return;

        let volume = Number(player.getVolume());
        if (!Number.isFinite(volume)) volume = 0;
        if (volume > 1) volume /= 100;
        volume = Math.max(0, Math.min(1, volume));

        const playing = player.isPlaying();
        // 12s at 0% -> 1s at 100%; pause eases to a slow drift.
        const duration = playing ? 12 - volume * 11 : 28;

        stars.forEach(star => {
            star.style.setProperty(
                "animation-duration",
                `${duration}s`,
                "important"
            );
        });
    }

    function update() {
        updateEqualizer();
        updateStars();
    }

    update();
    window.bmFinalPlaybackVisualsInterval =
        window.setInterval(update, 350);

    // Spotify can rebuild the player bar or replace the star layer after navigation.
    const observer = new MutationObserver(() => update());
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
    window.bmFinalPlaybackVisualsObserver = observer;
})();
