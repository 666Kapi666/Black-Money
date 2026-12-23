// BLACK MONEY v1.2.0 — persistent preferences and in-app settings
(function BlackMoneySettings() {
    if (!document.body) { setTimeout(BlackMoneySettings, 100); return; }
    if (window.BMSettings) return;
    const key = 'bm-settings-v12';
    const defaults = Object.freeze({ intro:true, stars:true, equalizer:true, transitions:true, ghostHome:true, ghostCovers:true, wallpaper:true, panel:true, video:true, lyrics:true, trackInfo:true, adBanners:false, quality:'smooth', density:100, brightness:100 });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; if (!saved.quality) saved.quality=localStorage.getItem('bm-quality') || 'smooth'; } catch {}
    function normalize(raw) {
        const result = {...defaults};
        for (const k of Object.keys(defaults)) {
            if (typeof defaults[k]==='boolean' && typeof raw[k]==='boolean') result[k]=raw[k];
            if (typeof defaults[k]==='number' && typeof raw[k]==='number' && Number.isFinite(raw[k])) result[k]=Math.max(10,Math.min(100,raw[k]));
        }
        if (['smooth','lite','off'].includes(raw.quality)) result.quality=raw.quality;
        return result;
    }
    let prefs=normalize(saved);
    function reflect() {
        for (const [k,v] of Object.entries(prefs)) if (typeof v==='boolean') document.documentElement.classList.toggle('bm-opt-'+k,v);
    }
    function update(patch, reset=false) {
        const old=prefs;
        prefs=normalize(reset?defaults:{...prefs,...patch});
        const changed=Object.keys(prefs).filter(k=>old[k]!==prefs[k]);
        if (!changed.length) return;
        try { localStorage.setItem(key,JSON.stringify(prefs)); localStorage.setItem('bm-quality',prefs.quality); } catch {}
        reflect(); window.dispatchEvent(new CustomEvent('bm-settings-change',{detail:{changed}}));
    }
    window.BMSettings={get:()=>({...prefs}),set:patch=>update(patch),reset:()=>update({},true)};
    reflect();
    const style=document.createElement('style');
    style.textContent=`
      #bm-config {color:#f3f3f3;background:#111;border:1px solid #ffffff24;border-radius:20px;padding:0;width:min(510px,calc(100vw - 32px));max-height:85vh;font:13px/1.45 Arial,sans-serif;box-shadow:0 24px 80px #0009;overflow:auto;}
      #bm-config::backdrop {background:#0009;}
      #bm-config, #bm-config * {box-sizing:border-box;}
      #bm-config header {position:sticky;top:0;background:#111;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:20px 24px 16px;border-bottom:1px solid #ffffff12;}
      #bm-config h2 {font-size:20px;letter-spacing:2px;margin:0;color:#fff;}
      #bm-config small {color:#a7a7a7;font-size:11px;}
      #bm-config .bm-config-content {padding:8px 24px 20px;}
      #bm-config h3 {font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:#b9a2da;margin:20px 0 6px;}
      #bm-config .bm-option {display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:44px;border-bottom:1px solid #ffffff0e;color:#eee;}
      #bm-config .bm-option input[type=checkbox] {appearance:none;width:36px;height:20px;flex-shrink:0;border-radius:14px;border:1px solid #ffffff25;background:#333;position:relative;cursor:pointer;transition:background .18s;}
      #bm-config .bm-option input[type=checkbox]::after {content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;background:#ddd;border-radius:50%;transition:transform .18s;}
      #bm-config .bm-option input[type=checkbox]:checked {background:#9164d7;}
      #bm-config .bm-option input[type=checkbox]:checked::after {transform:translateX(16px);background:white;}
      #bm-config input[type=range] {width:105px;accent-color:#b38bf4;}
      #bm-config select, #bm-config button {background:#222!important;color:#fff!important;border:1px solid #ffffff25!important;border-radius:8px;padding:7px 10px;cursor:pointer;}
      #bm-config :focus-visible {outline:2px solid #b38bf4;outline-offset:3px;}
      #bm-config footer {display:flex;justify-content:space-between;align-items:center;padding-top:18px;}
      #bm-config .bm-note {color:#aaa;font-size:11px;margin:7px 0;}
      #bm-config-fallback {position:fixed;bottom:94px;left:16px;z-index:10000;color:#fff!important;background:#151515!important;border:1px solid #ffffff35!important;border-radius:9px;padding:7px 10px;cursor:pointer;}
      @media(prefers-reduced-motion:reduce){#bm-config *{transition:none!important;}}
    `;
    document.head.appendChild(style);
    const dialog=document.createElement('dialog'); dialog.id='bm-config';dialog.setAttribute('aria-labelledby','bm-config-title');
    const groups=[['Visual effects',[['intro','Startup intro'],['stars','Animated stars'],['equalizer','Decorative equalizer'],['transitions','Page transitions'],['wallpaper','BLACK MONEY wallpaper'],['ghostHome','Hide home content'],['ghostCovers','Reveal covers on hover']]],['Player',[['panel','Custom right panel'],['video','Video cover'],['lyrics','Synced lyrics'],['trackInfo','Custom track title / artist']]],['Interface',[['adBanners','Hide home ad banners']]]];
    const rows=groups.map(([label,opts])=>`<h3>${label}</h3>${opts.map(([k,t])=>`<label class="bm-option"><span>${t}</span><input type="checkbox" data-pref="${k}"></label>`).join('')}${label==='Interface'?'<p class="bm-note">Visual filter only; no audio ads are skipped or blocked. Spotify rules restrict ad blocking.</p>':''}`).join('');
    dialog.innerHTML=`<header><div><h2 id="bm-config-title">BLACK MONEY</h2><small>SETTINGS · v1.2.0</small></div><button type="button" data-close aria-label="Close settings">✕</button></header><div class="bm-config-content"><h3>Performance</h3><label class="bm-option"><span>Quality preset</span><select data-pref="quality"><option value="smooth">Smooth</option><option value="lite">Lite</option><option value="off">Effects off</option></select></label><label class="bm-option"><span>Star density <output data-value="density"></output></span><input type="range" min="10" max="100" step="10" data-pref="density"></label><label class="bm-option"><span>Star brightness <output data-value="brightness"></output></span><input type="range" min="10" max="100" step="10" data-pref="brightness"></label>${rows}<footer><small>Saved on this device</small><button type="button" data-reset>Reset defaults</button></footer></div>`;
    document.body.appendChild(dialog);
    function render() {
        for(const input of dialog.querySelectorAll('[data-pref]')) {
            const v=prefs[input.dataset.pref]; if(input.type==='checkbox')input.checked=v;else input.value=String(v);
        }
        for(const output of dialog.querySelectorAll('[data-value]'))output.textContent=prefs[output.dataset.value]+'%';
    }
    dialog.addEventListener('change',e=>{const el=e.target,k=el.dataset.pref;if(!Object.hasOwn(defaults,k))return;update({[k]:el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value});});
    dialog.addEventListener('input',e=>{if(e.target.type==='range'){const k=e.target.dataset.pref;const out=dialog.querySelector(`[data-value="${k}"]`);if(out)out.textContent=e.target.value+'%';}});
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.querySelector('[data-reset]').onclick=()=>{window.BMSettings.reset();render();};
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    window.addEventListener('bm-settings-change',render);
    function open(){render();if(!dialog.open)dialog.showModal();}
    window.BMSettings.open=open;
    const fallback=document.createElement('button');fallback.id='bm-config-fallback';fallback.textContent='BM ⚙';fallback.title='BLACK MONEY settings';fallback.onclick=open;
    document.body.appendChild(fallback);
    let tries=0;
    function registerMenu(){
        try { if(window.Spicetify?.Menu?.Item){const item=new Spicetify.Menu.Item('BLACK MONEY Settings',false,open);item.register();fallback.remove();return;} }catch(e){console.warn('BLACK MONEY menu:',e);}
        if(++tries<40)setTimeout(registerMenu,500);
    }
    registerMenu(); render();
})();

