/* Home: stelline e puntini compaiono solo quando scendi oltre la prima parte */
(function () {
    var b = document.body, h = document.querySelector('.hero');
    if (!b || !b.classList.contains('home') || !h) return;
    function agg() { b.classList.toggle('sotto', h.getBoundingClientRect().bottom < window.innerHeight * 0.45); }
    window.addEventListener('scroll', agg, { passive: true });
    window.addEventListener('resize', agg);
    agg();
})();

/* =========================================================
   BOBI'S VALLEY – interazioni
   1. Menu mobile e tendina Social Media
   2. Ombra dell'header e riflesso "liquid glass"
   3. Carosello dei Bobis (3D, trascinabile, infinito)
   4. Comparsa delle sezioni allo scroll
   5. Anno nel footer
   Ogni blocco controlla che gli elementi esistano: lo script
   funziona anche nelle pagine interne.
   ========================================================= */
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Immagini: se un file ha il nome un po' diverso (es. bobi-brie_1.png o "bobi-brie (1).png") lo cerca da solo ---------- */
    function rescue(img) {
        var tries = img._tries || (img._tries = ['_1', ' (1)']);
        var base = img._base || (img._base = img.getAttribute('src').replace(/\.(png|jpe?g|webp)$/i, ''));
        var ext = (img.getAttribute('src').match(/\.(png|jpe?g|webp)$/i) || ['', 'png'])[0];
        if (!tries.length) return;
        img.src = encodeURI(base + tries.shift() + (ext.charAt(0) === '.' ? ext : '.' + ext));
    }
    document.addEventListener('error', function (e) { if (e.target.tagName === 'IMG') rescue(e.target); }, true);
    document.querySelectorAll('img').forEach(function (img) { if (img.complete && img.naturalWidth === 0) rescue(img); });

    /* ---------- 1. Menu ---------- */
    var toggle = $('.nav-toggle'), menu = $('#menu'), sub = $('.has-sub'), subBtn = $('.sub-toggle');
    function setMenu(open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
        menu.classList.toggle('open', open);
    }
    function setSub(open) {
        if (!sub) return;
        sub.classList.toggle('open', open);
        subBtn.setAttribute('aria-expanded', String(open));
    }
    if (toggle && menu) {
        toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) { setMenu(false); setSub(false); }
        });
    }
    if (subBtn) subBtn.addEventListener('click', function () { setSub(!sub.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (sub && !sub.contains(e.target)) setSub(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (toggle) setMenu(false); setSub(false); }
    });

    /* ---------- 2. Header e riflesso del vetro ---------- */
    var header = $('.site-header');
    function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 10); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.addEventListener('pointermove', function (e) {
        var g = e.target.closest && e.target.closest('.glass');
        if (!g) return;
        var r = g.getBoundingClientRect();
        g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        g.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    /* ---------- 3. Carosello dei Bobis ---------- */
    var stage = $('#stage');
    if (stage) {
        // f = nome del file bobi-<f>.png, c = colore della carta, a = colore d'accento
        var D = [
            { n: 'Brie',     f: 'brie',     c: '#fff1a0', a: '#f2b705', t: 'Un formaggino morbidissimo. Ama i pisolini al sole e le coccole!' },
            { n: 'Bruli',    f: 'bruli',    c: '#ffd3da', a: '#c8243a', t: 'Una piccola bottiglia di vino rosso, timida ma tanto dolce.' },
            { n: 'Bolli',    f: 'bolli',    c: '#e3e9f4', a: '#8d9ab3', t: 'Un pentolino scoppiettante: quando è felice fa le bollicine!' },
            { n: 'Bobish',   f: 'bobish',   c: '#ffdcc2', a: '#ff7a1a', t: 'Un pesciolino arancione tutto da coccolare. Adora le onde del molo!' },
            { n: 'Balga',    f: 'balga',    c: '#cff5df', a: '#2fc384', t: 'Un\u2019alga dolce che dondola piano. Fa il solletico a chi nuota vicino.' },
            { n: 'Bobella',  f: 'bobella',  c: '#fff3a8', a: '#e8b800', t: 'Una stellina gialla, timida ma coccolona. Brilla al tramonto!' },
            { n: 'Biana',    f: 'biana',    c: '#d6f6dc', a: '#46c764', t: 'Un Bobi liana: si arrampica ovunque e abbraccia tutti coi suoi riccioli verdi!' },
            { n: 'Bobisole', f: 'bobisole', c: '#fff0b8', a: '#ffb81f', t: 'Un Bobi girasole: segue il sole con lo sguardo e porta allegria ovunque.' },
            { n: 'Bosa',     f: 'bosa',     c: '#ffd5e1', a: '#ee3f78', t: 'Un Bobi rosa: profumatissimo, un po\u2019 timido e sempre elegante.' },
            /* Bobi dolci di CandyLand */
            { n: 'Bobizia',  f: 'bobizia',  c: '#e6dff0', a: '#4a3a5a', t: 'Un bastoncino di liquirizia tutto attorcigliato. Sembra serio, ma \u00e8 il pi\u00f9 coccolone!' },
            { n: 'Bummy',    f: 'bummy',    c: '#d3f5e6', a: '#2fb98a', t: 'Una caramella gommosa alla mela, morbida e ballerina: rimbalza ovunque!' },
            { n: 'Besh',     f: 'besh',     c: '#ffd9de', a: '#e8344f', t: 'Una caramella alla menta freschissima: quando parla ti si gela il naso!' },
            { n: 'Balatina', f: 'balatina', c: '#fbefd2', a: '#c99a4e', t: 'Una tavoletta al latte dolcissima. Profuma di colazione e di nonna!' },
            { n: 'Borsi',    f: 'borsi',    c: '#ffd2d6', a: '#e8303f', t: 'Un orsetto gommoso alla fragola. Abbraccia tutti e resta sempre un po\u2019 appiccicoso!' },
            { n: 'Bane',     f: 'bane',     c: '#ffe3e6', a: '#d92b45', t: '\u2728 LEGGENDARIO \u2728 Un bastoncino di zucchero bianco e rosso tutto glitterato: al buio brilla di lucine bianche. Con lui raccogli il doppio di tutto!' }
        ];
        var N = D.length, cards = [], dots = [];
        var pos = 0, target = 0, dragging = false, dirty = true, S = 220, active = -1;
        var sec = $('#bobis'), live = $('#live'), dotsBox = $('#dots'), lastTouch = 0, hover = false, visible = true;

        D.forEach(function (d, i) {
            var el = document.createElement('article');
            el.className = 'bcard';
            el.style.setProperty('--c', d.c);
            el.style.setProperty('--a', d.a);
            el.setAttribute('aria-label', d.n + ', Bobi numero ' + (i + 1));
            el.innerHTML = '<p class="bnum">BOBI #' + (i + 1) + '</p>' +
                '<div class="bart"><img src="bobi-' + d.f + '.png" alt="' + d.n + '" draggable="false"><i class="bshadow"></i></div>' +
                '<h3 class="bname">' + d.n + '</h3><p class="bdesc">' + d.t + '</p>';
            stage.appendChild(el);
            cards.push(el);

            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Vai a ' + d.n);
            b.addEventListener('click', function () { goTo(i); });
            dotsBox.appendChild(b);
            dots.push(b);
        });

        function wrap(v) { return ((v + N / 2) % N + N) % N - N / 2; }          // distanza con segno, in [-N/2, N/2)
        function idx() { return ((Math.round(pos) % N) + N) % N; }
        function kick() { dirty = true; lastTouch = performance.now(); }
        function goTo(i) { var r = Math.round(target); target = r + wrap(i - r); kick(); }
        function step(n) { target = Math.round(target) + n; kick(); }

        function render() {
            S = (cards[0].offsetWidth || 260) * 0.72;
            cards.forEach(function (el, i) {
                var o = wrap(i - pos), a = Math.abs(o);
                if (a > 3.2) { el.style.visibility = 'hidden'; return; }   // visibility (non display): la larghezza resta misurabile
                el.style.visibility = '';
                var x = Math.sign(o) * (a < 1 ? a * S : S + (a - 1) * S * 0.5);
                var ry = Math.max(-50, Math.min(50, -o * 34));
                var z = -Math.min(a, 2.5) * 140;
                var sc = 1 - Math.min(a, 2.5) * 0.07;
                el.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
                el.style.opacity = Math.max(0, 1 - Math.max(0, a - 1.2) * 0.55).toFixed(2);
                el.style.zIndex = 100 - Math.round(a * 10);
                el.style.pointerEvents = a > 2.6 ? 'none' : '';
                el.classList.toggle('is-active', a < 0.5);
                el.setAttribute('aria-hidden', a < 0.5 ? 'false' : 'true');
            });
            var k = idx();
            if (k !== active) {                       // cambia il Bobi in primo piano
                active = k;
                dots.forEach(function (b, j) { b.classList.toggle('on', j === k); });
                sec.style.setProperty('--tint', D[k].a);
                sec.style.setProperty('--tint2', D[k].c);
                live.textContent = D[k].n + ' (' + (k + 1) + ' di ' + N + ')';
            }
        }

        // un solo ciclo di animazione: calcola solo quando qualcosa si muove
        function tick() {
            if (!dragging) {
                var diff = target - pos;
                if (Math.abs(diff) > 0.0005) { pos += diff * (reduced ? 1 : 0.11); dirty = true; }
                else if (pos !== target) { pos = target; dirty = true; }
            }
            if (dirty) { render(); dirty = false; }
            requestAnimationFrame(tick);
        }

        /* trascinamento (mouse, touch, penna) con inerzia */
        var sx = 0, sp = 0, lx = 0, lt = 0, v = 0, moved = 0;
        stage.addEventListener('pointerdown', function (e) {
            dragging = true; moved = 0; sx = lx = e.clientX; sp = pos; lt = performance.now(); v = 0;
            stage.setPointerCapture(e.pointerId); stage.classList.add('grab'); kick();
        });
        stage.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            var now = performance.now(), dt = Math.max(now - lt, 1);
            v = 0.8 * v + 0.2 * ((e.clientX - lx) / dt);
            lx = e.clientX; lt = now;
            moved = Math.max(moved, Math.abs(e.clientX - sx));
            pos = sp - (e.clientX - sx) / S;
            dirty = true; lastTouch = now;
        });
        function release(e) {
            if (!dragging) return;
            dragging = false; stage.classList.remove('grab');
            if (moved < 6) {                          // è un clic: porta davanti la carta toccata
                var c = document.elementFromPoint(e.clientX, e.clientY);
                c = c && c.closest('.bcard');
                if (c) { goTo(cards.indexOf(c)); return; }
            }
            var inertia = Math.max(-2, Math.min(2, -v * 320 / S));
            target = Math.round(pos + inertia); kick();
        }
        stage.addEventListener('pointerup', release);
        stage.addEventListener('pointercancel', release);

        stage.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
            if (e.key === 'ArrowLeft')  { step(-1); e.preventDefault(); }
        });
        $('#next').addEventListener('click', function () { step(1); });
        $('#prev').addEventListener('click', function () { step(-1); });
        window.addEventListener('resize', function () { dirty = true; });

        /* scorrimento automatico: si ferma se ci passi sopra, se interagisci o se esci dalla sezione */
        var car = $('#carousel');
        car.addEventListener('mouseenter', function () { hover = true; });
        car.addEventListener('mouseleave', function () { hover = false; });
        car.addEventListener('focusin', function () { hover = true; });
        car.addEventListener('focusout', function () { hover = false; });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(car);
        }
        if (!reduced) {
            setInterval(function () {
                if (visible && !hover && !dragging && performance.now() - lastTouch > 4500) step(1);
            }, 3800);
        }
        requestAnimationFrame(tick);
    }

    /* ---------- 4. Comparsa allo scroll ---------- */
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('visible');
                    obs.unobserve(en.target);
                    setTimeout(function () { en.target.style.transitionDelay = ''; }, 1000);
                }
            });
        }, { threshold: 0.15 });
        items.forEach(function (el, i) {
            el.style.transitionDelay = (i % 3) * 80 + 'ms';
            obs.observe(el);
        });
    } else {
        items.forEach(function (el) { el.classList.add('visible'); });
    }

    /* ---------- Messaggio "stiamo lavorando" per i collegamenti non ancora pronti (attributo data-soon) ---------- */
    var toastEl, toastT;
    function showToast(msg) {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.className = 'toast glass';
            toastEl.setAttribute('role', 'status');
            document.body.appendChild(toastEl);
        }
        toastEl.textContent = msg;
        void toastEl.offsetWidth;
        toastEl.classList.add('show');
        clearTimeout(toastT);
        toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3400);
    }
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-soon]');
        if (a) {
            e.preventDefault();
            showToast('\uD83D\uDEE0\uFE0F Stiamo ancora lavorando a questa parte del sito. Torna presto!');
            return;
        }
        /* link al sito di Two Berries Studio: finché l'indirizzo non è inserito (href="#") mostra un avviso */
        var t = e.target.closest && e.target.closest('[data-tbs-link]');
        if (t && t.getAttribute('href') === '#') {
            e.preventDefault();
            showToast('\uD83E\uDED0 Il sito di Two Berries Studio arriva presto!');
            return;
        }
        /* pulsanti "Copia" della pagina Social Media */
        var c = e.target.closest && e.target.closest('[data-copy]');
        if (c) {
            var txt = c.getAttribute('data-copy');
            var ok = function () { showToast('\u2705 Copiato: ' + txt); };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, ok);
            else ok();
        }
    });

    /* ---------- Card social: inclinazione 3D che segue il puntatore ---------- */
    if (!reduced && window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('[data-tilt]').forEach(function (card) {
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                card.style.transition = 'transform .08s linear';
                card.style.transform = 'rotateY(' + ((x - .5) * 12) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg) translateY(-6px)';
                card.style.setProperty('--gx', (x * 100) + '%');
                card.style.setProperty('--gy', (y * 100) + '%');
            });
            card.addEventListener('pointerleave', function () {
                card.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
                card.style.transform = '';
            });
        });
    }

    /* ---------- Logo di polvere: nuvola di particelle che si ricompone nel logo ----------
       - all'apertura la nuvola gira e si addensa fino a formare il logo
       - passando il mouse (o il dito) sul logo la polvere si disperde e poi ritorna
       - un click / tap fa "esplodere" tutto il logo in una nuvola, che poi si ricompone */
    (function () {
        var root = document.documentElement, img = $('.hero-logo'), hero = $('.hero');
        function done() { if (img) { img.style.animation = 'none'; img.classList.add('pr-in'); } root.classList.remove('pr'); }
        if (!img || !hero || reduced || !window.LOGO_DATA) { root.classList.remove('pr'); return; }
        var cv = document.createElement('canvas'); cv.className = 'pr-canvas'; cv.setAttribute('aria-hidden', 'true');
        var gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
        if (!gl) { done(); return; }
        hero.appendChild(cv);

        var VS = 'attribute vec2 aT;attribute vec3 aC;attribute vec4 aS;attribute float aA;' +
        'uniform vec2 uRes,uO,uSz;uniform float uTime,uProg,uDpr,uSize;varying vec4 vC;' +
        'void main(){' +
        ' vec2 T=uO+aT*uSz;float k=uSz.x/300.;' +
        ' float side=step(.5,aS.x)*2.-1.;' +                                                       /* meta' dei granelli parte da sinistra, meta' da destra */
        ' vec2 S=vec2(side<0.?-30.-aS.z*uRes.x*.28:uRes.x+30.+aS.z*uRes.x*.28,T.y+(aS.y-.5)*150.*k);' +   /* fuori dallo schermo, a quota del logo */
        ' float dl=aS.w*.3;float u=clamp((uProg-dl)/.62,0.,1.);' +
        ' float e=1.-pow(1.-u,3.);' +                                                              /* partono veloci e frenano arrivando */
        ' vec2 p=mix(S,T,e);' +
        ' p.y+=sin(e*3.1416)*(aS.y-.5)*120.*k*(side);' +                                           /* i flussi si curvano un po' */
        ' p+=vec2(sin(uTime*7.+aS.x*40.),cos(uTime*6.+aS.y*40.))*(1.-e)*2.5*k;' +
        ' gl_Position=vec4((p/uRes*2.-1.)*vec2(1.,-1.),0.,1.);' +
        ' gl_PointSize=uSize*uDpr*(.8+aS.y*.7)*(1.+(1.-e)*.7);' +
        ' vec3 tint=mix(vec3(.48,.55,1.),vec3(1.,.82,.25),step(.5,aS.z));' +
        ' vC=vec4(mix(mix(tint,aC,.4),aC,smoothstep(.4,1.,e)),aA*step(.001,uProg)*mix(.7,1.,e));}';
        var FS = 'precision mediump float;varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.16,d)*vC.a;gl_FragColor=vec4(vC.rgb*a,a);}';
        function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
        var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); done(); return; }
        gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var U = {}; ['uRes', 'uO', 'uSz', 'uTime', 'uProg', 'uDpr', 'uSize'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

        var count = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), mobile = window.innerWidth < 700;
        var prog = 0, anim = [], cur = null, running = false, alive = false, t00 = performance.now(), last = t00;
        var hideT = 0;

        function build(im) {   /* trasforma i pixel del logo in migliaia di particelle */
            var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
            var x = c.getContext('2d'); x.drawImage(im, 0, 0);
            var d = x.getImageData(0, 0, c.width, c.height).data, ids = [], i;
            for (i = 0; i < d.length; i += 4) if (d[i + 3] > 40) ids.push(i / 4);
            var iw = img.offsetWidth || 300, area = ids.length * Math.pow(iw / c.width, 2);
            var N = Math.min(ids.length, Math.max(12000, Math.min(mobile ? 28000 : 70000, area * 1.6))), pick = N / ids.length;
            var data = new Float32Array(Math.ceil(N * 1.05) * 10), n = 0, q, px, py;
            for (i = 0; i < ids.length; i++) {
                if (Math.random() > pick) continue;
                q = ids[i]; px = q % c.width; py = (q / c.width) | 0;
                data[n++] = (px + Math.random()) / c.width; data[n++] = (py + Math.random()) / c.height;
                data[n++] = d[q * 4] / 255; data[n++] = d[q * 4 + 1] / 255; data[n++] = d[q * 4 + 2] / 255;
                data[n++] = Math.random(); data[n++] = Math.random(); data[n++] = Math.random(); data[n++] = Math.random();
                data[n++] = Math.min(1, d[q * 4 + 3] / 255 * 1.2);
            }
            count = n / 10;
            var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.STATIC_DRAW);
            [['aT', 2, 0], ['aC', 3, 2], ['aS', 4, 5], ['aA', 1, 9]].forEach(function (a) {
                var l = gl.getAttribLocation(pr, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 40, a[2] * 4);
            });
        }

        /* piccola sequenza di animazioni: ogni passo porta "prog" (0 = nuvola, 1 = logo) da un valore all'altro */
        function seq(steps) { anim = steps.slice(); cur = null; wake(); }
        function stepAnim(now) {
            if (!cur) { if (!anim.length) return false; cur = anim.shift(); cur.t0 = now; cur.f = cur.from === undefined ? prog : cur.from; }
            var k = Math.min(1, (now - cur.t0) / cur.dur), e = cur.ease ? cur.ease(k) : k;
            prog = cur.f + (cur.to - cur.f) * e;
            if (k >= 1) { var cb = cur.cb; cur = null; if (cb) cb(); }
            return true;
        }
        var inCubic = function (k) { return k * k * k; }, io = function (k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };

        function show() { clearTimeout(hideT); cv.style.transition = 'opacity .12s'; cv.style.opacity = 1; img.style.transition = 'opacity .12s'; img.style.opacity = 0; }
        function rest() {   /* tutto fermo: torna il logo vero e la polvere si spegne */
            img.style.transition = 'opacity .45s'; img.style.opacity = ''; cv.style.transition = 'opacity .45s'; cv.style.opacity = 0;
            hideT = setTimeout(function () { alive = false; running = false; }, 520);
        }
        function wake() { show(); alive = true; if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

        function frame(now) {
            if (!alive) { running = false; return; }
            var dt = Math.min(.05, (now - last) / 1000); last = now;
            var busy = stepAnim(now);
            if (introDone && !busy && prog >= 1 && !hideT_pending) { hideT_pending = true; rest(); }
            var hr = hero.getBoundingClientRect(), ir = img.getBoundingClientRect(), W = Math.round(hr.width), H = Math.round(hr.height);
            if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
            gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uO, ir.left - hr.left, ir.top - hr.top); gl.uniform2f(U.uSz, ir.width, ir.height);
            gl.uniform1f(U.uTime, (now - t00) / 1000); gl.uniform1f(U.uProg, prog);
            gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uSize, Math.max(1.15, ir.width / 300 * 1.25));
            gl.drawArrays(gl.POINTS, 0, count);
            requestAnimationFrame(frame);
        }
        var hideT_pending = false, introDone = false;
        function wakeP() { hideT_pending = false; wake(); }

        /* click sul logo: i granelli volano via ai lati e tornano */
        img.addEventListener('click', function () {
            if (anim.length || cur) return; hideT_pending = false;
            seq([{ to: 0, dur: 550, ease: inCubic }, { to: 0, dur: 150 }, { to: 1, dur: 1600, ease: function (k) { return k; } }]);
        });

        /* apertura: la nuvola gira un attimo, poi si addensa nel logo */
        function start() {
            var im = new Image();
            im.onload = function () {
                try { build(im); } catch (err) { cv.remove(); done(); return; }
                prog = 0; hideT_pending = false;
                seq([{ to: 0, dur: 150 }, { to: 1, dur: 1700, ease: function (k) { return k; }, cb: function () { setTimeout(function () { done(); introDone = true; }, 120); } }]);
            };
            im.onerror = function () { cv.remove(); done(); };
            im.src = window.LOGO_DATA;
        }
        if (img.complete && img.naturalWidth) start(); else { img.addEventListener('load', start, { once: true }); img.addEventListener('error', function () { cv.remove(); done(); }, { once: true }); }
    })();

    /* ---------- Polline dorato che vola nell'hero (stesso spirito della polvere del sito di TBS) ---------- */
    (function () {
        var hero = $('.hero'); if (!hero || reduced) return;
        var cv = document.createElement('canvas'); cv.className = 'pollen'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild);
        var c = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), P = [], vis = true, on = false, i;
        function mk(c1, c2) { var sp = document.createElement('canvas'); sp.width = sp.height = 32; var s = sp.getContext('2d'), g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, c1); g.addColorStop(1, c2); s.fillStyle = g; s.fillRect(0, 0, 32, 32); return sp; }
        var sprs = [mk('rgba(255,236,150,.9)', 'rgba(255,220,90,0)'), mk('rgba(150,255,190,.85)', 'rgba(94,226,122,0)'), mk('rgba(170,180,255,.85)', 'rgba(123,136,255,0)')];
        function size() { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
        size(); window.addEventListener('resize', size);
        for (i = 0; i < 46; i++) P.push({ s: sprs[i % 3], x: Math.random(), y: Math.random(), r: 3 + Math.random() * 7, v: .01 + Math.random() * .03, p: Math.random() * 6.28, a: .35 + Math.random() * .55 });
        new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !on) { on = true; requestAnimationFrame(f); } }).observe(hero);
        function f(now) {
            if (!vis) { on = false; return; }
            c.clearRect(0, 0, W, H); var t = now / 1000;
            for (var k = 0; k < P.length; k++) {
                var q = P[k]; q.y -= q.v * .016; q.x += Math.sin(t * .6 + q.p) * .0004; if (q.y < -.03) { q.y = 1.03; q.x = Math.random(); }
                c.globalAlpha = q.a * (.55 + .45 * Math.sin(t * 1.6 + q.p)); c.drawImage(q.s, q.x * W - q.r, q.y * H - q.r, q.r * 2, q.r * 2);
            }
            requestAnimationFrame(f);
        }
        on = true; requestAnimationFrame(f);
    })();

    /* ---------- Testo che si accende parola per parola mentre scorri (come sul sito di Two Berries) ---------- */
    (function () {
        var el = $('.scrub'); if (!el) return;
        var words = el.textContent.trim().split(/\s+/);
        el.setAttribute('aria-label', words.join(' '));
        el.innerHTML = words.map(function (w) { return '<span class="wd" aria-hidden="true">' + w + '</span>'; }).join(' ');
        var spans = el.querySelectorAll('.wd'), n = spans.length, shown = -1;
        function upd() {
            var r = el.getBoundingClientRect(), vh = window.innerHeight;
            var p = reduced ? 1 : Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (r.height + vh * 0.28)));
            var k = Math.round(p * n);
            if (k === shown) return; shown = k;
            for (var i = 0; i < n; i++) spans[i].classList.toggle('on', i < k);
        }
        window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    })();

    /* ---------- 5. Anno ---------- */
    var anno = $('#anno');
    if (anno) anno.textContent = new Date().getFullYear();

    /* ---------- 6. Connessione al server Multiplayer (Render) ---------- */
    
    if (typeof io === 'function') {
        const socket = io('https://bobisvalley-server.onrender.com/');
        socket.on('connect', () => {
            console.log('✅ Connesso al server multiplayer di Bobi\'s Valley!');
        });
        socket.on('disconnect', () => {
            console.log('❌ Disconnesso dal server multiplayer.');
        });
    }

})();