// BLACK MONEY v1.2.0 — Smooth edition
(function BlackMoneySmoke() {
    if (!document.body) {
        setTimeout(BlackMoneySmoke, 100);
        return;
    }

    if (window.BMSettings?.get().intro === false || window.bmIntroShown || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.bmIntroShown = true;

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
            filter: blur(30px);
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

    for (let i = 0; i < 5; i++) {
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

    function closeIntro() { intro.remove(); style.remove(); window.removeEventListener('bm-settings-change',checkIntro); }
    function checkIntro() { if (!window.BMSettings.get().intro) closeIntro(); }
    window.addEventListener('bm-settings-change',checkIntro);
    setTimeout(closeIntro,4200);

})();


(function BlackMoneyTransitions() {
    if (!window.Spicetify?.Platform?.History) {
        setTimeout(BlackMoneyTransitions, 500); return;
    }
    if (window.bmTransitionsLoaded) return;
    window.bmTransitionsLoaded = true;
    let animation, timer;
    window.addEventListener('bm-settings-change',()=>{if(!window.BMSettings.get().transitions){clearTimeout(timer);animation?.cancel();}});
    Spicetify.Platform.History.listen(() => {
        clearTimeout(timer);
        if (window.BMSettings?.get().transitions === false || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timer = setTimeout(() => {
            const main = document.querySelector(".main-view-container__scroll-node-child") || document.querySelector(".main-view-container__scroll-node");
            if (!main?.animate) return;
            animation?.cancel();
            animation = main.animate([{opacity:.55,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}], {duration:260,easing:"cubic-bezier(.2,.8,.2,1)"});
        }, 40);
    });
})();

(function BlackMoneyVisuals() {
    if (!document.body) { setTimeout(BlackMoneyVisuals, 100); return; }
    if (window.bmVisualsV11) return;
    window.bmVisualsV11 = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const modes = { lite: {count:120, fps:30, dpr:1}, smooth:{count:300,fps:60,dpr:1.25}, off:{count:0,fps:30,dpr:1} };
    const settings=()=>window.BMSettings.get();
    function getMode() { return settings().quality; }
    let opts=settings(), mode=getMode(), canvas, ctx, w=0,h=0, stars=[], frame=0,last=0,velocity=20,target=20,playing=false;
    const sprite=document.createElement("canvas"); sprite.width=sprite.height=24;
    const sc=sprite.getContext("2d");
    if (sc) { const g=sc.createRadialGradient(12,12,0,12,12,12); g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(.19,"rgba(255,255,255,.95)"); g.addColorStop(.43,"rgba(255,255,255,.22)"); g.addColorStop(1,"rgba(255,255,255,0)"); sc.fillStyle=g; sc.fillRect(0,0,24,24); }
    function resize() {
        if (!canvas || !ctx) return;
        w=Math.max(1,innerWidth); h=Math.max(1,innerHeight);
        const dpr=Math.min(devicePixelRatio||1,modes[mode].dpr);
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
        ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        stars=Array.from({length:Math.round(Math.min(modes[mode].count,Math.max(60,Math.round(w*h/4500)))*opts.density/100)},()=>({x:Math.random()*w,y:Math.random()*h,size:4+Math.random()*5,speed:.45+Math.random()*.9,alpha:.3+Math.random()*.65}));
    }
    function ensureCanvas() {
        if (canvas?.isConnected) return;
        canvas=document.createElement("canvas"); canvas.id="blackmoney-stars"; canvas.setAttribute("aria-hidden","true");
        canvas.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;";
        ctx=canvas.getContext("2d"); document.body.appendChild(canvas); resize();
    }
    function stop() { if(frame) cancelAnimationFrame(frame); frame=0; last=0; }
    function draw(now) {
        frame=0;
        if(document.hidden || !opts.stars || mode==="off" || reduced.matches || !ctx || !sc) return;
        frame=requestAnimationFrame(draw);
        const elapsed=last?now-last:1000/modes[mode].fps;
        if(elapsed+1<1000/modes[mode].fps) return;
        last=now; const dt=Math.min(.05,elapsed/1000);
        velocity+=(target-velocity)*(1-Math.exp(-dt*4));
        ctx.clearRect(0,0,w,h);
        for(const s of stars) {
            s.x=(s.x+velocity*s.speed*dt+w)%w;
            s.y=(s.y+velocity*s.speed*.65*dt+h)%h;
            ctx.globalAlpha=s.alpha*opts.brightness/100; ctx.drawImage(sprite,s.x-s.size/2,s.y-s.size/2,s.size,s.size);
        }
        ctx.globalAlpha=1;
    }
    function syncMotion() {
        ensureCanvas(); stop();
        const disabled=!opts.stars || mode==="off" || reduced.matches;
        canvas.style.display=disabled?"none":"block";
        if(!document.hidden && !disabled && ctx && sc) frame=requestAnimationFrame(draw);
    }
    const style=document.createElement("style");
    style.textContent=`
      @keyframes bm-eq-wave { from {transform:scaleY(.18);opacity:.48} to {transform:scaleY(1);opacity:.92} }
      #bm-equalizer {transform-origin:bottom;transition:transform .42s cubic-bezier(.2,.8,.2,1),opacity .42s ease;}
      #bm-equalizer span {transform-origin:bottom;animation:bm-eq-wave var(--eq-speed) ease-in-out var(--eq-delay) infinite alternate;}
      #bm-equalizer.bm-eq-paused {transform:scaleY(.12);opacity:.38!important;}
      #bm-equalizer.bm-eq-paused span {animation-play-state:paused;}
      #bm-equalizer.bm-eq-off {display:none!important;}
    `;
    document.head.appendChild(style);
    let eq=null, lastBar=null;
    function syncPlayer() {
        if(document.hidden) return;
        const P=window.Spicetify?.Player;
        if(!P) return;
        if(!opts.equalizer || mode==='off' || reduced.matches) {
            eq?.remove(); eq=null; lastBar=null;
            if(!opts.stars || mode==='off' || reduced.matches) return;
        }
        playing=!!P.isPlaying();
        let volume=Number(P.getVolume()); if(!Number.isFinite(volume)) volume=0;
        if(volume>1) volume/=100;
        target=playing?20+Math.min(1,Math.max(0,volume))*115:8;
        if(!opts.equalizer || mode==="off" || reduced.matches) return;
        const bar=document.querySelector('[data-testid="playback-progressbar"]');
        if(!bar) return;
        if(bar!==lastBar || !eq?.isConnected) {
            eq?.remove(); lastBar=bar;
            bar.style.setProperty("position","relative"); bar.style.setProperty("overflow","visible");
            eq=document.createElement("div"); eq.id="bm-equalizer"; eq.setAttribute("aria-hidden","true");
            eq.style.cssText="position:absolute;left:0;right:0;bottom:9px;height:20px;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none;z-index:20;opacity:.85";
            const frag=document.createDocumentFragment();
            for(let i=0;i<48;i++){const line=document.createElement("span");line.style.cssText=`display:block;flex:0 0 2px;height:${5+Math.random()*12}px;background:linear-gradient(to top,#777,#fff);border-radius:3px;--eq-speed:${.45+Math.random()*.65}s;--eq-delay:${-Math.random()}s`;frag.appendChild(line);}
            eq.appendChild(frag); bar.appendChild(eq);
        }
        eq.classList.toggle("bm-eq-paused",!playing); eq.classList.toggle("bm-eq-off",mode==="off"||reduced.matches);
    }
    window.addEventListener("resize",resize);
    window.addEventListener('bm-settings-change',e=>{
        const changed=e.detail.changed; opts=settings(); mode=opts.quality;
        if(changed.some(k=>['quality','density'].includes(k))) resize();
        if(changed.some(k=>['quality','density','stars'].includes(k))) syncMotion();
        if(changed.some(k=>['quality','equalizer','stars'].includes(k))) syncPlayer();
    });
    document.addEventListener("visibilitychange",()=>{syncMotion(); if(document.hidden)eq?.classList.add("bm-eq-paused");else syncPlayer();});
    reduced.addEventListener("change",()=>{syncMotion();syncPlayer();});
    ensureCanvas(); syncMotion(); syncPlayer();
    setInterval(syncPlayer,250);
})();

// BLACK MONEY - TRACK INFO v1.2.0 (language independent)
(function BlackMoneyTrack() {
    if (window.bmTrackInterval) return;
    function update() {
        if (!document.body) return;
        if (!window.BMSettings.get().trackInfo) {document.getElementById('bm-track-info')?.remove();return;}
        if (document.hidden) return;
        const item = window.Spicetify?.Player?.data?.item;
        const m = item?.metadata || {};
        const widget = document.querySelector('[data-testid="now-playing-widget-v2"]');
        const text = selector => widget?.querySelector(selector)?.textContent?.trim() || "";
        const name = m.title || item?.name || text('[data-testid="context-item-link"]') || text('.main-trackInfo-name');
        const artists = Array.isArray(item?.artists)
            ? item.artists.map(a => a?.name).filter(Boolean).join(", ") : "";
        const byline = artists || m.artist_name || text('[data-testid="now-playing-widget-v2-byline"]') || text('.main-trackInfo-artists');
        let box = document.getElementById("bm-track-info");
        if (!name) {
            if (box) box.style.display = "none";
            return;
        }
        if (!box) {
            box = document.createElement("div");
            box.id = "bm-track-info";
            box.style.cssText = `
                position:fixed;left:78px;bottom:21px;z-index:9999;
                pointer-events:none;font-family:Arial,sans-serif;
                text-shadow:0 1px 5px #000;background:transparent;
                max-width:min(200px,15vw);
            `;
            for (const [id, css] of [
                ["bm-track-title", "color:white;font-size:12px;font-weight:700"],
                ["bm-track-artist", "color:#ccc;font-size:10px;margin-top:3px"]
            ]) {
                const node = document.createElement("div");
                node.id = id;
                node.style.cssText = css + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
                box.appendChild(node);
            }
            document.body.appendChild(box);
        }
        if (box.style.display === "none") box.style.display = "";
        const title = document.getElementById("bm-track-title");
        const artist = document.getElementById("bm-track-artist");
        if (title && title.textContent !== name) title.textContent = name;
        if (artist && artist.textContent !== byline) artist.textContent = byline;
    }
    window.bmTrackInterval = setInterval(update, 750);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("bm-settings-change",update);
    update();
})();

